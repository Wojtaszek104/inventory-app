import createError from "http-errors";
import express, { ErrorRequestHandler } from "express";
import path from "path";
import cookieParser from "cookie-parser";
import logger from "morgan";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import catalogRouter from "./routes/catalog";
import authRouter from "./routes/auth";
import cors from "cors";
import swaggerDocs from "./swagger";
import { createPool, DatabasePool } from "slonik";
import { createResultParserInterceptor } from "./utils/slonik-interceptor";
import session from "express-session";

// Setup env file
dotenv.config();

const app = express();

// Express generator code
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Cors
app.use(
  cors({
    origin: "http://localhost:*",
  })
);

app.use(
  session({
    secret: "your-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

// Connect to database
async function main() {
  const pool = await createPool(
    "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
    {
      interceptors: [createResultParserInterceptor()],
    }
  );
  console.log("Connected to database");
  db = pool;
}
main().catch((err) => console.log(err));

export const supabase = createClient(
  "http://127.0.0.1:54321",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU"
);

export let db: DatabasePool;

// Slow down middleware in dev
if (process.env.NODE_ENV === "development") {
  app.use((req, res, next) => {
    if (
      process.env.SLOW_DOWN !== undefined &&
      process.env.SLOW_DOWN !== "0" &&
      req.method === "GET"
    ) {
      setTimeout(next, parseInt(process.env.SLOW_DOWN, 10));
    } else {
      next();
    }
  });
}

app.use(async (req, res, next) => {
  if (!req.headers.authorization) {
    res.locals.user = null;
    next();
  } else {
    const user = await supabase.auth.getUser(
      req.headers.authorization?.split(" ")[1]
    );
    res.locals.user = user.data.user;
    next();
  }
});

app.use("/", catalogRouter);
app.use("/auth", authRouter);

swaggerDocs(app, 3000);

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});

// Express generator: Catch 404 and forward to error handler
app.use((req, res, next) => {
  next(createError(404));
});

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  // Set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};
  console.log("err", err);
  res.status(err.status || 500);
  res.json(err);
};

// Express generator: Error handler
app.use(errorHandler);

export default app;
