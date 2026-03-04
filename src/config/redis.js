const Redis = require("ioredis");

const redisClient = new Redis(process.env.REDIS_URI);

redisClient.on("error", (err) => {
  console.error("Redis connection error:", err);
});

redisClient.on("connect", () => {
  console.log("Connected to Redis");
});

module.exports = redisClient;
