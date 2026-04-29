/**
 * Groq Code from Scratch — Chapter 1: The Context Engineering Manifesto
 *
 * Our first API call using Groq (LLaMA / Mixtral).
 * Same structure as Anthropic version.
 *
 * Usage:
 *   npx tsx src/index.ts
 *
 * Prerequisites:
 *   - GROQ_API_KEY set in environment or .env file
 *   - npm install completed
 */

import "dotenv/config";
import Groq from "groq-sdk";
import { config } from "./config.js";

// Initialize Groq client
const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function main(): Promise<void> {
  console.log("=".repeat(60));
  console.log("  Groq Code from Scratch — Chapter 1");
  console.log("  The Context Engineering Manifesto");
  console.log(`  Model: ${config.model} (Free Tier)`);
  console.log("=".repeat(60));
  console.log();

  // Check if API key is set
  if (!process.env.GROQ_API_KEY) {
    console.error("GROQ_API_KEY not found in environment variables");
    console.error("\nGet your free API key from: https://console.groq.com");
    console.error("Then set it in .env file or environment:\n");
    console.error("  echo 'GROQ_API_KEY=your_key_here' > .env\n");
    process.exit(1);
  }

  console.log("Making our first API call to Groq (free tier)...\n");

  const completion = await client.chat.completions.create({
    model: config.model,
    max_tokens: config.maxTokens,
    temperature: config.temperature,
    top_p: config.topP,

    messages: [
      {
        role: "system",
        content: "You are a helpful coding assistant specializing in context engineering.",
      },
      {
        role: "user",
        content: "What is context engineering? Answer in 2-3 sentences.",
      },
    ],
  });

  // Response processing
  const responseText = completion.choices[0]?.message?.content;

  if (responseText) {
    console.log("Response:");
    console.log("-".repeat(60));
    console.log(responseText);
    console.log("-".repeat(60));
  }

  // Token usage (still useful to track even though it's free)
  console.log();
  console.log("Token Usage (Free!):");

  const usage = completion.usage;

  if (usage) {
    console.log(`  Input tokens:  ${usage.prompt_tokens}`);
    console.log(`  Output tokens: ${usage.completion_tokens}`);
    console.log(
      `  Total tokens:  ${usage.prompt_tokens + usage.completion_tokens}`
    );
    console.log(`  Cost:          $0.00 (Groq free tier)`);
  }

  console.log();
  console.log("Response Metadata:");
  console.log(`  Model: ${completion.model}`);
  console.log(`  Finish reason: ${completion.choices[0]?.finish_reason || 'unknown'}`);

  console.log();
  console.log("=".repeat(60));
  console.log("  Chapter 1 complete!");
  console.log("  Next: Ch 2 — Tokens & Windows");
  console.log("=".repeat(60));
}

main().catch((error: Error) => {
  console.error("Error:", error.message);

  if (error.message.includes("API key") || error.message.includes("api_key")) {
    console.error("\n Hint: Set your Groq API key:");
    console.error("  Create .env file with: GROQ_API_KEY=your_key_here");
    console.error("  Get free key from: https://console.groq.com");
  }

  if (error.message.includes("rate limit")) {
    console.error("\n Rate limit hit. Free tier limits:");
    console.error("  - Requests: ~30 per minute");
    console.error("  - Tokens: ~5000 per minute");
    console.error("  Wait a moment and try again.");
  }

  process.exit(1);
});