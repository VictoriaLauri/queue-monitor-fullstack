import type { Job } from "../types/job";

/**
 * Storage contract for jobs.
 *
 * Keeping persistence behind an interface lets us swap implementations
 * (JSON file, in-memory, database) without changing service or route logic.
 */
export interface JobRepository {
  /** Prepare storage on startup (e.g. create/load backing file). */
  initialize(): Promise<void>;
  /** Persist a newly created job. */
  create(job: Job): Promise<void>;
  /** Return all jobs for dashboard listing. */
  getAll(): Promise<Job[]>;
  /** Return one job by id, or undefined when missing. */
  getById(id: string): Promise<Job | undefined>;
  /** Apply a partial update for state transitions and timestamps. */
  update(id: string, patch: Partial<Job>): Promise<Job | undefined>;
  /** Test helper: reset repository state between test cases. */
  clear(): Promise<void>;
}

