import type { FormEvent, ReactNode } from 'react'

interface JobSubmitPanelProps {
  jobName: string
  isSubmitting: boolean
  onJobNameChange: (nextValue: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  detailsContent: ReactNode
}

export function JobSubmitPanel({
  jobName,
  isSubmitting,
  onJobNameChange,
  onSubmit,
  detailsContent,
}: JobSubmitPanelProps) {
  return (
    <section
      aria-labelledby="submit-job-title"
      className="min-w-0 w-full rounded-2xl border border-fluo-border bg-fluo-surface p-5 lg:overflow-y-auto"
    >
      <h2 id="submit-job-title" className="text-xl font-semibold">
        Submit a job
      </h2>
      <div className="mt-2 h-1 w-20 rounded-full bg-fluo-lime-500" aria-hidden="true" />
      <form className="mt-4 space-y-3" onSubmit={onSubmit}>
        <label htmlFor="job-name" className="block text-sm font-medium">
          Job name
        </label>
        <input
          id="job-name"
          name="jobName"
          type="text"
          value={jobName}
          onChange={(event) => onJobNameChange(event.target.value)}
          autoComplete="off"
          className="w-full rounded-lg border border-fluo-border bg-white px-3 py-2 text-base text-fluo-text shadow-sm outline-none focus-visible:border-fluo-indigo-900 focus-visible:ring-2 focus-visible:ring-fluo-lime-500"
          placeholder="e.g. Generate weekly report"
          disabled={isSubmitting}
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-fluo-pink-600 px-4 py-2 font-semibold text-white shadow-sm shadow-fluo-lime-500/20 hover:bg-fluo-pink-500 hover:shadow-fluo-lime-500/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fluo-lime-500 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit job'}
        </button>
      </form>
      <p className="mt-3 text-sm text-fluo-muted">Statuses: Queued, Processing, Done, Failed.</p>
      {detailsContent}
    </section>
  )
}
