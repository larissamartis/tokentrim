import type { Lever, QualityNeed, TaskType, Tier } from "./engine/types";
import type { Provider } from "./pricing/types";

export const PROVIDER_LABEL: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

export const TASK_LABEL: Record<TaskType, string> = {
  chat: "Chat / assistant",
  extraction: "Classification / extraction",
  summarisation: "Summarisation",
  codegen: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABEL: Record<QualityNeed, { title: string; hint: string }> = {
  frontier: { title: "Must stay frontier", hint: "Only top-tier models" },
  good: { title: "Good enough is fine", hint: "Top or strong models" },
  cheapest: { title: "Cheapest that works", hint: "Any capable model" },
};

export const LEVER_LABEL: Record<Lever, { title: string; plain: string }> = {
  downgrade: { title: "Cheaper model", plain: "Switch to the cheapest model that meets your quality bar" },
  routing: { title: "Routing", plain: "Send easy requests to a small model" },
  caching: { title: "Prompt caching", plain: "Pay less for the part of the prompt that repeats" },
  batch: { title: "Batch pricing", plain: "Half price for work that can wait a day" },
  committed: { title: "Meterline capacity", plain: "20% off list price with committed capacity" },
};

export const TIER_LABEL: Record<Tier, string> = { 1: "Frontier", 2: "Strong", 3: "Basic" };
