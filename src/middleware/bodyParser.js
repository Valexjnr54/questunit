import express from "express";

const jsonErrorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      status: false,
      message: "Invalid JSON payload" || err.message,
      data: null,
    });
  }
  next();
};

export default [
  express.json({ limit: "5mb" }),
  express.urlencoded({ extended: true, limit: "5mb" }),
  jsonErrorHandler,
];
