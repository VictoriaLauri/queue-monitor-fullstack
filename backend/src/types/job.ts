// This file contains the types for the job entity.
export type JobStatus = 'queued' | 'processing' | 'done' | 'failed'

export interface Job {
  // The unique identifier for the job.
  id: string
  name: string
  status: JobStatus
  createdAt: string
  startedAt?: string
  finishedAt?: string
  error?: string
  retryUsed?: boolean
  retriedByJobId?: string
}
