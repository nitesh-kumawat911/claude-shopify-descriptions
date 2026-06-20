// src/generate.js
// Wraps the Claude API call for a single product.

import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt.js";

// Haiku 4.5 is fast and low-cost ($1 / $5 per MTok) — ideal for high-volume
// catalogue work. Swap to "claude-sonnet-4-6" for richer, longer copy.
const MODEL = process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Generate a single product description.
 * @param {object} product
 * @param {object} options - { tone, keywords }
 * @returns {Promise<object>} parsed { title, body_html, meta_description, tags }
 */
export async function generateDescription(product, options = {}) {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      { role: "user", content: buildUserPrompt(product, options) },
    ],
  });

  // The Messages API returns an array of content blocks; collect the text.
  const text = message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();

  return safeParseJson(text);
}

/**
 * Models occasionally wrap JSON in ```json fences or add stray text.
 * Strip fences and parse defensively.
 */
function safeParseJson(text) {
  let cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();

  // If there is surrounding prose, grab the outermost JSON object.
  const first = cleaned.indexOf("{");
  const last = cleaned.lastIndexOf("}");
  if (first !== -1 && last !== -1) {
    cleaned = cleaned.slice(first, last + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Could not parse model response as JSON:\n${text}`);
  }
}

export { MODEL };
