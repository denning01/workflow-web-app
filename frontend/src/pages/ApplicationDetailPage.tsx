import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApplication } from '@/hooks/useApplications';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { WorkflowActionButtons } from '@/components/WorkflowActionButtons';
import { AuditTimeline } from '@/components/AuditTimeline';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { formatDateTime } from '@/utils';

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-0">
      <dt className="sm:w-44 flex-shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-0.5">
        {label}
      </dt>
      <dd className="text-sm text-slate-800 dark:text-slate-200 font-medium">{value}</dd>
    </div>
  );
}

const WORKFLOW_STEPS = [
  { key: 'draft', label: 'Draft' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'decision', label: 'Decision' },
];

function WorkflowProgress({ status }: { status: string }) {
  const stepIndex: Record<string, number> = {
    draft: 0,
    submitted: 1,
    under_review: 2,
    approved: 3,
    rejected: 3,
    need_more_information: 3,
  };
  const currentStep = stepIndex[status] ?? 0;
  const isFinal = ['approved', 'rejected'].includes(status);
  const isNeedInfo = status === 'need_more_information';

  return (
    <div className="flex items-center gap-0 w-full max-w-lg">
      {WORKFLOW_STEPS.map((step, i) => {
        const isCompleted = i < currentStep || (i < 3 && (isFinal || isNeedInfo));
        const isActive = i === currentStep;
        const isCurrentDecision = i === 3 && (isFinal || isNeedInfo);

        const label =
          i === 3
            ? isFinal
              ? status === 'approved'
                ? 'Approved'
                : 'Rejected'
              : isNeedInfo
              ? 'Need Info'
              : 'Decision'
            : step.label;

        const circleClass =
          isCompleted || isCurrentDecision
            ? isCurrentDecision && status === 'rejected'
              ? 'bg-red-500 border-red-500 text-white'
              : isCurrentDecision && isNeedInfo
              ? 'bg-amber-500 border-amber-500 text-white'
              : 'bg-emerald-500 border-emerald-500 text-white'
            : isActive
            ? 'bg-brand-600 border-brand-600 text-white'
            : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400';

        return (
          <div key={step.key} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${circleClass}`}
              >
                {isCompleted && !isCurrentDecision ? (
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`text-xs whitespace-nowrap font-medium ${
                  isActive || isCompleted
                    ? 'text-slate-700 dark:text-slate-200'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {label}
              </span>
            </div>
            {i < WORKFLOW_STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-1 mb-5 transition-all ${
                  i < currentStep || (i < 2 && (isFinal || isNeedInfo))
                    ? 'bg-emerald-400'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: app, isLoading, isError, error } = useApplication(id || '');

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !app) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16 animate-fade-in">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-2">
          Application Not Found
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          {(error as Error)?.message || 'This application could not be loaded.'}
        </p>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to List
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-brand-600 transition-colors">
          Applications
        </Link>
        <span>/</span>
        <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
          {app.tracking_number}
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
              {app.applicant_name}
            </h1>
            <StatusBadge status={app.status} label={app.status_display} size="lg" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {app.company_name} · {app.application_type_display}
          </p>
        </div>
        <div className="flex-shrink-0">
          <WorkflowActionButtons application={app} />
        </div>
      </div>

      {/* Workflow progress */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-5">
          Workflow Progress
        </h2>
        <WorkflowProgress status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
              Application Details
            </h2>
            <dl className="space-y-3.5">
              <DetailRow
                label="Tracking #"
                value={
                  <span className="font-mono text-xs bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 px-2 py-1 rounded-md">
                    {app.tracking_number}
                  </span>
                }
              />
              <DetailRow label="Applicant" value={app.applicant_name} />
              <DetailRow
                label="Email"
                value={
                  <a
                    href={`mailto:${app.applicant_email}`}
                    className="text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    {app.applicant_email}
                  </a>
                }
              />
              <DetailRow label="Company" value={app.company_name} />
              <DetailRow label="Type" value={app.application_type_display} />
            </dl>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Description
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {app.description}
            </p>
          </div>

          {app.reviewer_comment && (
            <div
              className={`rounded-2xl border p-6 ${
                app.status === 'approved'
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                  : app.status === 'rejected'
                  ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
              }`}
            >
              <h2
                className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
                  app.status === 'approved'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : app.status === 'rejected'
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                Reviewer Comment
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                "{app.reviewer_comment}"
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
              Timeline
            </h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Created</dt>
                <dd className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                  {formatDateTime(app.created_at)}
                </dd>
              </div>
              {app.submitted_at && (
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Submitted</dt>
                  <dd className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                    {formatDateTime(app.submitted_at)}
                  </dd>
                </div>
              )}
              {app.reviewed_at && (
                <div>
                  <dt className="text-xs text-slate-400 dark:text-slate-500">Reviewed</dt>
                  <dd className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                    {formatDateTime(app.reviewed_at)}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-slate-400 dark:text-slate-500">Last Updated</dt>
                <dd className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                  {formatDateTime(app.updated_at)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
              Activity Log
            </h2>
            <AuditTimeline logs={app.audit_logs} />
          </div>
        </div>
      </div>
    </div>
  );
}
