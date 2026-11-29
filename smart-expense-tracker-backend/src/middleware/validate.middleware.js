const ApiResponse = require('../utils/apiResponse');

/**
 * Higher-order middleware function to validate required fields in request body
 * @param {Array<string>} requiredFields 
 */
function validateRequired(requiredFields = []) {
  return (req, res, next) => {
    const missing = [];
    for (const field of requiredFields) {
      if (req.body[field] === undefined || req.body[field] === null || req.body[field] === '') {
        missing.push(field);
      }
    }

    if (missing.length > 0) {
      return ApiResponse.error(res, `Missing required fields: ${missing.join(', ')}`, 400);
    }

    next();
  };
}

module.exports = {
  validateRequired
};
