from typing import Optional, Tuple
from django.utils import timezone
from django.db.models import Q, QuerySet
from applications.models import Application, ApplicationStatus, AuditLog


class WorkflowError(Exception):
    """Raised when a workflow transition is invalid."""
    pass


class ApplicationService:

    # ─── Queries ────────────────────────────────────────────────────────────────

    @staticmethod
    def get_queryset(
        status: Optional[str] = None,
        search: Optional[str] = None,
        ordering: str = "-created_at",
    ) -> QuerySet:
        qs = Application.objects.prefetch_related("audit_logs").all()

        if status:
            qs = qs.filter(status=status)

        if search:
            qs = qs.filter(
                Q(tracking_number__icontains=search) |
                Q(applicant_name__icontains=search) |
                Q(company_name__icontains=search)
            )

        valid_orderings = {
            "created_at", "-created_at",
            "updated_at", "-updated_at",
            "applicant_name", "-applicant_name",
            "status", "-status",
            "tracking_number", "-tracking_number",
        }
        if ordering in valid_orderings:
            qs = qs.order_by(ordering)
        else:
            qs = qs.order_by("-created_at")

        return qs

    @staticmethod
    def get_by_id(app_id: str) -> Application:
        try:
            return Application.objects.prefetch_related("audit_logs").get(id=app_id)
        except Application.DoesNotExist:
            raise ValueError(f"Application with id {app_id} not found")

    # ─── Create / Update ────────────────────────────────────────────────────────

    @staticmethod
    def create(data: dict) -> Application:
        app = Application.objects.create(**data)
        AuditLog.objects.create(
            application=app,
            action="Application Created",
            to_status=ApplicationStatus.DRAFT,
            performed_by=data.get("applicant_name", "Applicant"),
        )
        return app

    @staticmethod
    def update(app: Application, data: dict) -> Application:
        editable_statuses = [
            ApplicationStatus.DRAFT,
            ApplicationStatus.NEED_MORE_INFORMATION,
        ]
        if app.status not in editable_statuses:
            raise WorkflowError(
                f"Applications with status '{app.get_status_display()}' cannot be edited."
            )

        changed_fields = []
        for field, value in data.items():
            if value is not None and getattr(app, field) != value:
                setattr(app, field, value)
                changed_fields.append(field)

        if changed_fields:
            app.save()
            AuditLog.objects.create(
                application=app,
                action=f"Application Updated (fields: {', '.join(changed_fields)})",
                from_status=app.status,
                to_status=app.status,
                performed_by=app.applicant_name,
            )

        return app

    # ─── Workflow Transitions ────────────────────────────────────────────────────

    @staticmethod
    def submit(app: Application) -> Application:
        if app.status != ApplicationStatus.DRAFT:
            raise WorkflowError(
                f"Only Draft applications can be submitted. Current status: '{app.get_status_display()}'."
            )

        app.status = ApplicationStatus.SUBMITTED
        app.submitted_at = timezone.now()
        app.save()

        AuditLog.objects.create(
            application=app,
            action="Application Submitted",
            from_status=ApplicationStatus.DRAFT,
            to_status=ApplicationStatus.SUBMITTED,
            performed_by=app.applicant_name,
        )
        return app

    @staticmethod
    def start_review(app: Application) -> Application:
        if app.status != ApplicationStatus.SUBMITTED:
            raise WorkflowError(
                f"Only Submitted applications can move to Under Review. Current status: '{app.get_status_display()}'."
            )

        app.status = ApplicationStatus.UNDER_REVIEW
        app.save()

        AuditLog.objects.create(
            application=app,
            action="Review Started",
            from_status=ApplicationStatus.SUBMITTED,
            to_status=ApplicationStatus.UNDER_REVIEW,
            performed_by="Reviewer",
        )
        return app

    @staticmethod
    def make_decision(app: Application, decision: str, reviewer_comment: Optional[str] = None) -> Application:
        if app.status != ApplicationStatus.UNDER_REVIEW:
            raise WorkflowError(
                f"Only Under Review applications can receive decisions. Current status: '{app.get_status_display()}'."
            )

        allowed_decisions = [
            ApplicationStatus.APPROVED,
            ApplicationStatus.REJECTED,
            ApplicationStatus.NEED_MORE_INFORMATION,
        ]
        if decision not in allowed_decisions:
            raise WorkflowError(
                f"Invalid decision. Must be one of: {', '.join(allowed_decisions)}."
            )

        # Comment required for rejected and need_more_information
        if decision in [ApplicationStatus.REJECTED, ApplicationStatus.NEED_MORE_INFORMATION]:
            if not reviewer_comment or not reviewer_comment.strip():
                raise WorkflowError(
                    f"A reviewer comment is required when decision is '{decision}'."
                )

        old_status = app.status
        app.status = decision
        app.reviewer_comment = reviewer_comment
        app.reviewed_at = timezone.now()
        app.save()

        action_map = {
            ApplicationStatus.APPROVED: "Application Approved",
            ApplicationStatus.REJECTED: "Application Rejected",
            ApplicationStatus.NEED_MORE_INFORMATION: "More Information Requested",
        }

        AuditLog.objects.create(
            application=app,
            action=action_map[decision],
            from_status=old_status,
            to_status=decision,
            comment=reviewer_comment,
            performed_by="Reviewer",
        )
        return app

    @staticmethod
    def resubmit(app: Application) -> Application:
        if app.status != ApplicationStatus.NEED_MORE_INFORMATION:
            raise WorkflowError(
                f"Only applications with 'Need More Information' status can be resubmitted. "
                f"Current status: '{app.get_status_display()}'."
            )

        app.status = ApplicationStatus.SUBMITTED
        app.submitted_at = timezone.now()
        app.reviewer_comment = None
        app.save()

        AuditLog.objects.create(
            application=app,
            action="Application Resubmitted",
            from_status=ApplicationStatus.NEED_MORE_INFORMATION,
            to_status=ApplicationStatus.SUBMITTED,
            performed_by=app.applicant_name,
        )
        return app
