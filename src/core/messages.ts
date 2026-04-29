/**
 * Message Types and Builder — Chapter 2 (Groq Edition)
 *
 * CONTEXT ENGINEERING CONCEPT: The Messages API Format
 *
 * Every interaction with Groq uses the Chat Completions API, which structures
 * context as an array of message objects. Each message has a `role` that
 * determines how the model interprets it:
 *
 *   - "system"    → high-priority instructions (highest priority)
 *   - "user"      → human input (questions, instructions, feedback)
 *   - "assistant" → model output (responses, tool calls)
 *
 * The `system` role is part of the messages array in Groq/OpenAI format,
 * unlike Anthropic where it's a separate parameter.
 *
 * Tool interactions introduce additional structures:
 *   - tool_calls property → model requests a tool call
 *   - tool role → system returns tool output
 *
 * Understanding this format is essential because the messages array IS
 * the context. What you put in it — and how you structure it — determines
 * everything the model knows and can do.
 */

import Groq from "groq-sdk";

// -----------------------------------------------------------------------
// Type aliases for clarity
//
// The Groq SDK provides these types. We re-export them with
// descriptive names so our codebase is self-documenting.
// -----------------------------------------------------------------------

/** A single message in the conversation (system, user, or assistant turn). */
export type Message = Groq.Chat.Completions.ChatCompletionMessageParam;

/** Content within a message: text, images, etc. */
export type ContentBlock = Groq.Chat.Completions.ChatCompletionContentPart;

/** A text content block — the simplest form of content. */
export type TextBlock = {
  type: "text";
  text: string;
};

/** The role of a message: "system", "user", or "assistant". */
export type Role = "system" | "user" | "assistant";

// -----------------------------------------------------------------------
// Message Builder
//
// A fluent API for constructing messages. This keeps message creation
// clean and consistent throughout the codebase.
//
// Usage:
//   const msg = MessageBuilder.user("Hello, Groq!");
//   const msg = MessageBuilder.assistant("I can help with that.");
//   const msg = MessageBuilder.system("You are a helpful assistant.");
// -----------------------------------------------------------------------

export const MessageBuilder = {
  /**
   * Create a system message with text content.
   *
   * System messages represent instructions that define the assistant's
   * behavior. In the context hierarchy, they have the highest priority.
   * In Groq/OpenAI format, these are part of the messages array.
   */
  system(text: string): Message {
    return {
      role: "system",
      content: text,
    };
  },

  /**
   * Create a user message with text content.
   *
   * User messages represent human input. In the context hierarchy,
   * they sit below system instructions but above tool results.
   */
  user(text: string): Message {
    return {
      role: "user",
      content: text,
    };
  },

  /**
   * Create an assistant message with text content.
   *
   * Assistant messages represent the model's previous responses.
   * Including them in the messages array gives the model "memory"
   * of what it said before — even though it's actually stateless.
   */
  assistant(text: string): Message {
    return {
      role: "assistant",
      content: text,
    };
  },

  /**
   * Create a user message with structured content blocks.
   *
   * The Chat Completions API supports rich content: text, images, and
   * other modalities can all appear in a single message. This method
   * accepts an array of content blocks for advanced use cases.
   */
  userWithBlocks(blocks: ContentBlock[]): Message {
    return {
      role: "user",
      content: blocks,
    };
  },

  /**
   * Create an assistant message with tool calls.
   *
   * When the model uses tools, its response contains both text
   * content and tool_calls. To include such a response in
   * the conversation history, we need this structured form.
   */
  assistantWithBlocks(content: string | null, toolCalls?: Groq.Chat.Completions.ChatCompletionMessageToolCall[]): Message {
    const message: Message = {
      role: "assistant",
      content: content,
    };
    
    if (toolCalls && toolCalls.length > 0) {
      message.tool_calls = toolCalls;
    }
    
    return message;
  },
};

// -----------------------------------------------------------------------
// Message Utilities
// -----------------------------------------------------------------------

/**
 * Extract all text content from a message, concatenated.
 *
 * Messages can contain multiple content blocks. This utility
 * extracts and joins all text blocks into a single string,
 * which is useful for display and logging.
 */
export function getMessageText(message: Message): string {
  if (typeof message.content === "string") {
    return message.content;
  }

  if (Array.isArray(message.content)) {
    return message.content
      .filter((block): block is TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n");
  }

  return "";
}

/**
 * Count the number of content blocks in a message by type.
 *
 * Useful for understanding the composition of a message:
 * how many text blocks, how many image blocks, etc.
 */
export function countBlocksByType(
  message: Message
): Record<string, number> {
  if (typeof message.content === "string") {
    return { text: 1 };
  }

  if (!Array.isArray(message.content)) {
    return {};
  }

  const counts: Record<string, number> = {};
  for (const block of message.content) {
    counts[block.type] = (counts[block.type] || 0) + 1;
  }
  return counts;
}

/**
 * Format a message for display in the CLI.
 *
 * Shows the role and a preview of the content, useful for
 * debugging and for our interactive CLI.
 */
export function formatMessageForDisplay(
  message: Message,
  maxLength: number = 100
): string {
  const text = getMessageText(message);
  const truncated =
    text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  
  let displayName: string;
  if (message.role === "user") {
    displayName = "You";
  } else if (message.role === "assistant") {
    displayName = "Groq";
  } else if (message.role === "system") {
    displayName = "System";
  } else {
    displayName = message.role;
  }
  
  return `${displayName}: ${truncated || "(no text content)"}`;
}

// -----------------------------------------------------------------------
// Conversation History Class (optional helper)
// -----------------------------------------------------------------------

/**
 * A simple class to manage conversation history.
 * Useful for building and maintaining multi-turn conversations.
 */
export class ConversationHistory {
  private messages: Message[] = [];

  /**
   * Add a message to the conversation.
   */
  add(message: Message): this {
    this.messages.push(message);
    return this;
  }

  /**
   * Add a system message.
   */
  addSystem(text: string): this {
    return this.add(MessageBuilder.system(text));
  }

  /**
   * Add a user message.
   */
  addUser(text: string): this {
    return this.add(MessageBuilder.user(text));
  }

  /**
   * Add an assistant message.
   */
  addAssistant(text: string): this {
    return this.add(MessageBuilder.assistant(text));
  }

  /**
   * Get all messages in the conversation.
   */
  getAll(): Message[] {
    return [...this.messages];
  }

  /**
   * Get the last N messages.
   */
  getLast(n: number): Message[] {
    return this.messages.slice(-n);
  }

  /**
   * Clear all messages.
   */
  clear(): void {
    this.messages = [];
  }

  /**
   * Get the number of messages.
   */
  get length(): number {
    return this.messages.length;
  }

  /**
   * Format the entire conversation for display.
   */
  formatForDisplay(maxLengthPerMessage: number = 100): string {
    return this.messages
      .map(msg => formatMessageForDisplay(msg, maxLengthPerMessage))
      .join("\n");
  }
}