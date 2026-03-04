const redis = require("@/config/redis");
const CustomError = require("@/helpers/CustomError");
const { errorMessage } = require("@/helpers/utilityFunctions");

/**
 * Middleware to implement rate limiting
 * @param {Object} options - Configuration options
 * @param {number} options.maxRequests - Maximum number of requests allowed in the time window
 * @param {number} options.windowSizeInSeconds - Time window in seconds
 * @param {Function} options.keyGenerator - Function to generate the rate limit key (defaults to user ID or IP)
 * @param {boolean} options.includeHeaders - Whether to include rate limit headers in response
 * @returns {Function} Express middleware
 */
const rateLimitMiddleware = (options = {}) => {
  const {
    maxRequests = 100,
    windowSizeInSeconds = 60,
    keyGenerator = (req) =>
      req.user?.id || req.ip || req.headers["x-forwarded-for"] || "anonymous",
    includeHeaders = true,
  } = options;

  return async (req, res, next) => {
    try {
      // Generate key for this client
      const clientKey = keyGenerator(req);
      const rateLimitKey = `ratelimit:${clientKey}`;

      // Use Redis MULTI to make these operations atomic
      const multi = redis.multi();

      // Increment the counter (creates it if it doesn't exist)
      multi.incr(rateLimitKey);

      // Set expiry if this is a new key
      multi.expire(rateLimitKey, windowSizeInSeconds);

      // Execute both commands atomically
      const results = await multi.exec();

      // Get the current count from the INCR result
      const currentCount = results[0][1]; // [0] is first command, [1] is the result

      console.log(
        `Rate limit for ${clientKey}: ${currentCount}/${maxRequests}`
      );

      // Check if limit exceeded
      if (currentCount > maxRequests) {
        // Get TTL for reset time
        const ttl = await redis.ttl(rateLimitKey);

        if (includeHeaders) {
          res.set({
            "X-RateLimit-Limit": maxRequests,
            "X-RateLimit-Remaining": 0,
            "X-RateLimit-Reset": Math.ceil(Date.now() / 1000) + ttl,
            "Retry-After": ttl,
          });
        }

        return res
          .status(429)
          .json(
            errorMessage(null, "Rate limit exceeded. Please try again later.")
          );
      }

      // Add rate limit headers
      if (includeHeaders) {
        const ttl = await redis.ttl(rateLimitKey);
        res.set({
          "X-RateLimit-Limit": maxRequests,
          "X-RateLimit-Remaining": Math.max(0, maxRequests - currentCount),
          "X-RateLimit-Reset": Math.ceil(Date.now() / 1000) + ttl,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limit middleware error:", error);
      next(error);
    }
  };
};
module.exports = { rateLimitMiddleware };
