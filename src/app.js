import 'dotenv/config';
import express from 'express';
import createError from 'http-errors';
import compression from 'compression';
import cors from 'cors';
import path from 'path';

import {
  bodyParser,
  sentry,
  sentryErrorHandler,
  authenticationMiddleware,
} from "./middleware";
import router from "./routes";
import { successMessage, errorMessage } from "./helpers/utilityFunctions";

const app = express();

// Initialize Middleware
app.use(compression());
app.use(cors({ origin: "*" }));
app.use(...bodyParser);
app.use(authenticationMiddleware);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Initialize Sentry
sentry(app);

// Use main router
app.use("/api/v1", router);

app.get("/", (req, res) => {
  res.status(200).json(successMessage(null, "Welcome to QuestUnite API"));
});

// catch 404 and forward to error handler
app.use((req, res, next) => {
  next(createError(404, "Route not found"));
});

// Sentry error logging
sentryErrorHandler(app);

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "An unexpected error occurred.";
  res.status(statusCode).json(errorMessage(null, message, statusCode));
});

export default app;
