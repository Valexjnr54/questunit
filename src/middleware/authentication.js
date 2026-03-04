import db from "@/database";
import { tokenHelper } from "@/helpers";
import jwt from "jsonwebtoken";

export default async function authenticate(req, res, next) {
  const authorization = req.headers.authorization || null;
  const refreshToken = req.headers.refreshtoken || "";

  req.user = null;

  if (!authorization) {
    return next();
  }

  if (!authorization.startsWith("Bearer ")) {
    return next();
  }

  const token = authorization.substring(7);

  try {
    const tokenData = await tokenHelper.verifyToken(token);
    console.log(tokenData, "tokenData");

    // Find user by ID
    const user = await db.User.findByPk(tokenData.id);

    if (!user) {
      return next();
    }

    // Set user on request object
    req.user = user;
    req.user.isAdmin = tokenData.role === "admin"; // Check if user is admin based on role

    // Optional: Check token expiration and refresh if needed
    const now = new Date();
    const exp = new Date(tokenData.exp * 1000);
    const difference = exp.getTime() - now.getTime();
    const minutes = Math.round(difference / 60000);

    // For now, we'll skip the refresh token logic since we don't have those methods
    // We can implement this later if needed

    return next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      console.log("Token expired:", error);
      req.user = null;
    } else if (error instanceof jwt.JsonWebTokenError) {
      console.log("Invalid token:", error);
      req.user = null;
    } else {
      console.error("Unexpected error during authentication:", error);
      req.user = null;
    }
    return next();
  }
}
