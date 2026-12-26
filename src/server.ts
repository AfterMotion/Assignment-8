import { Server } from "http";
import app from "./app";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";

let server: Server | undefined;

const startServer = async (): Promise<void> => {
  try {
    await prisma.$connect();
    server = app.listen(env.port, () => {
      console.log(`Lost and Found System server listening on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received. Shutting down server.`);
  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
};

if (process.env.VERCEL !== "1") {
  void startServer();

  process.on("SIGINT", () => {
    void shutdown("SIGINT");
  });
  process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:", reason);
    void shutdown("unhandledRejection");
  });
}

export default app;
