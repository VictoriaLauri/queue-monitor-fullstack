import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import {
  InvalidJobNameError,
  JobNotFoundError,
  JobRetryNotAllowedError,
  JobService,
} from "./services/jobService";

export const createApp = (jobService: JobService) => {
  const app = express();
  // Allow frontend dev server to call this API.
  app.use(cors());
  app.use(express.json());

  // Lightweight readiness endpoint.
  app.get("/health", (_request: Request, response: Response) => {
    response.status(200).json({ ok: true });
  });

  app.post("/jobs", async (request: Request, response: Response) => {
    try {
      const body = request.body as { name?: string };
      const job = await jobService.createJob(body.name ?? "");
      response.status(201).json(job);
    } catch (error) {
      if (error instanceof InvalidJobNameError) {
        response.status(400).json({ message: error.message });
        return;
      }

      response.status(500).json({ message: "Unexpected server error." });
    }
  });

  app.get("/jobs", async (_request: Request, response: Response) => {
    try {
      const jobs = await jobService.getJobs();
      response.status(200).json(jobs);
    } catch {
      response.status(500).json({ message: "Unexpected server error." });
    }
  });

  app.delete("/jobs", async (_request: Request, response: Response) => {
    try {
      await jobService.clearJobs();
      response.status(200).json({ message: "All jobs cleared." });
    } catch {
      response.status(500).json({ message: "Unexpected server error." });
    }
  });

  app.post("/jobs/:id/retry", async (request: Request, response: Response) => {
    try {
      const rawId = request.params.id;
      const jobId = Array.isArray(rawId) ? rawId[0]?.trim() : rawId?.trim();
      if (!jobId) {
        response.status(404).json({ message: "Job not found." });
        return;
      }

      const retriedJob = await jobService.retryJob(jobId);
      response.status(201).json(retriedJob);
    } catch (error) {
      if (error instanceof JobNotFoundError) {
        response.status(404).json({ message: error.message });
        return;
      }

      if (error instanceof JobRetryNotAllowedError) {
        response.status(409).json({ message: error.message });
        return;
      }

      response.status(500).json({ message: "Unexpected server error." });
    }
  });

  app.get("/jobs/:id", async (request: Request, response: Response) => {
    try {
      const rawId = request.params.id;
      const jobId = Array.isArray(rawId) ? rawId[0]?.trim() : rawId?.trim();
      if (!jobId) {
        response.status(404).json({ message: "Job not found." });
        return;
      }

      const job = await jobService.getJobById(jobId);
      if (!job) {
        response.status(404).json({ message: "Job not found." });
        return;
      }

      response.status(200).json(job);
    } catch {
      response.status(500).json({ message: "Unexpected server error." });
    }
  });

  // Keep unknown routes and malformed JSON responses consistent.
  app.use((_request: Request, response: Response) => {
    response.status(404).json({ message: "Route not found." });
  });

  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof SyntaxError) {
      response.status(400).json({ message: "Invalid JSON body." });
      return;
    }

    response.status(500).json({ message: "Unexpected server error." });
  });

  return app;
};

