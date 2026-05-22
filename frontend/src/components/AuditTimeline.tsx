import type { AuditLog } from '@/types';
import { formatDateTime } from '@/utils';

interface AuditTimelineProps {
  logs: AuditLog[];
}

const ACTION_ICONS: Record<string, string> = {
  'Application Created': '📝',
  'Application Submitted': '📤',
  'Review Started': '🔍',
  'Application Approved': '✅',
  'Application Rejected': '❌',
  'More Information Requested': '💬',
  'Application Resubmitted': '🔄',
  'Application Updated': '✏️',
};

export function AuditTimeline({ logs }: AuditTimelineProps) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-4">No activity yet.</p>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700" />
      <div className="space-y-6">
        {[...logs].reverse().map((log, index) => {
          const icon =
            Object.entries(ACTION_ICONS).find(([key]) => log.action.startsWith(key))?.[1] ||
            '•';

          return (
            <div
              key={log.id}
              className="relative flex gap-4 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="relative z-10 flex-shrink-0 w-10 h-10 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center text-base shadow-sm">
                {icon}
              </div>
              <div className="flex-1 min-w-0 pt-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {log.action}
                  </p>
                  <time className="text-xs text-slate-400 dark:text-slate-500 flex-shrink-0">
                    {formatDateTime(log.created_at)}
                  </time>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  by <span className="font-medium">{log.performed_by}</span>
                  {log.from_status && log.to_status && log.from_status !== log.to_status && (
                    <span className="ml-2">
                      · <span className="text-slate-400">{log.from_status}</span>
                      {' → '}
                      <span className="text-slate-600 dark:text-slate-300">{log.to_status}</span>
                    </span>
                  )}
                </p>
                {log.comment && (
                  <div className="mt-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-700 italic">
                    "{log.comment}"
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
