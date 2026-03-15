import type { Job } from '../types/job'
import { formatDateTime } from '../lib/jobsUi'
import { JobListItem } from './JobListItem'

interface JobListPanelProps {
  jobsCountLabel: string
  failedCount: number
  activeFilter: 'all' | 'failed'
  setActiveFilter: (filter: 'all' | 'failed') => void
  lastUpdatedAt: string | null
  isLoading: boolean
  isClearing: boolean
  jobs: Job[]
  filteredJobs: Job[]
  error: string | null
  detailsError: string | null
  detailsLoadingId: string | null
  selectedDetailsId: string | null
  retryingJobId: string | null
  isSubmitting: boolean
  onClearAllJobs: () => void
  onViewDetails: (jobId: string) => void
  onRetry: (job: Job) => void
}

export function JobListPanel({
  jobsCountLabel,
  failedCount,
  activeFilter,
  setActiveFilter,
  lastUpdatedAt,
  isLoading,
  isClearing,
  jobs,
  filteredJobs,
  error,
  detailsError,
  detailsLoadingId,
  selectedDetailsId,
  retryingJobId,
  isSubmitting,
  onClearAllJobs,
  onViewDetails,
  onRetry,
}: JobListPanelProps) {
  return (
    <section
      aria-labelledby="job-list-title"
      className="flex min-w-0 w-full min-h-0 flex-col rounded-2xl border border-fluo-border bg-fluo-surface p-5"
    >
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="job-list-title" className="text-xl font-semibold">
              Jobs
            </h2>
            <div className="mt-2 h-1 w-12 rounded-full bg-fluo-lime-500" aria-hidden="true" />
            <p className="text-sm text-fluo-muted">{jobsCountLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClearAllJobs}
            className="rounded-md border border-fluo-coral-500 bg-fluo-coral-500/10 px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-fluo-text hover:bg-fluo-coral-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-lime-500 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading || isClearing || jobs.length === 0}
          >
            {isClearing ? 'Clearing...' : 'Clear all jobs'}
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-fluo-border bg-fluo-canvas p-1">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`rounded-md px-3 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-lime-500 ${
                activeFilter === 'all'
                  ? 'bg-fluo-lime-500 text-black'
                  : 'text-fluo-text hover:bg-fluo-border'
              }`}
              aria-pressed={activeFilter === 'all'}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('failed')}
              className={`rounded-md px-3 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-lime-500 ${
                activeFilter === 'failed'
                  ? 'bg-fluo-coral-500 text-black'
                  : 'text-fluo-text hover:bg-fluo-border'
              }`}
              aria-pressed={activeFilter === 'failed'}
            >
              Failed ({failedCount})
            </button>
          </div>
          {lastUpdatedAt ? (
            <p className="ml-auto flex items-center gap-2 whitespace-nowrap text-right text-xs text-fluo-muted sm:text-sm">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-fluo-lime-500"
                aria-hidden="true"
              />
              Last refreshed: {formatDateTime(lastUpdatedAt)}
            </p>
          ) : null}
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-fluo-coral-500/40 bg-fluo-coral-500/10 px-3 py-2 text-sm font-medium text-fluo-text"
        >
          {error}
        </p>
      ) : null}

      {detailsError ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-fluo-coral-500/40 bg-fluo-coral-500/10 px-3 py-2 text-sm font-medium text-fluo-text"
        >
          {detailsError}
        </p>
      ) : null}

      {detailsLoadingId ? <p className="mb-4 text-sm text-fluo-muted">Loading details...</p> : null}

      {isLoading ? <p className="text-fluo-muted">Loading jobs...</p> : null}

      {!isLoading && jobs.length === 0 ? (
        <p className="text-fluo-muted">
          No jobs yet. <span className="rounded bg-fluo-lime-500 px-1 py-0.5 font-medium text-black">Submit one</span>{' '}
          to get started.
        </p>
      ) : null}

      {!isLoading && jobs.length > 0 && filteredJobs.length === 0 ? (
        <p className="text-fluo-muted">No failed jobs at the moment.</p>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto px-1">
        {!isLoading && filteredJobs.length > 0 ? (
          <ul className="space-y-3" aria-label="Job list">
            {filteredJobs.map((job) => (
              <JobListItem
                key={job.id}
                job={job}
                selectedDetailsId={selectedDetailsId}
                detailsLoadingId={detailsLoadingId}
                retryingJobId={retryingJobId}
                isSubmitting={isSubmitting}
                onViewDetails={onViewDetails}
                onRetry={onRetry}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
