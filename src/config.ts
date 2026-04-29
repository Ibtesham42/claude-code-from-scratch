/**
 * Groq Code from Scratch — Configuration
 *
 * This file centralizes all configuration values for Groq's free tier.
 * Using Groq's available models (LLaMA, Mixtral, Gemma) which are free.
 */

export const config = {
  /**
   * The Groq model to use.
   * Free tier available models:
   * - llama-3.3-70b-versatile: Most capable (recommended)
   * - mixtral-8x7b-32768: Good balance, larger context
   * - gemma2-9b-it: Fast, lightweight
   * - llama-3.1-8b-instant: Fastest, good for simple tasks
   */
  model: "llama-3.3-70b-versatile" as const,

  /**
   * Maximum number of tokens the model can generate.
   * 1024 tokens ≈ 750 words.
   * Free tier limits: up to 8192 tokens per request.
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
   * The system prompt version.
   */
  systemPromptVersion: "1.0.0",
} as const;

/**
 * Token pricing (for reference - Groq's free tier has no cost).
 * Keeping for compatibility with later chapters' cost tracking.
 */
export const pricing = {
  "llama-3.3-70b-versatile": {
    input: 0, // Free!
    output: 0, // Free!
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