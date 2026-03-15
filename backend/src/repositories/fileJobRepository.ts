import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Job } from "../types/job";
import type { JobRepository } from "./jobRepository";

interface JobsFileShape {
  jobs: Job[];
}

const EMPTY_FILE: JobsFileShape = { jobs: [] };

/**
 * File-backed repository with an in-memory working set.
 *
 * Rationale:
 * - Fast reads/updates from Map during runtime.
 * - Persistence across restarts via data/jobs.json.
 * - Writes are serialized and atomic (tmp file + rename) to reduce corruption risk.
 */
export class FileJobRepository implements JobRepository {
  private readonly filePath: string;
  private readonly tempPath: string;
  private readonly jobs = new Map<string, Job>();
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(filePath = path.resolve(process.cwd(), "data/jobs.json")) {
    this.filePath = filePath;
    this.tempPath = `${filePath}.tmp`;
  }

  /** Loads existing jobs from disk; creates an empty file on first run. */
  async initialize(): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      const raw = await readFile(this.filePath, "utf-8");
      const parsed = raw.trim() ? (JSON.parse(raw) as JobsFileShape) : EMPTY_FILE;
      this.jobs.clear();

      for (const job of parsed.jobs ?? []) {
        this.jobs.set(job.id, { ...job });
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") {
        throw error;
      }

      await this.persist();
    }
  }

  /** Stores a newly created job and flushes to disk. */
  async create(job: Job): Promise<void> {
    this.jobs.set(job.id, { ...job });
    await this.persist();
  }

  /** Returns a defensive copy, newest-first for dashboard display. */
  async getAll(): Promise<Job[]> {
    return Array.from(this.jobs.values())
      .map((job) => ({ ...job }))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  /** Returns one job by id, copied to avoid external mutation. */
  async getById(id: string): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    return job ? { ...job } : undefined;
  }

  /** Applies partial updates used by state transitions/timestamps. */
  async update(id: string, patch: Partial<Job>): Promise<Job | undefined> {
    const existing = this.jobs.get(id);
    if (!existing) {
      return undefined;
    }

    const updated = { ...existing, ...patch };
    this.jobs.set(id, updated);
    await this.persist();
    return { ...updated };
  }

  /** Clears repository state (primarily used by tests). */
  async clear(): Promise<void> {
    this.jobs.clear();
    await this.persist();
  }

  /**
   * Persists current snapshot safely.
   *
   * - writeQueue ensures one write at a time.
   * - tmp + rename avoids partially-written target files.
   */
  private async persist(): Promise<void> {
    const payload = JSON.stringify({ jobs: Array.from(this.jobs.values()) }, null, 2);

    this.writeQueue = this.writeQueue
      .catch(() => undefined)
      .then(async () => {
        await writeFile(this.tempPath, payload, "utf-8");
        await rename(this.tempPath, this.filePath);
      });

    await this.writeQueue;
  }
}

