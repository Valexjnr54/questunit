// Example of how your JWT configuration might look
module.exports = {
  secret:
    process.env.JWT_SECRET_KEY ||
    process.env.JWT_SECRET ||
    "questunit-secret-key",
  expiresIn: "1h",
};
