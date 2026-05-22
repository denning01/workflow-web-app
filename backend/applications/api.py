from typing import Optional
from uuid import UUID
from ninja import NinjaAPI, Query
from ninja.errors import HttpError
from django.shortcuts import get_object_or_404

from applications.models import Application, ApplicationStatus
from applications.schemas import (
    ApplicationCreateSchema,
    ApplicationUpdateSchema,
    ApplicationOutSchema,
    ApplicationListOutSchema,
    PaginatedApplicationsSchema,
    DecisionSchema,
    ErrorSchema,
    MessageSchema,
)
from applications.services import ApplicationService, WorkflowError

api = NinjaAPI(
    title="Application Workflow Tracker API",
    description="REST API for tracking applications through a workflow lifecycle.",
    version="1.0.0",
    urls_namespace="api",
)


def paginate(qs, page: int, page_size: int):
    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size
    import math
    return {
        "items": list(qs[start:end]),
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": math.ceil(total / page_size) if total > 0 else 1,
    }


# ─── Applications ─────────────────────────────────────────────────────────────

@api.post(
    "/applications/",
    response={201: ApplicationOutSchema, 422: ErrorSchema},
    tags=["Applications"],
    summary="Create a new application draft",
)
def create_application(request, payload: ApplicationCreateSchema):
    app = ApplicationService.create(payload.dict())
    return 201, app


@api.get(
    "/applications/",
    response=PaginatedApplicationsSchema,
    tags=["Applications"],
    summary="List all applications with filtering and pagination",
)
def list_applications(
    request,
    status: Optional[str] = Query(None, description="Filter by status"),
    search: Optional[str] = Query(None, description="Search by tracking number, applicant name, or company name"),
    ordering: str = Query("-created_at", description="Order by field"),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
):
    qs = ApplicationService.get_queryset(status=status, search=search, ordering=ordering)
    return paginate(qs, page, page_size)


@api.get(
    "/applications/{app_id}",
    response={200: ApplicationOutSchema, 404: ErrorSchema},
    tags=["Applications"],
    summary="Get application details",
)
def get_application(request, app_id: UUID):
    try:
        app = ApplicationService.get_by_id(str(app_id))
        return 200, app
    except ValueError as e:
        return 404, {"detail": str(e)}


@api.patch(
    "/applications/{app_id}",
    response={200: ApplicationOutSchema, 400: ErrorSchema, 404: ErrorSchema},
    tags=["Applications"],
    summary="Update a draft or need-more-information application",
)
def update_application(request, app_id: UUID, payload: ApplicationUpdateSchema):
    try:
        app = ApplicationService.get_by_id(str(app_id))
        updated = ApplicationService.update(app, payload.dict(exclude_none=True))
        return 200, updated
    except ValueError as e:
        return 404, {"detail": str(e)}
    except WorkflowError as e:
        return 400, {"detail": str(e)}


# ─── Workflow Actions ─────────────────────────────────────────────────────────

@api.post(
    "/applications/{app_id}/submit",
    response={200: ApplicationOutSchema, 400: ErrorSchema, 404: ErrorSchema},
    tags=["Workflow"],
    summary="Submit a draft application",
)
def submit_application(request, app_id: UUID):
    try:
        app = ApplicationService.get_by_id(str(app_id))
        updated = ApplicationService.submit(app)
        return 200, updated
    except ValueError as e:
        return 404, {"detail": str(e)}
    except WorkflowError as e:
        return 400, {"detail": str(e)}


@api.post(
    "/applications/{app_id}/start-review",
    response={200: ApplicationOutSchema, 400: ErrorSchema, 404: ErrorSchema},
    tags=["Workflow"],
    summary="Move a submitted application to Under Review",
)
def start_review(request, app_id: UUID):
    try:
        app = ApplicationService.get_by_id(str(app_id))
        updated = ApplicationService.start_review(app)
        return 200, updated
    except ValueError as e:
        return 404, {"detail": str(e)}
    except WorkflowError as e:
        return 400, {"detail": str(e)}


@api.post(
    "/applications/{app_id}/decision",
    response={200: ApplicationOutSchema, 400: ErrorSchema, 404: ErrorSchema},
    tags=["Workflow"],
    summary="Make a reviewer decision (Approve, Reject, or Request More Info)",
)
def make_decision(request, app_id: UUID, payload: DecisionSchema):
    try:
        app = ApplicationService.get_by_id(str(app_id))
        updated = ApplicationService.make_decision(
            app,
            decision=payload.decision,
            reviewer_comment=payload.reviewer_comment,
        )
        return 200, updated
    except ValueError as e:
        return 404, {"detail": str(e)}
    except WorkflowError as e:
        return 400, {"detail": str(e)}


@api.post(
    "/applications/{app_id}/resubmit",
    response={200: ApplicationOutSchema, 400: ErrorSchema, 404: ErrorSchema},
    tags=["Workflow"],
    summary="Resubmit a 'Need More Information' application",
)
def resubmit_application(request, app_id: UUID):
    try:
        app = ApplicationService.get_by_id(str(app_id))
        updated = ApplicationService.resubmit(app)
        return 200, updated
    except ValueError as e:
        return 404, {"detail": str(e)}
    except WorkflowError as e:
        return 400, {"detail": str(e)}


# ─── Utility ──────────────────────────────────────────────────────────────────

@api.get(
    "/statuses/",
    response=list,
    tags=["Utility"],
    summary="Get all available statuses",
)
def get_statuses(request):
    return [{"value": s.value, "label": s.label} for s in ApplicationStatus]


@api.get(
    "/health/",
    response=MessageSchema,
    tags=["Utility"],
    summary="Health check",
)
def health_check(request):
    return {"message": "OK"}
