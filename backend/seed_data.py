#!/usr/bin/env python
"""
Seed script to populate the database with sample data.
Run with: python seed_data.py
"""
import os
import sys
import django
import random

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.utils import timezone
from applications.models import Application, ApplicationStatus, ApplicationType, AuditLog
from applications.services import ApplicationService

COMPANIES = [
    "TechCorp Solutions", "Innovate LLC", "Digital Dynamics",
    "Global Systems Inc", "FutureTech Ventures", "Alpha Industries",
    "NextGen Corp", "Velocity Brands", "Apex Holdings", "Quantum Labs"
]

APPLICANTS = [
    ("Alice Johnson", "alice.johnson@techcorp.com"),
    ("Bob Smith", "bob.smith@innovate.com"),
    ("Carol White", "carol.white@digital.com"),
    ("David Lee", "david.lee@global.com"),
    ("Emma Davis", "emma.davis@future.com"),
    ("Frank Miller", "frank.miller@alpha.com"),
    ("Grace Wilson", "grace.wilson@nextgen.com"),
    ("Henry Brown", "henry.brown@velocity.com"),
    ("Isabella Moore", "isabella.moore@apex.com"),
    ("James Taylor", "james.taylor@quantum.com"),
]

DESCRIPTIONS = [
    "Requesting recordation of trademark for our new product line launching in Q2.",
    "Annual renewal of business registration for continued operations.",
    "Transfer of ownership following recent merger and acquisition.",
    "Legal name change following corporate rebranding initiative.",
    "Discontinuation of subsidiary operations in the region.",
    "Recordation required for intellectual property protection purposes.",
    "Renewal of existing license agreement for another 5-year term.",
    "Change of ownership due to internal restructuring.",
    "Company name update to reflect new global brand identity.",
    "Formal discontinuation of product line effective end of fiscal year.",
]

def create_applications():
    print("Clearing existing applications...")
    Application.objects.all().delete()
    AuditLog.objects.all().delete()

    apps_to_create = [
        # Draft applications
        (ApplicationType.RECORDATION, ApplicationStatus.DRAFT),
        (ApplicationType.RENEWAL, ApplicationStatus.DRAFT),
        # Submitted applications
        (ApplicationType.CHANGE_OF_OWNERSHIP, ApplicationStatus.SUBMITTED),
        (ApplicationType.CHANGE_OF_NAME, ApplicationStatus.SUBMITTED),
        # Under Review
        (ApplicationType.DISCONTINUATION, ApplicationStatus.UNDER_REVIEW),
        (ApplicationType.RECORDATION, ApplicationStatus.UNDER_REVIEW),
        # Approved
        (ApplicationType.RENEWAL, ApplicationStatus.APPROVED),
        (ApplicationType.CHANGE_OF_NAME, ApplicationStatus.APPROVED),
        # Rejected
        (ApplicationType.CHANGE_OF_OWNERSHIP, ApplicationStatus.REJECTED),
        # Need More Information
        (ApplicationType.DISCONTINUATION, ApplicationStatus.NEED_MORE_INFORMATION),
        (ApplicationType.RECORDATION, ApplicationStatus.NEED_MORE_INFORMATION),
        # Extra drafts for variety
        (ApplicationType.RENEWAL, ApplicationStatus.DRAFT),
        (ApplicationType.CHANGE_OF_NAME, ApplicationStatus.UNDER_REVIEW),
        (ApplicationType.DISCONTINUATION, ApplicationStatus.APPROVED),
        (ApplicationType.CHANGE_OF_OWNERSHIP, ApplicationStatus.SUBMITTED),
    ]

    created = []
    for i, (app_type, final_status) in enumerate(apps_to_create):
        applicant_name, applicant_email = APPLICANTS[i % len(APPLICANTS)]
        company = COMPANIES[i % len(COMPANIES)]
        description = DESCRIPTIONS[i % len(DESCRIPTIONS)]

        # Create the application directly in the DB to set specific statuses
        app = Application(
            applicant_name=applicant_name,
            applicant_email=applicant_email,
            company_name=company,
            application_type=app_type,
            description=description,
            status=final_status,
        )

        # Set timestamps for non-draft
        if final_status != ApplicationStatus.DRAFT:
            app.submitted_at = timezone.now()

        if final_status in [ApplicationStatus.APPROVED, ApplicationStatus.REJECTED,
                             ApplicationStatus.NEED_MORE_INFORMATION]:
            app.reviewed_at = timezone.now()

        if final_status in [ApplicationStatus.REJECTED, ApplicationStatus.NEED_MORE_INFORMATION]:
            app.reviewer_comment = random.choice([
                "Please provide additional documentation to support your application.",
                "The submitted information is incomplete. Please resubmit with full details.",
                "Application does not meet current regulatory requirements.",
                "Missing required supporting documents. Please attach and resubmit.",
            ])

        app.save()

        # Create audit logs
        AuditLog.objects.create(
            application=app,
            action="Application Created",
            to_status=ApplicationStatus.DRAFT,
            performed_by=applicant_name,
        )

        if final_status != ApplicationStatus.DRAFT:
            AuditLog.objects.create(
                application=app,
                action="Application Submitted",
                from_status=ApplicationStatus.DRAFT,
                to_status=ApplicationStatus.SUBMITTED,
                performed_by=applicant_name,
            )

        if final_status in [ApplicationStatus.UNDER_REVIEW, ApplicationStatus.APPROVED,
                             ApplicationStatus.REJECTED, ApplicationStatus.NEED_MORE_INFORMATION]:
            AuditLog.objects.create(
                application=app,
                action="Review Started",
                from_status=ApplicationStatus.SUBMITTED,
                to_status=ApplicationStatus.UNDER_REVIEW,
                performed_by="Reviewer",
            )

        if final_status == ApplicationStatus.APPROVED:
            AuditLog.objects.create(
                application=app,
                action="Application Approved",
                from_status=ApplicationStatus.UNDER_REVIEW,
                to_status=ApplicationStatus.APPROVED,
                performed_by="Reviewer",
            )
        elif final_status == ApplicationStatus.REJECTED:
            AuditLog.objects.create(
                application=app,
                action="Application Rejected",
                from_status=ApplicationStatus.UNDER_REVIEW,
                to_status=ApplicationStatus.REJECTED,
                comment=app.reviewer_comment,
                performed_by="Reviewer",
            )
        elif final_status == ApplicationStatus.NEED_MORE_INFORMATION:
            AuditLog.objects.create(
                application=app,
                action="More Information Requested",
                from_status=ApplicationStatus.UNDER_REVIEW,
                to_status=ApplicationStatus.NEED_MORE_INFORMATION,
                comment=app.reviewer_comment,
                performed_by="Reviewer",
            )

        created.append(app)
        print(f"  ✓ Created: {app.tracking_number} - {applicant_name} [{final_status}]")

    print(f"\n✅ Successfully seeded {len(created)} applications!")


if __name__ == "__main__":
    create_applications()
