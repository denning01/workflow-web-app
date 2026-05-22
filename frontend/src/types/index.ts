export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'need_more_information'
  | 'approved'
  | 'rejected';

export type ApplicationType =
  | 'recordation'
  | 'renewal'
  | 'change_of_ownership'
  | 'change_of_name'
  | 'discontinuation';

export interface AuditLog {
  id: string;
  action: string;
  from_status: string | null;
  to_status: string | null;
  comment: string | null;
  performed_by: string;
  created_at: string;
}

export interface Application {
  id: string;
  tracking_number: string;
  applicant_name: string;
  applicant_email: string;
  company_name: string;
  application_type: ApplicationType;
  application_type_display: string;
  description: string;
  status: ApplicationStatus;
  status_display: string;
  reviewer_comment: string | null;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  audit_logs: AuditLog[];
}

export interface ApplicationListItem {
  id: string;
  tracking_number: string;
  applicant_name: string;
  applicant_email: string;
  company_name: string;
  application_type: ApplicationType;
  application_type_display: string;
  status: ApplicationStatus;
  status_display: string;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApplicationFilters {
  status?: string;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface CreateApplicationPayload {
  applicant_name: string;
  applicant_email: string;
  company_name: string;
  application_type: ApplicationType;
  description: string;
}

export interface UpdateApplicationPayload {
  applicant_name?: string;
  applicant_email?: string;
  company_name?: string;
  application_type?: ApplicationType;
  description?: string;
}

export interface DecisionPayload {
  decision: 'approved' | 'rejected' | 'need_more_information';
  reviewer_comment?: string;
}

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under Review',
  need_more_information: 'Need More Info',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const APPLICATION_TYPE_LABELS: Record<ApplicationType, string> = {
  recordation: 'Recordation',
  renewal: 'Renewal',
  change_of_ownership: 'Change of Ownership',
  change_of_name: 'Change of Name',
  discontinuation: 'Discontinuation',
};
