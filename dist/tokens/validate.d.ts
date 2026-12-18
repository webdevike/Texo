import { type TexoTokens } from './contract';
export type TexoTokensResult = {
    ok: true;
    tokens: TexoTokens;
} | {
    ok: false;
    errors: string[];
};
/**
 * Checks an untrusted theme file. Errors name the token and its allowed values, so an agent can
 * fix its own output. Unknown keys are errors: there is no way to set a raw value.
 */
export declare function parseTokens(input: unknown): TexoTokensResult;
/** JSON Schema (draft 2020-12) of a theme file, generated from the same contract. */
export declare const TEXO_TOKENS_SCHEMA: {
    readonly $schema: "https://json-schema.org/draft/2020-12/schema";
    readonly $id: "https://github.com/webdevike/Texo/packages/tokens/schema.json";
    readonly title: "Texo theme tokens";
    readonly type: "object";
    readonly additionalProperties: false;
    readonly required: readonly ["preset"];
    readonly properties: {
        [k: string]: {
            description: string;
            type: string;
            minItems: number;
            maxItems: number;
            items: {
                enum: readonly ["calm", "bold", "fun", "compact", "dark"] | readonly ["light", "dark"] | readonly ["blue", "indigo", "violet", "grape", "pink", "red", "orange", "yellow", "lime", "green", "teal", "cyan"] | readonly ["system", "inter", "nunito", "space-grotesk", "fraunces", "jetbrains-mono"] | readonly ["small", "default", "large"] | readonly ["compact", "comfortable", "spacious"] | readonly ["none", "small", "medium", "large", "round"] | readonly ["none", "subtle", "soft", "lifted"] | readonly ["plain", "tinted"] | readonly ["hairline", "strong"];
            };
            enum?: undefined;
        } | {
            description: string;
            enum: readonly ["calm", "bold", "fun", "compact", "dark"] | readonly ["light", "dark"] | readonly ["blue", "indigo", "violet", "grape", "pink", "red", "orange", "yellow", "lime", "green", "teal", "cyan"] | readonly ["system", "inter", "nunito", "space-grotesk", "fraunces", "jetbrains-mono"] | readonly ["small", "default", "large"] | readonly ["compact", "comfortable", "spacious"] | readonly ["none", "small", "medium", "large", "round"] | readonly ["none", "subtle", "soft", "lifted"] | readonly ["plain", "tinted"] | readonly ["hairline", "strong"];
            type?: undefined;
            minItems?: undefined;
            maxItems?: undefined;
            items?: undefined;
        };
    };
};
