import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../utils/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";

const authRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-signing-key-change-in-production";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

// Helper to set HTTP-only cookie
const setAuthCookie = (res: Response, token: string) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });
};

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: dev@example.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *               name:
 *                 type: string
 *                 example: Carlos Feliz
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid input or email already exists
 */
authRouter.post("/register", async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        name: name || null,
      },
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
    setAuthCookie(res, token);

    return res.status(201).json({
      message: "User registered successfully.",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Log in with email and password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: dev@example.com
 *               password:
 *                 type: string
 *                 example: Password123!
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid credentials
 */
authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !user.passwordHash) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
    setAuthCookie(res, token);

    return res.status(200).json({
      message: "Login successful.",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/auth/google:
 *   post:
 *     summary: Authenticate with Google
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credential]
 *             properties:
 *               credential:
 *                 type: string
 *                 description: The Google OAuth ID Token
 *               isDemo:
 *                 type: boolean
 *                 description: Flag to bypass OAuth verification for development
 *               email:
 *                 type: string
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Google login successful
 *       400:
 *         description: Invalid Google token
 */
authRouter.post("/google", async (req, res) => {
  const { credential, isDemo, email: demoEmail, name: demoName } = req.body;

  try {
    let email: string;
    let name: string | null = null;
    let googleId: string;

    // Support local demo auth if google auth is not configured or in demo mode
    if (isDemo || !GOOGLE_CLIENT_ID || !googleClient) {
      email = (demoEmail || "demo-google-user@example.com").toLowerCase();
      name = demoName || "Demo Google User";
      googleId = `demo-google-id-${email}`;
    } else {
      if (!credential) {
        return res.status(400).json({ error: "Google credential token is required." });
      }

      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email) {
        return res.status(400).json({ error: "Invalid Google token payload." });
      }

      email = payload.email.toLowerCase();
      name = payload.name || null;
      googleId = payload.sub;
    }

    // Upsert the user using Google credentials
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { googleId },
          { email }
        ]
      }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          googleId,
          name,
        },
      });
    } else if (!user.googleId) {
      // Link Google Account to existing email registration
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId, name: user.name || name },
      });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
    setAuthCookie(res, token);

    return res.status(200).json({
      message: "Google authentication successful.",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Google auth failed.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Log out current user
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
authRouter.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  return res.status(200).json({ message: "Logged out successfully." });
});

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Get current authenticated user details
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Current user profile details
 *       401:
 *         description: Unauthorized
 */
authRouter.get("/me", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        googleId: true,
        apiKeyEncrypted: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isGoogleUser: !!user.googleId,
        hasApiKey: !!user.apiKeyEncrypted,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch user.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/auth/account:
 *   delete:
 *     summary: Delete user account and all data
 *     tags: [Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User account and all prompts deleted successfully
 *       401:
 *         description: Unauthorized
 */
authRouter.delete("/account", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    // Cascade delete on relational prompts table will clean up prompts
    await prisma.user.delete({
      where: { id: req.userId },
    });

    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({ message: "User account and all associated prompts deleted successfully." });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete account.";
    return res.status(500).json({ error: message });
  }
});

export default authRouter;
