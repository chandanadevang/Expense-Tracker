const logger = require('../utils/logger');
const ApiResponse = require('../utils/apiResponse');

function errorMiddleware(err, req, res, next) {
  logger.error(`${req.method} ${req.originalUrl} - ${err.message}`, err.stack);

  // Multer errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return ApiResponse.error(res, 'File size exceeds maximum limit', 400);
    }
    return ApiResponse.error(res, `Upload error: ${err.message}`, 400);
  }

  // Prisma errors
  if (err.code === 'P2002') {
    const target = err.meta?.target ? ` on field: ${err.meta.target}` : '';
    return ApiResponse.error(res, `A record with this identifier already exists${target}.`, 409);
  }

  if (err.code === 'P2025') {
    return ApiResponse.error(res, 'The requested record was not found.', 404);
  }

  if (err.code === 'P2003') {
    return ApiResponse.error(res, 'Foreign key constraint failed. Related record does not exist.', 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return ApiResponse.error(res, message, statusCode, process.env.NODE_ENV === 'development' ? err.stack : null);
}

module.exports = errorMiddleware;
