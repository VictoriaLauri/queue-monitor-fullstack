import type { Job } from '../types/job'

const API_BASE_URL = 'http://localhost:3001'

interface ApiErrorPayload {
  message?: string
}

const asMessage = (value: unknown): string | null => {
  if (typeof value === 'string' && value.trim()) {
    return value
  }

  return null
}

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const payload = (await response.json()) as ApiErrorPayload
    return asMessage(payload.message) ?? `Request failed with status ${response.status}.`
  } catch {
    return `Request failed with status ${response.status}.`
  }
}

const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response))
  }

  return (await response.json()) as T
}

export const fetchJobs = (): Promise<Job[]> => requestJson<Job[]>('/jobs')

export const fetchJobById = (jobId: string): Promise<Job> => requestJson<Job>(`/jobs/${jobId}`)

export const createJob = (name: string): Promise<Job> =>
  requestJson<Job>('/jobs', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })

export const retryJobById = (jobId: string): Promise<Job> =>
  requestJson<Job>(`/jobs/${jobId}/retry`, {
    method: 'POST',
  })

export const clearAllJobs = (): Promise<{ message: string }> =>
  requestJson<{ message: string }>('/jobs', {
    method: 'DELETE',
  })
