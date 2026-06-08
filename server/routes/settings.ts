import { Router } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";
import { encrypt } from "../utils/encryption";

const settingsRouter = Router();

/**
 * @openapi
 * /api/settings/apikey:
 *   post:
 *     summary: Save user's Anthropic API key
 *     tags: [Settings]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [apiKey]
 *             properties:
 *               apiKey:
 *                 type: string
 *                 example: sk-ant-sid123...
 *     responses:
 *       200:
 *         description: API Key saved successfully
 *       401:
 *         description: Unauthorized
 */
settingsRouter.post("/apikey", authenticate, async (req: AuthenticatedRequest, res) => {
  const { apiKey } = req.body;

  if (!apiKey || !apiKey.trim()) {
    return res.status(400).json({ error: "API Key cannot be empty." });
  }

  const trimmedKey = apiKey.trim();

  if (!trimmedKey.startsWith("sk-ant-")) {
    return res.status(400).json({
      error: 'Invalid API key format. Anthropic keys must start with "sk-ant-".',
    });
  }

  try {
    const encryptedKey = encrypt(trimmedKey);

    await prisma.user.update({
      where: { id: req.userId },
      data: { apiKeyEncrypted: encryptedKey },
    });

    return res.status(200).json({ message: "API key saved successfully." });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save API key.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/settings/apikey:
 *   delete:
 *     summary: Clear user's stored Anthropic API key
 *     tags: [Settings]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: API Key deleted successfully
 *       401:
 *         description: Unauthorized
 */
settingsRouter.delete("/apikey", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    await prisma.user.update({
      where: { id: req.userId },
      data: { apiKeyEncrypted: null },
    });

    return res.status(200).json({ message: "API key cleared successfully." });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to clear API key.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/settings/users:
 *   get:
 *     summary: Retrieve details of the current logged-in user
 *     tags: [Settings]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Current user profile listing
 *       401:
 *         description: Unauthorized
 */
settingsRouter.get("/users", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        googleId: true,
        createdAt: true,
        updatedAt: true,
        apiKeyEncrypted: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User profile not found." });
    }

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isGoogleUser: !!user.googleId,
        hasApiKey: !!user.apiKeyEncrypted,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to retrieve user profile.";
    return res.status(500).json({ error: message });
  }
});

export default settingsRouter;
