import { Link } from 'react-router-dom';
import type { ApplicationListItem } from '@/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/utils';

interface ApplicationTableProps {
  applications: ApplicationListItem[];
}

export function ApplicationTable({ applications }: ApplicationTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-800">
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Tracking #
            </th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Applicant
            </th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">
              Company
            </th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden lg:table-cell">
              Type
            </th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Status
            </th>
            <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden sm:table-cell">
              Created
            </th>
            <th className="px-5 py-3.5" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
          {applications.map((app) => (
            <tr
              key={app.id}
              className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors duration-100"
            >
              <td className="px-5 py-4">
                <span className="font-mono text-xs font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/50 px-2 py-1 rounded-md">
                  {app.tracking_number}
                </span>
              </td>
              <td className="px-5 py-4">
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {app.applicant_name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {app.applicant_email}
                  </p>
                </div>
              </td>
              <td className="px-5 py-4 hidden md:table-cell">
                <span className="text-slate-600 dark:text-slate-300">{app.company_name}</span>
              </td>
              <td className="px-5 py-4 hidden lg:table-cell">
                <span className="text-slate-500 dark:text-slate-400">
                  {app.application_type_display}
                </span>
              </td>
              <td className="px-5 py-4">
                <StatusBadge status={app.status} label={app.status_display} />
              </td>
              <td className="px-5 py-4 hidden sm:table-cell">
                <span className="text-slate-400 dark:text-slate-500 text-xs">
                  {formatDate(app.created_at)}
                </span>
              </td>
              <td className="px-5 py-4">
                <Link
                  to={`/applications/${app.id}`}
                  className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400 hover:text-brand-700"
                >
                  View
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
