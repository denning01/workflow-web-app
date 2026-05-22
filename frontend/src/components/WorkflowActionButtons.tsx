import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import type { Application, DecisionPayload } from '@/types';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  useSubmitApplication,
  useStartReview,
  useMakeDecision,
  useResubmitApplication,
} from '@/hooks/useApplications';

interface WorkflowActionButtonsProps {
  application: Application;
}

type ModalType =
  | 'submit'
  | 'start_review'
  | 'approve'
  | 'reject'
  | 'need_more_info'
  | 'resubmit'
  | null;

export function WorkflowActionButtons({ application }: WorkflowActionButtonsProps) {
  const navigate = useNavigate();
  const [modal, setModal] = useState<ModalType>(null);
  const [reviewerComment, setReviewerComment] = useState('');

  const submitMutation = useSubmitApplication();
  const startReviewMutation = useStartReview();
  const decisionMutation = useMakeDecision();
  const resubmitMutation = useResubmitApplication();

  const handleSubmit = async () => {
    try {
      await submitMutation.mutateAsync(application.id);
      toast.success('Application submitted successfully!');
      setModal(null);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const handleStartReview = async () => {
    try {
      await startReviewMutation.mutateAsync(application.id);
      toast.success('Application moved to Under Review.');
      setModal(null);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const handleDecision = async (decision: DecisionPayload['decision']) => {
    if (
      (decision === 'rejected' || decision === 'need_more_information') &&
      !reviewerComment.trim()
    ) {
      toast.error('Reviewer comment is required for this decision.');
      return;
    }
    try {
      await decisionMutation.mutateAsync({
        id: application.id,
        payload: { decision, reviewer_comment: reviewerComment || undefined },
      });
      const labels: Record<string, string> = {
        approved: 'Application approved!',
        rejected: 'Application rejected.',
        need_more_information: 'More information requested.',
      };
      toast.success(labels[decision]);
      setModal(null);
      setReviewerComment('');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const handleResubmit = async () => {
    try {
      await resubmitMutation.mutateAsync(application.id);
      toast.success('Application resubmitted!');
      setModal(null);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  const closeModal = () => {
    setModal(null);
    setReviewerComment('');
  };

  const { status } = application;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {/* DRAFT */}
        {status === 'draft' && (
          <>
            <Button
              variant="secondary"
              onClick={() => navigate(`/applications/${application.id}/edit`)}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              }
            >
              Edit
            </Button>
            <Button
              variant="primary"
              onClick={() => setModal('submit')}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              }
            >
              Submit
            </Button>
          </>
        )}

        {/* SUBMITTED */}
        {status === 'submitted' && (
          <Button
            variant="primary"
            onClick={() => setModal('start_review')}
            icon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            }
          >
            Start Review
          </Button>
        )}

        {/* UNDER REVIEW */}
        {status === 'under_review' && (
          <>
            <Button
              variant="success"
              onClick={() => setModal('approve')}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              }
            >
              Approve
            </Button>
            <Button
              variant="warning"
              onClick={() => setModal('need_more_info')}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            >
              Need Info
            </Button>
            <Button
              variant="danger"
              onClick={() => setModal('reject')}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              }
            >
              Reject
            </Button>
          </>
        )}

        {/* NEED MORE INFO */}
        {status === 'need_more_information' && (
          <>
            <Button
              variant="secondary"
              onClick={() => navigate(`/applications/${application.id}/edit`)}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              }
            >
              Edit
            </Button>
            <Button
              variant="primary"
              onClick={() => setModal('resubmit')}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              }
            >
              Resubmit
            </Button>
          </>
        )}
      </div>

      {/* Modals */}
      <ConfirmDialog
        open={modal === 'submit'}
        title="Submit Application"
        description="Are you sure you want to submit this application? Once submitted, it will be queued for review."
        confirmLabel="Submit Application"
        variant="primary"
        loading={submitMutation.isPending}
        onConfirm={handleSubmit}
        onCancel={closeModal}
      />

      <ConfirmDialog
        open={modal === 'start_review'}
        title="Start Review"
        description="Move this application into the review process?"
        confirmLabel="Start Review"
        variant="primary"
        loading={startReviewMutation.isPending}
        onConfirm={handleStartReview}
        onCancel={closeModal}
      />

      <ConfirmDialog
        open={modal === 'approve'}
        title="Approve Application"
        description="This will approve the application. You may optionally add a comment."
        confirmLabel="Approve"
        variant="success"
        loading={decisionMutation.isPending}
        onConfirm={() => handleDecision('approved')}
        onCancel={closeModal}
      >
        <textarea
          value={reviewerComment}
          onChange={(e) => setReviewerComment(e.target.value)}
          placeholder="Optional reviewer comment..."
          rows={3}
          className="w-full text-sm p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/30 resize-none"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={modal === 'need_more_info'}
        title="Request More Information"
        description="Please explain what additional information is needed. This is required."
        confirmLabel="Send Request"
        variant="warning"
        loading={decisionMutation.isPending}
        onConfirm={() => handleDecision('need_more_information')}
        onCancel={closeModal}
      >
        <textarea
          value={reviewerComment}
          onChange={(e) => setReviewerComment(e.target.value)}
          placeholder="Required: describe what information is needed..."
          rows={3}
          className="w-full text-sm p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 resize-none"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={modal === 'reject'}
        title="Reject Application"
        description="Please provide a reason for rejection. This is required."
        confirmLabel="Reject Application"
        variant="danger"
        loading={decisionMutation.isPending}
        onConfirm={() => handleDecision('rejected')}
        onCancel={closeModal}
      >
        <textarea
          value={reviewerComment}
          onChange={(e) => setReviewerComment(e.target.value)}
          placeholder="Required: reason for rejection..."
          rows={3}
          className="w-full text-sm p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/30 resize-none"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={modal === 'resubmit'}
        title="Resubmit Application"
        description="This will resubmit your application for review with the updated information."
        confirmLabel="Resubmit"
        variant="primary"
        loading={resubmitMutation.isPending}
        onConfirm={handleResubmit}
        onCancel={closeModal}
      />
    </>
  );
}
