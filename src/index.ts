/**
 * Groq Code from Scratch — Chapter 2: The Anatomy of Context
 *
 * WHAT'S NEW IN THIS CHAPTER:
 *   - Interactive CLI loop (readline-based)
 *   - Token counting and budget display
 *   - Message builder for structured message creation
 *   - Per-turn and session-level token tracking
 *   - Context window utilization display
 *
 * CONTEXT ENGINEERING CONCEPTS:
 *   - Messages API format (system, user, assistant roles)
 *   - Tokens as the atomic unit of context
 *   - Context windows as the fundamental constraint
 *   - Token budget awareness
 *
 * Usage:
 *   npx tsx src/index.ts
 *
 * Type a message and press Enter to chat. Type "quit" to exit.
 * After each response, token usage is displayed.
 */

// Must be the first import — silences warnings
import "./silence.js";
import Groq from "groq-sdk";
import * as readline from "node:readline";
import { config } from "./config.js";
import { MessageBuilder, type Message } from "./core/messages.js";
import {
  TokenTracker,
  estimateTokens,
  calculateBudget,
  formatTokenCount,
  contextUtilization,
  getContextWindowSize,
} from "./core/tokens.js";

// -----------------------------------------------------------------------
// Initialize
// -----------------------------------------------------------------------

const client = new Groq({
  apiKey: config.apiKey,
});

const tokenTracker = new TokenTracker();

// The system prompt — still simple for now. Chapter 3 will expand this
// into a full system prompt with environment detection.
const SYSTEM_PROMPT = "You are a helpful coding assistant. Be concise.";

// -----------------------------------------------------------------------
// Interactive CLI
//
// CONTEXT ENGINEERING CONCEPT: Single-Turn Interaction
//
// In this chapter, each exchange is a single turn: one user message,
// one assistant response. The model has NO memory of previous turns.
// Every API call is independent — the model sees only the system
// prompt and the current user message.
//
// In Chapter 4, we will add conversation history to create the
// ILLUSION of memory by resending all previous messages each turn.
// -----------------------------------------------------------------------

async function chat(userInput: string): Promise<string> {
  // Build the user message using our message builder
  const userMessage: Message = MessageBuilder.user(userInput);
  
  // Build system message
  const systemMessage: Message = MessageBuilder.system(SYSTEM_PROMPT);

  // Estimate input tokens before the API call
  const estimatedInput =
    estimateTokens(SYSTEM_PROMPT) + estimateTokens(userInput);

  const completion = await client.chat.completions.create({
    model: config.model,
    max_tokens: config.maxTokens,
    temperature: config.temperature,
    messages: [systemMessage, userMessage],
  });

  const response = completion.choices[0]?.message;
  const usage = completion.usage;

  // Record actual token usage from the API response
  if (usage) {
    tokenTracker.recordUsage({
      inputTokens: usage.prompt_tokens,
      outputTokens: usage.completion_tokens,
    });
  }

  // Extract text from response
  const responseText = response?.content || "(no text response)";

  // Display token usage for this turn
  const budget = calculateBudget();
  const totalThisTurn = usage 
    ? usage.prompt_tokens + usage.completion_tokens 
    : 0;
  const utilization = usage 
    ? contextUtilization(usage.prompt_tokens) 
    : 0;

  console.log();
  console.log(
    `  Tokens: ${usage?.prompt_tokens || 0} in -> ${usage?.completion_tokens || 0} out (${totalThisTurn} total)`
  );
  console.log(
    `  Estimate was: ~${estimatedInput} tokens (actual: ${usage?.prompt_tokens || 0})`
  );
  console.log(
    `  Window: ${formatTokenCount(usage?.prompt_tokens || 0)} / ${formatTokenCount(budget.total)} (${utilization.toFixed(1)}% used)`
  );
  console.log();

  return responseText;
}

// -----------------------------------------------------------------------
// Main — CLI Loop
// -----------------------------------------------------------------------

async function main(): Promise<void> {
  // Check API key
  if (!config.apiKey) {
    console.error("=".repeat(60));
    console.error("ERROR: GROQ_API_KEY not found");
    console.error("=".repeat(60));
    console.error();
    console.error("Get your free API key from: https://console.groq.com");
    console.error();
    console.error("Then set it in your .env file:");
    console.error("  GROQ_API_KEY=your_key_here");
    console.error();
    process.exit(1);
  }

  const budget = calculateBudget();
  const windowSize = getContextWindowSize();

  console.log("=".repeat(60));
  console.log("  Groq Code from Scratch — Chapter 2");
  console.log("  The Anatomy of Context");
  console.log("=".repeat(60));
  console.log();
  console.log(`  Model:          ${config.model}`);
  console.log(
    `  Context window: ${formatTokenCount(windowSize)} tokens`
  );
  console.log(
    `  Max output:     ${formatTokenCount(budget.reservedForOutput)} tokens`
  );
  console.log(
    `  Input budget:   ${formatTokenCount(budget.availableForInput)} tokens`
  );
  console.log();
  console.log("  Type a message to chat. Type 'quit' to exit.");
  console.log(
    "  Each message is independent (no conversation memory yet)."
  );
  console.log("-".repeat(60));
  console.log();

  // Set up readline for interactive input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = (): void => {
    rl.question("You: ", async (input) => {
      const trimmed = input.trim();

      // Exit conditions
      if (!trimmed) {
        prompt();
        return;
      }

      if (
        trimmed.toLowerCase() === "quit" ||
        trimmed.toLowerCase() === "exit"
      ) {
        console.log();
        console.log("-".repeat(60));
        console.log(tokenTracker.formatSessionSummary());
        console.log("-".repeat(60));
        console.log();
        console.log(
          "  Chapter 2 complete. Next: Ch 3 — System Prompts"
        );
        console.log();
        rl.close();
        return;
      }

      try {
        const response = await chat(trimmed);
        console.log(`Groq: ${response}`);
        console.log();
      } catch (error) {
        if (error instanceof Error) {
          console.error(`Error: ${error.message}`);

          if (error.message.includes("API key")) {
            console.error(
              "Hint: Set GROQ_API_KEY in your environment or .env file."
            );
          }
          
          if (error.message.includes("rate limit")) {
            console.error(
              "Hint: Groq free tier has rate limits. Wait a moment and try again."
            );
          }
        }
        console.log();
      }

      prompt();
    });
  };

  prompt();
}

main().catch((error: Error) => {
  console.error("Fatal error:", error.message);
  process.exit(1);
});