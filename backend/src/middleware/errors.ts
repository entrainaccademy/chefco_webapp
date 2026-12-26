import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

/** Throw this from a route to send a specific status and message to the client. */
export class HttpError extends Error {
  readonly expose = true;

  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Cannot ${req.method} ${req.path}`));
};

// Express identifies error handlers by their four parameters.
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        message: "Invalid request",
        issues: err.issues.map(({ path, message }) => ({ path: path.join("."), message })),
      },
    });
    return;
  }

  // HttpError and Express's own errors (such as malformed JSON) set `expose`
  // when their message is safe to show to the client.
  if (err instanceof Error && "expose" in err && err.expose === true && "status" in err) {
    res.status(Number(err.status)).json({ error: { message: err.message } });
    return;
  }

  console.error(err);
  res.status(500).json({ error: { message: "Internal server error" } });
};
