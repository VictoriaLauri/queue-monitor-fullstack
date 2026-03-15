import type { JobStatus } from '../types/job'

export const statusStyles: Record<JobStatus, string> = {
  queued: 'bg-fluo-indigo-900 text-white',
  processing: 'bg-fluo-violet-500 text-white',
  done: 'bg-fluo-lime-500 text-black',
  failed: 'bg-fluo-coral-500 text-black',
}

export const cardAccentStyles: Record<JobStatus, string> = {
  queued: 'border-l-4 border-l-fluo-lime-500',
  processing: 'border-l-4 border-l-fluo-lime-500',
  done: 'border-l-4 border-l-fluo-lime-600',
  failed: 'border-l-4 border-l-fluo-coral-500',
}

export const statusLabels: Record<JobStatus, string> = {
  queued: 'Queued',
  processing: 'Processing',
  done: 'Done',
  failed: 'Failed',
}

export const formatDateTime = (isoDate: string): string => {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  return parsed.toLocaleString()
}
