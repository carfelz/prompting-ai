import { Router } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";
import { decrypt } from "../utils/encryption";

const promptsRouter = Router();

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const MODEL_ID = "claude-sonnet-4-6";
const MAX_TOKENS = 1500;

// Helper to extract XML tag content
function extractTag(text: string, tag: string): string {
  const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = text.match(regex);
  return match ? match[1].trim() : "";
}

/**
 * @openapi
 * /api/prompts/generate:
 *   post:
 *     summary: Generate an optimized RTCE prompt and save it to the database
 *     tags: [Prompts]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role, task, context, expectation]
 *             properties:
 *               role:
 *                 type: string
 *               task:
 *                 type: string
 *               context:
 *                 type: string
 *               expectation:
 *                 type: string
 *     responses:
 *       200:
 *         description: Prompt generated and saved successfully
 *       400:
 *         description: Missing input or API key not set
 *       401:
 *         description: Unauthorized
 */
promptsRouter.post("/generate", authenticate, async (req: AuthenticatedRequest, res) => {
  const { role, task, context, expectation } = req.body;

  // Validate form data
  const hasFormContent =
    (role && role.trim().length > 0) ||
    (task && task.trim().length > 0) ||
    (context && context.trim().length > 0) ||
    (expectation && expectation.trim().length > 0);

  if (!hasFormContent) {
    return res.status(400).json({ error: "At least one RTCE field must have content." });
  }

  try {
    // 1. Fetch user's API key
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { apiKeyEncrypted: true },
    });

    if (!user || !user.apiKeyEncrypted) {
      return res.status(400).json({
        error: "Anthropic API Key is not configured. Please set it in Settings first.",
      });
    }

    // 2. Decrypt API Key
    const apiKey = decrypt(user.apiKeyEncrypted);

    // 3. Construct prompt instructing Claude to return XML with intent
    const userPrompt = [
      "Generate an optimized prompt using the RTCE Framework.",
      "Analyze the inputs below, refine them for clarity and power, and identify the user's high-level intent (e.g. 'Web App Development', 'Marketing Copywriting', 'Database Refactoring', etc.).",
      "",
      `Role: ${role || ""}`,
      `Task: ${task || ""}`,
      `Context: ${context || ""}`,
      `Expectation: ${expectation || ""}`,
      "",
      "IMPORTANT: You MUST wrap your response in XML tags exactly like this:",
      "<intent>Short, concise category (2-3 words max) of the prompt's intent</intent>",
      "<prompt>Your fully optimized, structured RTCE prompt output goes here</prompt>",
    ].join("\n");

    // 4. Call Anthropic API
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL_ID,
        max_tokens: MAX_TOKENS,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const errJson = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      const errMsg = errJson?.error?.message ?? `Anthropic API error (${response.status})`;
      return res.status(response.status).json({ error: errMsg });
    }

    const result = (await response.json()) as { content?: Array<{ type: string; text?: string }> };
    const rawText = result.content?.find((block) => block.type === "text")?.text;

    if (!rawText) {
      return res.status(500).json({ error: "Anthropic API returned an empty text content block." });
    }

    // 5. Parse response tags
    let intent = extractTag(rawText, "intent");
    let promptText = extractTag(rawText, "prompt");

    if (!promptText) {
      // Fallback: strip tags if prompt tag is missing
      promptText = rawText.replace(/<intent>[\s\S]*?<\/intent>/gi, "").replace(/<[^>]+>/g, "").trim();
    }
    if (!intent) {
      // Fallback intent based on Role or default
      intent = role ? `${role.trim().slice(0, 20)}` : "General";
    }

    // 6. Save prompt to database
    const savedPrompt = await prisma.prompt.create({
      data: {
        userId: req.userId!,
        role: role || "",
        task: task || "",
        context: context || "",
        expectation: expectation || "",
        generatedText: promptText,
        intent: intent.trim(),
      },
    });

    return res.status(200).json({
      prompt: promptText,
      intent: savedPrompt.intent,
      id: savedPrompt.id,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate prompt.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/prompts:
 *   get:
 *     summary: Retrieve history of user prompts with optional search and filter
 *     tags: [Prompts]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Keyword search on prompt fields
 *       - in: query
 *         name: intent
 *         schema:
 *           type: string
 *         description: Exact intent category filter
 *     responses:
 *       200:
 *         description: List of matching prompts
 *       401:
 *         description: Unauthorized
 */
promptsRouter.get("/", authenticate, async (req: AuthenticatedRequest, res) => {
  const { search, intent } = req.query;

  try {
    const whereClause: {
      userId?: string;
      intent?: string;
      OR?: Array<Record<string, { contains: string; mode: "insensitive" }>>;
    } = {
      userId: req.userId,
    };

    if (intent && typeof intent === "string" && intent !== "") {
      whereClause.intent = intent;
    }

    if (search && typeof search === "string" && search !== "") {
      whereClause.OR = [
        { role: { contains: search, mode: "insensitive" } },
        { task: { contains: search, mode: "insensitive" } },
        { context: { contains: search, mode: "insensitive" } },
        { expectation: { contains: search, mode: "insensitive" } },
        { generatedText: { contains: search, mode: "insensitive" } },
      ];
    }

    const prompts = await prisma.prompt.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ prompts });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch prompts.";
    return res.status(500).json({ error: message });
  }
});

/**
 * @openapi
 * /api/prompts/intents:
 *   get:
 *     summary: List all unique prompt intents created by user
 *     tags: [Prompts]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Array of unique intent strings
 *       401:
 *         description: Unauthorized
 */
promptsRouter.get("/intents", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const intents = await prisma.prompt.groupBy({
      by: ["intent"],
      where: { userId: req.userId },
      _count: {
        intent: true,
      },
      orderBy: {
        intent: "asc",
      },
    });

    return res.status(200).json({
      intents: intents.map((item) => item.intent),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch intents.";
    return res.status(500).json({ error: message });
  }
});

export default promptsRouter;
