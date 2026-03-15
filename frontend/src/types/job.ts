export type JobStatus = 'queued' | 'processing' | 'done' | 'failed'

export interface Job {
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
