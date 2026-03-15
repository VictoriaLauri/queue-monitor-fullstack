import { randomUUID } from "node:crypto";
import type { JobRepository } from "../repositories/jobRepository";
import type { Job } from "../types/job";
import type { JobProcessor } from "./jobProcessor";

export class InvalidJobNameError extends Error {
  constructor() {
    super("Job name is required.");
    this.name = "InvalidJobNameError";
  }
}

export class JobNotFoundError extends Error {
  constructor() {
    super("Job not found.");
    this.name = "JobNotFoundError";
  }
}

export class JobRetryNotAllowedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JobRetryNotAllowedError";
  }
}

/**
 * Coordinates job lifecycle actions between API handlers and infrastructure.
 *
 * This service owns validation and creation rules, while repository/processor
 * handle persistence and asynchronous execution details.
 */
export class JobService {
  private readonly repository: JobRepository;
  private readonly processor: JobProcessor;

  constructor(repository: JobRepository, processor: JobProcessor) {
    this.repository = repository;
    this.processor = processor;
  }

  async createJob(name: string): Promise<Job> {
    const normalizedName = name.trim();
    if (!normalizedName) {
      throw new InvalidJobNameError();
    }

    const job = await this.createQueuedJob(normalizedName);
    return job;
  }

  async retryJob(id: string): Promise<Job> {
    const existing = await this.repository.getById(id);
    if (!existing) {
      throw new JobNotFoundError();
    }

    if (existing.status !== "failed") {
      throw new JobRetryNotAllowedError("Only failed jobs can be retried.");
    }

    if (existing.retryUsed) {
      throw new JobRetryNotAllowedError("Retry already used for this job.");
    }

    const retriedJob = await this.createQueuedJob(existing.name);
    await this.repository.update(existing.id, {
      retryUsed: true,
      retriedByJobId: retriedJob.id,
    });

    return retriedJob;
  }

  getJobs(): Promise<Job[]> {
    return this.repository.getAll();
  }

  getJobById(id: string): Promise<Job | undefined> {
    return this.repository.getById(id);
  }

  clearJobs(): Promise<void> {
    return this.repository.clear();
  }

  private async createQueuedJob(name: string): Promise<Job> {
    const job: Job = {
      id: randomUUID(),
      name,
      status: "queued",
      createdAt: new Date().toISOString(),
    };

    await this.repository.create(job);
    // Kick off background work without delaying API response.
    setImmediate(() => {
      void this.processor.process(job.id);
    });

    return job;
  }
}

