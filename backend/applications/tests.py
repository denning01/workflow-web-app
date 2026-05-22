from django.test import TestCase
from applications.models import Application, ApplicationStatus, ApplicationType, AuditLog
from applications.services import ApplicationService, WorkflowError


def make_app(**kwargs):
    defaults = dict(
        applicant_name="Jane Doe",
        applicant_email="jane@example.com",
        company_name="Test Corp",
        application_type=ApplicationType.RENEWAL,
        description="Test description for the application.",
    )
    defaults.update(kwargs)
    return ApplicationService.create(defaults)


class ApplicationCreationTests(TestCase):
    def test_create_generates_tracking_number(self):
        app = make_app()
        self.assertTrue(app.tracking_number.startswith("APP-"))
        self.assertEqual(app.status, ApplicationStatus.DRAFT)

    def test_create_adds_audit_log(self):
        app = make_app()
        logs = AuditLog.objects.filter(application=app)
        self.assertEqual(logs.count(), 1)
        self.assertEqual(logs.first().action, "Application Created")

    def test_create_requires_all_fields(self):
        with self.assertRaises(Exception):
            ApplicationService.create({})


class WorkflowSubmitTests(TestCase):
    def test_submit_draft(self):
        app = make_app()
        updated = ApplicationService.submit(app)
        self.assertEqual(updated.status, ApplicationStatus.SUBMITTED)
        self.assertIsNotNone(updated.submitted_at)

    def test_submit_non_draft_raises(self):
        app = make_app()
        ApplicationService.submit(app)
        with self.assertRaises(WorkflowError):
            ApplicationService.submit(app)  # already submitted

    def test_submit_adds_audit_log(self):
        app = make_app()
        ApplicationService.submit(app)
        log = AuditLog.objects.filter(application=app, action="Application Submitted").first()
        self.assertIsNotNone(log)
        self.assertEqual(log.from_status, ApplicationStatus.DRAFT)
        self.assertEqual(log.to_status, ApplicationStatus.SUBMITTED)


class WorkflowReviewTests(TestCase):
    def setUp(self):
        self.app = make_app()
        ApplicationService.submit(self.app)

    def test_start_review_from_submitted(self):
        updated = ApplicationService.start_review(self.app)
        self.assertEqual(updated.status, ApplicationStatus.UNDER_REVIEW)

    def test_start_review_from_draft_raises(self):
        draft = make_app()
        with self.assertRaises(WorkflowError):
            ApplicationService.start_review(draft)

    def test_approve(self):
        ApplicationService.start_review(self.app)
        updated = ApplicationService.make_decision(self.app, ApplicationStatus.APPROVED)
        self.assertEqual(updated.status, ApplicationStatus.APPROVED)
        self.assertIsNotNone(updated.reviewed_at)

    def test_reject_requires_comment(self):
        ApplicationService.start_review(self.app)
        with self.assertRaises(WorkflowError):
            ApplicationService.make_decision(self.app, ApplicationStatus.REJECTED, reviewer_comment="")

    def test_reject_with_comment(self):
        ApplicationService.start_review(self.app)
        updated = ApplicationService.make_decision(
            self.app, ApplicationStatus.REJECTED, reviewer_comment="Missing documents."
        )
        self.assertEqual(updated.status, ApplicationStatus.REJECTED)
        self.assertEqual(updated.reviewer_comment, "Missing documents.")

    def test_need_more_info_requires_comment(self):
        ApplicationService.start_review(self.app)
        with self.assertRaises(WorkflowError):
            ApplicationService.make_decision(
                self.app, ApplicationStatus.NEED_MORE_INFORMATION, reviewer_comment=None
            )

    def test_need_more_info_with_comment(self):
        ApplicationService.start_review(self.app)
        updated = ApplicationService.make_decision(
            self.app, ApplicationStatus.NEED_MORE_INFORMATION, reviewer_comment="Please provide tax ID."
        )
        self.assertEqual(updated.status, ApplicationStatus.NEED_MORE_INFORMATION)

    def test_invalid_decision_raises(self):
        ApplicationService.start_review(self.app)
        with self.assertRaises(WorkflowError):
            ApplicationService.make_decision(self.app, "draft")

    def test_decision_on_non_under_review_raises(self):
        with self.assertRaises(WorkflowError):
            ApplicationService.make_decision(self.app, ApplicationStatus.APPROVED)


class WorkflowResubmitTests(TestCase):
    def setUp(self):
        self.app = make_app()
        ApplicationService.submit(self.app)
        ApplicationService.start_review(self.app)
        ApplicationService.make_decision(
            self.app,
            ApplicationStatus.NEED_MORE_INFORMATION,
            reviewer_comment="Need more info."
        )

    def test_resubmit_from_need_more_info(self):
        updated = ApplicationService.resubmit(self.app)
        self.assertEqual(updated.status, ApplicationStatus.SUBMITTED)
        self.assertIsNone(updated.reviewer_comment)

    def test_resubmit_from_draft_raises(self):
        draft = make_app()
        with self.assertRaises(WorkflowError):
            ApplicationService.resubmit(draft)


class UpdateTests(TestCase):
    def test_update_draft(self):
        app = make_app()
        updated = ApplicationService.update(app, {"applicant_name": "New Name"})
        self.assertEqual(updated.applicant_name, "New Name")

    def test_update_need_more_info(self):
        app = make_app()
        ApplicationService.submit(app)
        ApplicationService.start_review(app)
        ApplicationService.make_decision(app, ApplicationStatus.NEED_MORE_INFORMATION, reviewer_comment="x")
        updated = ApplicationService.update(app, {"description": "Updated description here."})
        self.assertEqual(updated.description, "Updated description here.")

    def test_update_submitted_raises(self):
        app = make_app()
        ApplicationService.submit(app)
        with self.assertRaises(WorkflowError):
            ApplicationService.update(app, {"applicant_name": "Hacker"})

    def test_update_approved_raises(self):
        app = make_app()
        ApplicationService.submit(app)
        ApplicationService.start_review(app)
        ApplicationService.make_decision(app, ApplicationStatus.APPROVED)
        with self.assertRaises(WorkflowError):
            ApplicationService.update(app, {"applicant_name": "Too Late"})


class QueryTests(TestCase):
    def test_filter_by_status(self):
        make_app()
        app2 = make_app()
        ApplicationService.submit(app2)

        drafts = ApplicationService.get_queryset(status="draft")
        submitted = ApplicationService.get_queryset(status="submitted")
        self.assertEqual(drafts.count(), 1)
        self.assertEqual(submitted.count(), 1)

    def test_search_by_name(self):
        make_app(applicant_name="Alice Smith")
        make_app(applicant_name="Bob Jones")

        results = ApplicationService.get_queryset(search="alice")
        self.assertEqual(results.count(), 1)
        self.assertEqual(results.first().applicant_name, "Alice Smith")

    def test_search_by_tracking_number(self):
        app = make_app()
        results = ApplicationService.get_queryset(search=app.tracking_number)
        self.assertEqual(results.count(), 1)
