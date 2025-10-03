import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Validate config early to avoid runtime surprises.
if (!process.env.OPENAI_API_KEY) {
  console.warn("OPENAI_API_KEY is missing. GPT parser features will not work.");
}
