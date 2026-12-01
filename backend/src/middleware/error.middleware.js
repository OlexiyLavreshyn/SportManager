function errorMiddleware(err, req, res, next) {
  console.error(err);

  // Known application errors with a statusCode
  if (err.statusCode) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }

  // Default to 500 — never expose SQL or stack to client
  return res.status(500).json({ success: false, message: 'Internal server error' });
}

function createError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

module.exports = { errorMiddleware, createError };
