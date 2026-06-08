import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-signing-key-change-in-production";

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

/**
 * Middleware to authenticate requests using JWT tokens stored in HTTP-only cookies.
 * Attaches the authenticated user's ID to the request object.
 */
export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // Read token from cookies
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: "Authentication required. Please log in." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Session expired or invalid token. Please log in again." });
  }
}
