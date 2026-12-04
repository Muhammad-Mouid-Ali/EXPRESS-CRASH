const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  // Mongoose schema validation failed (e.g. title too long) -> client error
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  // Log unexpected errors so they show up in the terminal
  if (status === 500) console.error(err);

  res.status(status).json({
    msg: status === 500 ? "Something went wrong on the server" : message,
  });
};

export default errorHandler;
