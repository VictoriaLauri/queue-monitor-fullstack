import type { Job } from '../types/job'
import { formatDateTime, statusLabels } from '../lib/jobsUi'

interface JobDetailsPanelProps {
  displayedDetails: Job | null
  selectedJobDetails: Job | null
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export function JobDetailsPanel({
  displayedDetails,
  selectedJobDetails,
  isCollapsed,
  onToggleCollapse,
}: JobDetailsPanelProps) {
  const detailsPanelId = 'job-details-panel'

  return (
    <section className="mt-4 border-t border-fluo-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-fluo-text">Job Details</h3>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="rounded-md border border-fluo-border bg-white px-2.5 py-1 text-xs font-semibold text-fluo-text hover:bg-fluo-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-lime-500"
          aria-expanded={!isCollapsed}
          aria-controls={detailsPanelId}
        >
          {isCollapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>

      <div id={detailsPanelId}>
        {!isCollapsed ? (
          displayedDetails ? (
            <div className="mt-3 rounded-xl border border-fluo-border bg-white p-4">
              {selectedJobDetails ? (
                <p className="mb-2 text-xs font-medium text-fluo-muted">Loaded via GET /jobs/:id</p>
              ) : (
                <p className="mb-2 text-xs font-medium text-fluo-muted">
                  Showing latest job by default
                </p>
              )}
              <dl className="grid gap-1 text-sm text-fluo-muted">
                <div>
                  <dt className="font-medium text-fluo-text">ID:</dt>
                  <dd className="mt-1 wrap-break-word text-sm text-fluo-muted">
                    {displayedDetails.id}
                  </dd>
                </div>
                <div>
                  <dt className="inline font-medium text-fluo-text">Name: </dt>
                  <dd className="inline">{displayedDetails.name}</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-fluo-text">Status: </dt>
                  <dd className="inline">{statusLabels[displayedDetails.status]}</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-fluo-text">Created: </dt>
                  <dd className="inline">{formatDateTime(displayedDetails.createdAt)}</dd>
                </div>
                {displayedDetails.finishedAt ? (
                  <div>
                    <dt className="inline font-medium text-fluo-text">Finished: </dt>
                    <dd className="inline">{formatDateTime(displayedDetails.finishedAt)}</dd>
                  </div>
                ) : null}
                {displayedDetails.retriedByJobId ? (
                  <div>
                    <dt className="font-medium text-fluo-text">Retried by job:</dt>
                    <dd className="mt-1 wrap-break-word text-sm text-fluo-muted">
                      {displayedDetails.retriedByJobId}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : (
            <p className="mt-3 text-sm text-fluo-muted">No job details yet. Submit a job first.</p>
          )
        ) : null}
      </div>
    </section>
  )
}
