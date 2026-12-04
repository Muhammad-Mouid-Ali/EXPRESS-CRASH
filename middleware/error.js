const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;

  // Log unexpected errors so they show up in the terminal
  if (status === 500) console.error(err);

  res.status(status).json({
    msg: status === 500 ? "Something went wrong on the server" : err.message,
  });
};

export default errorHandler;
