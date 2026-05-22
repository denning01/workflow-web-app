import { useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useApplication, useCreateApplication, useUpdateApplication } from '@/hooks/useApplications';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ApplicationType } from '@/types';

interface FormData {
  applicant_name: string;
  applicant_email: string;
  company_name: string;
  application_type: ApplicationType;
  description: string;
}

const APPLICATION_TYPES: { value: ApplicationType; label: string }[] = [
  { value: 'recordation', label: 'Recordation' },
  { value: 'renewal', label: 'Renewal' },
  { value: 'change_of_ownership', label: 'Change of Ownership' },
  { value: 'change_of_name', label: 'Change of Name' },
  { value: 'discontinuation', label: 'Discontinuation' },
];

const INPUT_CLASSES =
  'w-full px-4 py-2.5 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-400 transition-all duration-150';

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

export function ApplicationFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();

  const { data: existing, isLoading } = useApplication(id || '');
  const createMutation = useCreateApplication();
  const updateMutation = useUpdateApplication(id || '');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormData>();

  useEffect(() => {
    if (existing && isEditing) {
      reset({
        applicant_name: existing.applicant_name,
        applicant_email: existing.applicant_email,
        company_name: existing.company_name,
        application_type: existing.application_type,
        description: existing.description,
      });
    }
  }, [existing, isEditing, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync(data);
        toast.success('Application updated!');
        navigate(`/applications/${id}`);
      } else {
        const created = await createMutation.mutateAsync(data);
        toast.success('Application draft created!');
        navigate(`/applications/${created.id}`);
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 space-y-4 border border-slate-200 dark:border-slate-800">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (
    isEditing &&
    existing &&
    existing.status !== 'draft' &&
    existing.status !== 'need_more_information'
  ) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 animate-fade-in">
        <div className="text-4xl mb-4">🔒</div>
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mb-2">
          Not Editable
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          This application cannot be edited in its current status.
        </p>
        <Button variant="secondary" onClick={() => navigate(`/applications/${id}`)}>
          Back to Application
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
        <Link to="/" className="hover:text-brand-600 transition-colors">
          Applications
        </Link>
        <span>/</span>
        {isEditing && (
          <>
            <Link
              to={`/applications/${id}`}
              className="hover:text-brand-600 transition-colors font-mono text-xs"
            >
              {existing?.tracking_number}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-slate-700 dark:text-slate-200">
          {isEditing ? 'Edit' : 'New Application'}
        </span>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            {isEditing ? 'Edit Application' : 'New Application'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isEditing
              ? 'Update the details below and save your changes.'
              : 'Fill in the details below to create a new application draft.'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField
              label="Applicant Name"
              required
              error={errors.applicant_name?.message}
            >
              <input
                {...register('applicant_name', { required: 'Applicant name is required' })}
                type="text"
                placeholder="John Doe"
                className={INPUT_CLASSES}
              />
            </FormField>

            <FormField
              label="Applicant Email"
              required
              error={errors.applicant_email?.message}
            >
              <input
                {...register('applicant_email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Invalid email address',
                  },
                })}
                type="email"
                placeholder="john@example.com"
                className={INPUT_CLASSES}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField
              label="Company Name"
              required
              error={errors.company_name?.message}
            >
              <input
                {...register('company_name', { required: 'Company name is required' })}
                type="text"
                placeholder="Acme Corp"
                className={INPUT_CLASSES}
              />
            </FormField>

            <FormField
              label="Application Type"
              required
              error={errors.application_type?.message}
            >
              <select
                {...register('application_type', {
                  required: 'Please select an application type',
                })}
                className={INPUT_CLASSES}
              >
                <option value="">Select type...</option>
                {APPLICATION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Description" required error={errors.description?.message}>
            <textarea
              {...register('description', {
                required: 'Description is required',
                minLength: {
                  value: 20,
                  message: 'Description must be at least 20 characters',
                },
              })}
              rows={5}
              placeholder="Describe the purpose and details of this application..."
              className={`${INPUT_CLASSES} resize-none`}
            />
          </FormField>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(isEditing ? `/applications/${id}` : '/')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isEditing && !isDirty}
            >
              {isEditing ? 'Save Changes' : 'Create Draft'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
