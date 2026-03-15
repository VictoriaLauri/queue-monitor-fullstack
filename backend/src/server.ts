import path from "node:path";
import { createApp } from "./app";
import { FileJobRepository } from "./repositories/fileJobRepository";
import { JobProcessor } from "./services/jobProcessor";
import { JobService } from "./services/jobService";

// Composition root: wire concrete infrastructure into the app.
const start = async (): Promise<void> => {
  // Persist jobs in backend/data/jobs.json across restarts.
  const repository = new FileJobRepository(path.resolve(process.cwd(), "data/jobs.json"));
  await repository.initialize();

  // Keep business logic framework-agnostic via dependency injection.
  const processor = new JobProcessor(repository);
  const service = new JobService(repository, processor);
  const app = createApp(service);

  const port = Number(process.env.PORT ?? "3001");
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on http://localhost:${port}`);
  });
};

// Intentionally fire-and-forget startup at module load.
void start();

