import uuid
from django.db import models
from django.utils import timezone


class ApplicationType(models.TextChoices):
    RECORDATION = "recordation", "Recordation"
    RENEWAL = "renewal", "Renewal"
    CHANGE_OF_OWNERSHIP = "change_of_ownership", "Change of Ownership"
    CHANGE_OF_NAME = "change_of_name", "Change of Name"
    DISCONTINUATION = "discontinuation", "Discontinuation"


class ApplicationStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    SUBMITTED = "submitted", "Submitted"
    UNDER_REVIEW = "under_review", "Under Review"
    NEED_MORE_INFORMATION = "need_more_information", "Need More Information"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"


class Application(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tracking_number = models.CharField(max_length=20, unique=True, editable=False)
    applicant_name = models.CharField(max_length=255)
    applicant_email = models.EmailField()
    company_name = models.CharField(max_length=255)
    application_type = models.CharField(
        max_length=50,
        choices=ApplicationType.choices,
    )
    description = models.TextField()
    status = models.CharField(
        max_length=30,
        choices=ApplicationStatus.choices,
        default=ApplicationStatus.DRAFT,
    )
    reviewer_comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.tracking_number} - {self.applicant_name}"

    def save(self, *args, **kwargs):
        if not self.tracking_number:
            self.tracking_number = self._generate_tracking_number()
        super().save(*args, **kwargs)

    @staticmethod
    def _generate_tracking_number():
        import random
        import string
        prefix = "APP"
        year = timezone.now().year
        suffix = "".join(random.choices(string.digits, k=6))
        return f"{prefix}-{year}-{suffix}"


class AuditLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey(
        Application, on_delete=models.CASCADE, related_name="audit_logs"
    )
    action = models.CharField(max_length=100)
    from_status = models.CharField(max_length=30, blank=True, null=True)
    to_status = models.CharField(max_length=30, blank=True, null=True)
    comment = models.TextField(blank=True, null=True)
    performed_by = models.CharField(max_length=255, default="System")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.application.tracking_number} - {self.action}"
