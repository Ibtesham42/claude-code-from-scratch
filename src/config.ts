/**
 * Groq Code from Scratch — Configuration
 *
 * This file centralizes all configuration values for Groq's free tier.
 */

import dotenv from "dotenv";
dotenv.config();

export const config = {
  /**
   * The Groq model to use (free tier).
   * - llama-3.3-70b-versatile: Most capable (recommended)
   * - mixtral-8x7b-32768: Good balance, larger context
   * - gemma2-9b-it: Fast, lightweight
   * - llama-3.1-8b-instant: Fastest, good for simple tasks
   */
  model: "llama-3.3-70b-versatile" as const,

  /**
   * Maximum number of tokens the model can generate.
   * 1024 tokens is a good balance for most use cases.
   */
  maxTokens: 1024,

  /**
   * Temperature controls randomness (0.0 to 1.0).
   * Lower = more focused/deterministic
   * Higher = more creative/varied
   */
  temperature: 0.7,

  /**
   * Top-p sampling for nucleus sampling.
   * Alternative to temperature for controlling diversity.
   */
  topP: 1.0,

  /**
   * The system prompt version. We'll track this as it evolves.
   */
  systemPromptVersion: "1.0.0",

  /**
   * Groq API key from environment variables.
   */
  apiKey: process.env.GROQ_API_KEY,
} as const;

/**
 * Token pricing (all free for Groq tier).
 * Keeping for compatibility with later chapters' cost tracking.
 */
export const pricing = {
  "llama-3.3-70b-versatile": {
    input: 0,
    output: 0,
  },
  "mixtral-8x7b-32768": {
    input: 0,
    output: 0,
  },
  "gemma2-9b-it": {
    input: 0,
    output: 0,
  },
  "llama-3.1-8b-instant": {
    input: 0,
    output: 0,
  },
} as const;