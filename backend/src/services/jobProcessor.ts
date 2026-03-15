import type { JobRepository } from "../repositories/jobRepository";
import type { JobStatus } from "../types/job";

interface JobProcessorOptions {
  minDelayMs?: number;
  maxDelayMs?: number;
  failureRate?: number;
  sleep?: (ms: number) => Promise<void>;
  rng?: () => number;
}

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates asynchronous background processing for submitted jobs.
 *
 * The processor is storage-agnostic (depends on JobRepository),
 * and exposes injectable randomness/timing to keep tests deterministic.
 */
export class JobProcessor {
  private readonly repository: JobRepository;
  private readonly minDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly failureRate: number;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly rng: () => number;

  constructor(repository: JobRepository, options: JobProcessorOptions = {}) {
    this.repository = repository;
    this.minDelayMs = options.minDelayMs ?? 3000;
    this.maxDelayMs = options.maxDelayMs ?? 7000;
    this.failureRate = options.failureRate ?? 0.2;
    this.sleep = options.sleep ?? wait;
    this.rng = options.rng ?? Math.random;
  }

  /**
   * Moves a job through processing -> done/failed.
   * Any unexpected runtime error is converted into terminal failed state.
   */
  async process(jobId: string): Promise<void> {
    const job = await this.repository.getById(jobId);
    if (!job) {
      return;
    }

    try {
      await this.repository.update(jobId, {
        status: "processing",
        startedAt: new Date().toISOString(),
      });

      // Simulate variable work duration from the brief (3-7s by default).
      await this.sleep(this.randomDelay());

      // Apply probabilistic failure (20% by default).
      const status: JobStatus = this.rng() < this.failureRate ? "failed" : "done";
      const completedAt = new Date().toISOString();
      if (status === "failed") {
        await this.repository.update(jobId, {
          status,
          finishedAt: completedAt,
          error: "Simulated processing error.",
        });
      } else {
        await this.repository.update(jobId, {
          status,
          finishedAt: completedAt,
        });
      }
    } catch (error) {
      await this.repository.update(jobId, {
        status: "failed",
        finishedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown processing error.",
      });
    }
  }

  /** Inclusive integer between minDelayMs and maxDelayMs. */
  private randomDelay(): number {
    return (
      this.minDelayMs + Math.floor(this.rng() * (this.maxDelayMs - this.minDelayMs + 1))
    );
  }
}

