import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
} from "express";
import { PCOS_TYPES } from "./data/pcos-types.ts";
import { QUIZ } from "./data/quiz.ts";
import type { ApiError, PcosType, Quiz } from "./types.ts";

function sendError(res: Response, status: number, message: string) {
  const body: ApiError = { error: { status, message } };
  res.status(status).json(body);
}

export function createApp({
  types = PCOS_TYPES,
  quiz = QUIZ,
}: { types?: readonly PcosType[]; quiz?: Quiz } = {}) {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/types", (_req, res: Response<readonly PcosType[]>) => {
    res.json(types);
  });

  app.get(
    "/api/types/:slug",
    (req: Request<{ slug: string }>, res: Response<PcosType | ApiError>) => {
      const type = types.find((t) => t.id === req.params.slug);
      if (!type) {
        sendError(res, 404, `No PCOS type with slug "${req.params.slug}"`);
        return;
      }
      res.json(type);
    },
  );

  app.get("/api/quiz", (_req, res: Response<Quiz>) => {
    res.json(quiz);
  });

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use((req, res) => {
    sendError(res, 404, `Route not found: ${req.method} ${req.path}`);
  });

  const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    sendError(res, 500, "Internal server error");
  };
  app.use(handleError);

  return app;
}

// Vercel runs this file as a serverless function and expects the app as the
// default export. Locally, src/server.ts starts its own app with listen();
// tests call createApp() to get a fresh one.
export default createApp();
