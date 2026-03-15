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

    // New jobs always start queued per brief requirements.
    const job: Job = {
      id: randomUUID(),
      name: normalizedName,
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

  getJobs(): Promise<Job[]> {
    return this.repository.getAll();
  }

  getJobById(id: string): Promise<Job | undefined> {
    return this.repository.getById(id);
  }
}

