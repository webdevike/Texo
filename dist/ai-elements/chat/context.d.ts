/** Token counts for the conversation, in the shape of the AI SDK `LanguageModelUsage`. */
export interface TexoContextUsage {
    inputTokens?: number;
    outputTokens?: number;
    reasoningTokens?: number;
    cachedInputTokens?: number;
}
export interface TexoContextProps {
    /** Tokens the conversation uses now. */
    usedTokens: number;
    /** The model's context window in tokens (the AI SDK does not send it; set it from the model). */
    maxTokens: number;
    /** Breakdown shown in the card: pass `message.metadata.usage` from the AI SDK. */
    usage?: TexoContextUsage;
    /** What the conversation has cost so far, in US dollars. */
    cost?: number;
}
/**
 * How much of the model's context window the conversation uses: a small ring and percentage
 * that open a card with a bar, the token breakdown and the cost on hover.
 */
export declare function TexoContext({ usedTokens, maxTokens, usage, cost, }: TexoContextProps): import("react").JSX.Element;
//# sourceMappingURL=context.d.ts.map