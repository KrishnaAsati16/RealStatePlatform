import rateLimit from "express-rate-limit";

const baseOptions = {
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: { message: "Too many attempts. Please try again after 15 minutes." }
};

export const authLimiter = rateLimit({
  ...baseOptions,
  skipSuccessfulRequests: true
});

export const signupLimiter = rateLimit(baseOptions);
