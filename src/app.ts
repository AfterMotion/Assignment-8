import cors from "cors";
import express, { Application, Request, Response } from "express";
import httpStatus from "http-status";
import { globalErrorHandler } from "./middlewares/globalErrorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import { ApiRoutes } from "./routes";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req: Request, res: Response) => {
  res.status(httpStatus.OK).json({
    success: true,
    statusCode: httpStatus.OK,
    message: "Lost and Found System API is running.",
  });
});

app.use("/api", ApiRoutes);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
