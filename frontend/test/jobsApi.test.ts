/// <reference types="vitest/globals" />
import { createJob, fetchJobs } from '../src/api/jobsApi'

describe('jobsApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('createJob sends a POST request and returns created job', async () => {
    const mockJob = {
      id: 'job-1',
      name: 'Generate report',
      status: 'queued',
      createdAt: '2026-03-15T12:00:00.000Z',
    }

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockJob),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await createJob('Generate report')

    expect(result).toEqual(mockJob)
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3001/jobs', {
      method: 'POST',
      body: JSON.stringify({ name: 'Generate report' }),
      headers: {
        'Content-Type': 'application/json',
      },
    })
  })

  it('fetchJobs surfaces API error messages', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({ message: 'Invalid request.' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchJobs()).rejects.toThrow('Invalid request.')
  })
})
