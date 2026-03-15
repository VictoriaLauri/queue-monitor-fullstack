import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { clearAllJobs, createJob, fetchJobById, fetchJobs, retryJobById } from './api/jobsApi'
import { JobDetailsPanel } from './components/JobDetailsPanel'
import { JobListPanel } from './components/JobListPanel'
import { JobSubmitPanel } from './components/JobSubmitPanel'
import type { Job } from './types/job'

const POLL_INTERVAL_MS = 3000

const sortByNewest = (jobs: Job[]): Job[] =>
  [...jobs].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  )

function App() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [activeFilter, setActiveFilter] = useState<'all' | 'failed'>('all')
  const [jobName, setJobName] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isClearing, setIsClearing] = useState(false)
  const [retryingJobId, setRetryingJobId] = useState<string | null>(null)
  const [detailsLoadingId, setDetailsLoadingId] = useState<string | null>(null)
  const [selectedJobDetails, setSelectedJobDetails] = useState<Job | null>(null)
  const [isDetailsCollapsed, setIsDetailsCollapsed] = useState(false)
  const [detailsError, setDetailsError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState<string>('')
  const isFetchInFlightRef = useRef(false)
  const hasLoadedRef = useRef(false)

  const loadJobs = useCallback(async (silent = false): Promise<void> => {
    if (isFetchInFlightRef.current) {
      return
    }

    isFetchInFlightRef.current = true
    if (!silent) {
      setIsLoading(true)
    }

    try {
      const nextJobs = await fetchJobs()
      setJobs(sortByNewest(nextJobs))
      setLastUpdatedAt(new Date().toISOString())
      setError(null)
      if (hasLoadedRef.current) {
        setAnnouncement('Job list refreshed.')
      }
      hasLoadedRef.current = true
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Failed to fetch jobs.'
      setError(message)
    } finally {
      if (!silent) {
        setIsLoading(false)
      }
      isFetchInFlightRef.current = false
    }
  }, [])

  useEffect(() => {
    void loadJobs(false)
    const intervalId = window.setInterval(() => {
      void loadJobs(true)
    }, POLL_INTERVAL_MS)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [loadJobs])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedName = jobName.trim()
    if (!normalizedName) {
      setError('Please provide a job name.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const createdJob = await createJob(normalizedName)
      setJobName('')
      setJobs((previousJobs) => sortByNewest([createdJob, ...previousJobs]))
      setAnnouncement(`Job "${createdJob.name}" submitted and queued.`)
      void loadJobs(true)
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Failed to submit job.'
      setError(message)
      setAnnouncement('Failed to submit job.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRetry = async (job: Job): Promise<void> => {
    setRetryingJobId(job.id)
    setError(null)

    try {
      const retriedJob = await retryJobById(job.id)
      setJobs((previousJobs) => sortByNewest([retriedJob, ...previousJobs]))
      setAnnouncement(`Retried "${job.name}" as a new job.`)
      void loadJobs(true)
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Failed to retry job.'
      setError(message)
      setAnnouncement('Failed to retry job.')
    } finally {
      setRetryingJobId(null)
    }
  }

  const handleViewDetails = async (jobId: string): Promise<void> => {
    setDetailsLoadingId(jobId)
    setDetailsError(null)
    try {
      const latestJob = await fetchJobById(jobId)
      setSelectedJobDetails(latestJob)
      setAnnouncement(`Loaded details for job "${latestJob.name}".`)
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Failed to load job details.'
      setDetailsError(message)
      setAnnouncement('Failed to load job details.')
    } finally {
      setDetailsLoadingId(null)
    }
  }

  const handleClearAllJobs = async (): Promise<void> => {
    const shouldClear = window.confirm(
      'Clear all jobs from the list? This will remove all jobs from backend storage.',
    )
    if (!shouldClear) {
      return
    }

    setIsClearing(true)
    setError(null)
    try {
      await clearAllJobs()
      setJobs([])
      setSelectedJobDetails(null)
      setDetailsError(null)
      setAnnouncement('All jobs cleared.')
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Failed to clear jobs.'
      setError(message)
      setAnnouncement('Failed to clear jobs.')
    } finally {
      setIsClearing(false)
    }
  }

  const jobsCountLabel = useMemo(
    () => `${jobs.length} ${jobs.length === 1 ? 'job' : 'jobs'} total`,
    [jobs.length],
  )
  const failedCount = useMemo(
    () => jobs.filter((job) => job.status === 'failed').length,
    [jobs],
  )
  const filteredJobs = useMemo(
    () => (activeFilter === 'failed' ? jobs.filter((job) => job.status === 'failed') : jobs),
    [activeFilter, jobs],
  )
  const selectedDetailsId = selectedJobDetails?.id ?? null
  const displayedDetails = selectedJobDetails ?? jobs[0] ?? null

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-fluo-lime-500 focus:px-3 focus:py-2 focus:font-semibold focus:text-black focus:outline-none"
      >
        Skip to content
      </a>
      <div className="min-h-screen bg-fluo-canvas px-4 py-8 text-fluo-text sm:px-6 lg:h-screen lg:overflow-hidden">
        <header className="mx-auto mb-6 w-full max-w-5xl rounded-2xl border border-fluo-border bg-fluo-surface p-6">
          <h1 className="text-3xl font-bold tracking-tight">Background Jobs Dashboard</h1>
          <p className="mt-2 text-fluo-muted">
            Submit jobs and track status updates live every few seconds.
          </p>
        </header>

        <main
          id="main-content"
          className="mx-auto grid w-full max-w-5xl gap-6 lg:h-[calc(100vh-14.5rem)] lg:grid-cols-[360px_1fr] lg:overflow-hidden"
        >
          <JobSubmitPanel
            jobName={jobName}
            isSubmitting={isSubmitting}
            onJobNameChange={setJobName}
            onSubmit={handleSubmit}
            detailsContent={
              <JobDetailsPanel
                displayedDetails={displayedDetails}
                selectedJobDetails={selectedJobDetails}
                isCollapsed={isDetailsCollapsed}
                onToggleCollapse={() => {
                  setIsDetailsCollapsed((previous) => !previous)
                }}
              />
            }
          />

          <JobListPanel
            jobsCountLabel={jobsCountLabel}
            failedCount={failedCount}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            lastUpdatedAt={lastUpdatedAt}
            isLoading={isLoading}
            isClearing={isClearing}
            jobs={jobs}
            filteredJobs={filteredJobs}
            error={error}
            detailsError={detailsError}
            detailsLoadingId={detailsLoadingId}
            selectedDetailsId={selectedDetailsId}
            retryingJobId={retryingJobId}
            isSubmitting={isSubmitting}
            onClearAllJobs={() => {
              void handleClearAllJobs()
            }}
            onViewDetails={(jobId) => {
              void handleViewDetails(jobId)
            }}
            onRetry={(job) => {
              void handleRetry(job)
            }}
          />
        </main>

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </>
  )
}

export default App
