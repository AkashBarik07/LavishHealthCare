// config.js
import dotenv from "dotenv";
dotenv.config();

export const {
  PORT,
  CORS_ORIGIN,
  MONGODB_URI,
  JWT_SECRET,
  ACCESS_TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
  STRIPE_SECRET_KEY,
} = process.env;
