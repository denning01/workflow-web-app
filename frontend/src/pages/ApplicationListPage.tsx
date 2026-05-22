import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApplications } from '@/hooks/useApplications';
import { useDebounce } from '@/hooks/useDebounce';
import { ApplicationTable } from '@/components/ApplicationTable';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import type { ApplicationStatus } from '@/types';

const STATUSES: { value: string; label: string; status?: ApplicationStatus }[] = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft', status: 'draft' },
  { value: 'submitted', label: 'Submitted', status: 'submitted' },
  { value: 'under_review', label: 'Under Review', status: 'under_review' },
  { value: 'need_more_information', label: 'Need Info', status: 'need_more_information' },
  { value: 'approved', label: 'Approved', status: 'approved' },
  { value: 'rejected', label: 'Rejected', status: 'rejected' },
];

export function ApplicationListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading, isError, error } = useApplications({
    search: debouncedSearch || undefined,
    status: status || undefined,
    page,
    page_size: 10,
    ordering: '-created_at',
  });

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleStatusChange = (val: string) => {
    setStatus(val);
    setPage(1);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
            Applications
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {data
              ? `${data.total} total application${data.total !== 1 ? 's' : ''}`
              : 'Loading...'}
          </p>
        </div>
        <Link to="/applications/new">
          <Button
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            New Application
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name, company, or tracking #..."
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              onClick={() => handleStatusChange(s.value)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all duration-150 ${
                status === s.value
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} />
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-6 text-center">
          <p className="text-sm text-red-600 dark:text-red-400">
            {(error as Error)?.message || 'Failed to load applications.'}
          </p>
        </div>
      ) : data && data.items.length > 0 ? (
        <>
          <ApplicationTable applications={data.items} />
          {data.total_pages > 1 && (
            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              total={data.total}
              pageSize={data.page_size}
              onPageChange={setPage}
            />
          )}
        </>
      ) : (
        <EmptyState
          title={search || status ? 'No results found' : 'No applications yet'}
          description={
            search || status
              ? 'Try adjusting your search or filters.'
              : 'Create your first application to get started.'
          }
          action={
            !search && !status ? (
              <Link to="/applications/new">
                <Button size="sm">Create Application</Button>
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
