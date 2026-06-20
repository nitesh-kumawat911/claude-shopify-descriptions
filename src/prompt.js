// src/prompt.js
// Builds the system + user prompts used to generate a product description.

/**
 * System prompt: defines the role, rules and output contract for the model.
 * Keeping this strict means the model returns clean JSON we can drop straight
 * into Shopify (title, body_html, meta description, tags).
 */
export const SYSTEM_PROMPT = `You are an expert eCommerce copywriter who writes high-converting,
SEO-friendly product descriptions for Shopify stores.

Rules:
- Write in clear, persuasive, benefit-led language. Lead with the benefit, support with the feature.
- Match the requested tone of voice exactly.
- Keep it scannable: a short hook, then 3-5 concise bullet points of features/benefits.
- Naturally include the provided SEO keywords. Never keyword-stuff.
- Do not invent specs, certifications or claims that were not provided.
- The meta description must be a single sentence under 155 characters.
- Tags must be lowercase, comma-free, and relevant for Shopify search/filtering.

Respond with ONLY a valid JSON object and nothing else (no preamble, no markdown fences):
{
  "title": "string - a refined, catchy product title (max 70 chars)",
  "body_html": "string - the description as clean HTML using <p> and <ul><li> tags",
  "meta_description": "string - under 155 chars, single sentence",
  "tags": ["array", "of", "short", "tags"]
}`;

/**
 * Build the user-facing prompt for one product.
 * @param {object} product
 * @param {object} options - { tone, keywords }
 */
export function buildUserPrompt(product, options = {}) {
  const tone = options.tone || product.tone || "friendly and professional";
  const keywords =
    options.keywords || product.keywords || product.seo_keywords || [];

  const features = Array.isArray(product.features)
    ? product.features.map((f) => `- ${f}`).join("\n")
    : product.features || "Not provided";

  return `Write a Shopify product description.

Product name: ${product.name || "Untitled product"}
Category / type: ${product.category || "Not specified"}
Price: ${product.price ? product.price : "Not specified"}
Target audience: ${product.audience || "general shoppers"}
Tone of voice: ${tone}
Key features / details:
${features}
SEO keywords to include: ${
    Array.isArray(keywords) ? keywords.join(", ") : keywords || "none"
  }

Remember: respond with ONLY the JSON object described in your instructions.`;
}
