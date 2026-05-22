from typing import Optional, List
from datetime import datetime
from uuid import UUID
from ninja import Schema
from pydantic import EmailStr, field_validator
from applications.models import ApplicationType, ApplicationStatus


class ApplicationCreateSchema(Schema):
    applicant_name: str
    applicant_email: EmailStr
    company_name: str
    application_type: ApplicationType
    description: str

    @field_validator("applicant_name", "company_name", "description")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("This field cannot be empty")
        return v.strip()


class ApplicationUpdateSchema(Schema):
    applicant_name: Optional[str] = None
    applicant_email: Optional[EmailStr] = None
    company_name: Optional[str] = None
    application_type: Optional[ApplicationType] = None
    description: Optional[str] = None

    @field_validator("applicant_name", "company_name", "description", mode="before")
    @classmethod
    def not_empty(cls, v):
        if v is not None and not str(v).strip():
            raise ValueError("This field cannot be empty")
        return v


class AuditLogSchema(Schema):
    id: UUID
    action: str
    from_status: Optional[str] = None
    to_status: Optional[str] = None
    comment: Optional[str] = None
    performed_by: str
    created_at: datetime


class ApplicationOutSchema(Schema):
    id: UUID
    tracking_number: str
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    application_type_display: str
    description: str
    status: str
    status_display: str
    reviewer_comment: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    submitted_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None
    audit_logs: List[AuditLogSchema] = []

    @staticmethod
    def resolve_application_type_display(obj) -> str:
        return obj.get_application_type_display()

    @staticmethod
    def resolve_status_display(obj) -> str:
        return obj.get_status_display()

    @staticmethod
    def resolve_audit_logs(obj):
        return list(obj.audit_logs.all())


class ApplicationListOutSchema(Schema):
    id: UUID
    tracking_number: str
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    application_type_display: str
    status: str
    status_display: str
    created_at: datetime
    updated_at: datetime
    submitted_at: Optional[datetime] = None

    @staticmethod
    def resolve_application_type_display(obj) -> str:
        return obj.get_application_type_display()

    @staticmethod
    def resolve_status_display(obj) -> str:
        return obj.get_status_display()


class DecisionSchema(Schema):
    decision: ApplicationStatus
    reviewer_comment: Optional[str] = None

    @field_validator("decision")
    @classmethod
    def valid_decision(cls, v):
        allowed = [
            ApplicationStatus.APPROVED,
            ApplicationStatus.REJECTED,
            ApplicationStatus.NEED_MORE_INFORMATION,
        ]
        if v not in allowed:
            raise ValueError(f"Decision must be one of: {', '.join(allowed)}")
        return v

    @field_validator("reviewer_comment", mode="before")
    @classmethod
    def comment_required_for_certain_decisions(cls, v, info):
        # This is validated in the service layer since we need cross-field validation
        return v


class PaginatedApplicationsSchema(Schema):
    items: List[ApplicationListOutSchema]
    total: int
    page: int
    page_size: int
    total_pages: int


class ErrorSchema(Schema):
    detail: str


class MessageSchema(Schema):
    message: str
