import { cardAccentStyles, formatDateTime, statusLabels, statusStyles } from '../lib/jobsUi'
import type { Job } from '../types/job'

interface JobListItemProps {
  job: Job
  selectedDetailsId: string | null
  detailsLoadingId: string | null
  retryingJobId: string | null
  isSubmitting: boolean
  onViewDetails: (jobId: string) => void
  onRetry: (job: Job) => void
}

export function JobListItem({
  job,
  selectedDetailsId,
  detailsLoadingId,
  retryingJobId,
  isSubmitting,
  onViewDetails,
  onRetry,
}: JobListItemProps) {
  return (
    <li
      className={`rounded-xl border border-fluo-border bg-fluo-canvas p-4 ${cardAccentStyles[job.status]}`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <p className="font-semibold">{job.name}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(job.id)}
            className={`rounded-md border px-3 py-1 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-lime-500 disabled:cursor-not-allowed disabled:opacity-70 ${
              selectedDetailsId === job.id
                ? 'border-fluo-lime-500 bg-fluo-lime-500 text-black'
                : 'border-fluo-border bg-white text-fluo-text hover:bg-fluo-border'
            }`}
            disabled={detailsLoadingId === job.id}
          >
            {detailsLoadingId === job.id
              ? 'Loading...'
              : selectedDetailsId === job.id
                ? 'Viewing'
                : 'Details'}
          </button>
          {job.status === 'failed' ? (
            <button
              type="button"
              onClick={() => onRetry(job)}
              className="rounded-md bg-fluo-lime-500 px-3 py-1 text-xs font-semibold text-black shadow-sm hover:bg-fluo-lime-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-text disabled:cursor-not-allowed disabled:bg-fluo-border disabled:text-fluo-muted disabled:shadow-none"
              disabled={retryingJobId === job.id || isSubmitting || job.retryUsed}
            >
              {retryingJobId === job.id ? 'Retrying...' : job.retryUsed ? 'Retried' : 'Retry'}
            </button>
          ) : null}
          <span
            className={`inline-flex min-h-6 min-w-24 items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[job.status]}`}
          >
            {statusLabels[job.status]}
          </span>
        </div>
      </div>
      <dl className="grid gap-1 text-sm text-fluo-muted sm:grid-cols-2">
        <div>
          <dt className="inline font-medium text-fluo-text">Created: </dt>
          <dd className="inline">{formatDateTime(job.createdAt)}</dd>
        </div>
        {job.finishedAt ? (
          <div>
            <dt className="inline font-medium text-fluo-text">Finished: </dt>
            <dd className="inline">{formatDateTime(job.finishedAt)}</dd>
          </div>
        ) : null}
      </dl>
    </li>
  )
}
