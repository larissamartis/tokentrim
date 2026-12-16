export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

/** Where a model sits in its own provider's line-up. Not a quality claim across providers. */
export type SizeClass = "flagship" | "mid" | "small";

export interface CachePricing {
  /** Price per 1M tokens read from cache. */
  readPerM: number;
  /**
   * Price per 1M tokens written to cache. When a provider lists no separate
   * write charge we store the normal input price here, so writes are never free.
   */
  writePerM: number;
  /** Shortest prefix the provider will cache, if the docs state one. */
  minPrefixTokens: number | null;
}

export interface ModelPrice {
  /** The exact API model id. */
  id: string;
  provider: Provider;
  name: string;
  sizeClass: SizeClass;
  /** USD per 1M input tokens, standard (non-batch, non-cached) rate. */
  inputPerM: number;
  /** USD per 1M output tokens. */
  outputPerM: number;
  /** null = the provider publishes no cache price for this model, so we don't model caching. */
  cache: CachePricing | null;
  /** Fraction off list price for the provider's batch API, e.g. 0.5. null = no batch API. */
  batchDiscount: number | null;
  /**
   * Whether the batch discount also applies to cached reads. Only true where
   * the provider says so; otherwise we assume the two don't stack.
   */
  batchStacksWithCache: boolean;
  sourceUrl: string;
  /** Date the price was read from sourceUrl, YYYY-MM-DD. */
  checked: string;
  /** Anything a reader needs to know about how we used this price. */
  note?: string;
}
