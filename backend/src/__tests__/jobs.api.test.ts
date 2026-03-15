import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { createApp } from "../app";
import { FileJobRepository } from "../repositories/fileJobRepository";
import { JobProcessor } from "../services/jobProcessor";
import { JobService } from "../services/jobService";

describe("Jobs API", () => {
  let repository: FileJobRepository;
  let app: ReturnType<typeof createApp>;
  let dataPath = "";

  beforeEach(async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), "jobs-api-test-"));
    dataPath = path.join(tempDir, "jobs.json");

    repository = new FileJobRepository(dataPath);
    await repository.initialize();

    const processor = new JobProcessor(repository, {
      minDelayMs: 10_000,
      maxDelayMs: 10_000,
    });
    const service = new JobService(repository, processor);
    app = createApp(service);
  });

  afterEach(async () => {
    await repository.clear();
  });

  it("POST /jobs returns a new queued job", async () => {
    const response = await request(app).post("/jobs").send({ name: "Generate report" });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: "Generate report",
      status: "queued",
    });
    expect(typeof response.body.id).toBe("string");
    expect(typeof response.body.createdAt).toBe("string");
  });

  it("GET /jobs returns array containing created job", async () => {
    const created = await request(app).post("/jobs").send({ name: "Resize image" });
    const response = await request(app).get("/jobs");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    const match = response.body.find((job: { id: string }) => job.id === created.body.id);
    expect(match).toBeDefined();
    expect(match).toMatchObject({
      id: created.body.id,
      name: "Resize image",
    });
  });

  it("persists jobs to disk JSON file", async () => {
    await request(app).post("/jobs").send({ name: "Persist me" });
    const fileContents = await readFile(dataPath, "utf-8");
    const parsed = JSON.parse(fileContents) as { jobs: Array<{ name: string }> };

    expect(parsed.jobs.length).toBe(1);
    expect(parsed.jobs[0]?.name).toBe("Persist me");
  });

  it("DELETE /jobs clears all jobs", async () => {
    await request(app).post("/jobs").send({ name: "Clear me 1" });
    await request(app).post("/jobs").send({ name: "Clear me 2" });

    const clearResponse = await request(app).delete("/jobs");
    expect(clearResponse.status).toBe(200);
    expect(clearResponse.body).toMatchObject({ message: "All jobs cleared." });

    const listResponse = await request(app).get("/jobs");
    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toEqual([]);
  });

  it("POST /jobs/:id/retry creates a new queued job and marks original as retried", async () => {
    const created = await request(app).post("/jobs").send({ name: "Retry me" });
    await repository.update(created.body.id, {
      status: "failed",
      finishedAt: new Date().toISOString(),
      error: "Simulated processing error.",
    });

    const retryResponse = await request(app).post(`/jobs/${created.body.id}/retry`);
    expect(retryResponse.status).toBe(201);
    expect(retryResponse.body).toMatchObject({
      name: "Retry me",
      status: "queued",
    });
    expect(retryResponse.body.id).not.toBe(created.body.id);

    const original = await repository.getById(created.body.id);
    expect(original?.retryUsed).toBe(true);
    expect(original?.retriedByJobId).toBe(retryResponse.body.id);
  });

  it("POST /jobs/:id/retry rejects retry when already used", async () => {
    const created = await request(app).post("/jobs").send({ name: "Retry once" });
    await repository.update(created.body.id, {
      status: "failed",
      finishedAt: new Date().toISOString(),
      error: "Simulated processing error.",
      retryUsed: true,
    });

    const retryResponse = await request(app).post(`/jobs/${created.body.id}/retry`);
    expect(retryResponse.status).toBe(409);
    expect(retryResponse.body).toMatchObject({
      message: "Retry already used for this job.",
    });
  });
});

