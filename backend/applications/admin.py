from django.contrib import admin
from applications.models import Application, AuditLog


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = [
        "tracking_number", "applicant_name", "company_name",
        "application_type", "status", "created_at"
    ]
    list_filter = ["status", "application_type"]
    search_fields = ["tracking_number", "applicant_name", "company_name", "applicant_email"]
    readonly_fields = ["id", "tracking_number", "created_at", "updated_at"]
    ordering = ["-created_at"]


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ["application", "action", "from_status", "to_status", "performed_by", "created_at"]
    list_filter = ["action"]
    readonly_fields = ["id", "created_at"]
    ordering = ["-created_at"]
