import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

try {
  await connectDatabase();
} catch (error) {
  console.error("Could not connect to MongoDB:", error instanceof Error ? error.message : error);
  process.exit(1);
}

const server = createApp().listen(env.PORT, (error) => {
  if (error) {
    console.error("Failed to start:", error.message);
    process.exit(1);
  }
  console.log(`API listening on http://localhost:${env.PORT}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  });
}
