export interface TexoSuggestionProps {
    /** The prompts, each sent as written when clicked. */
    suggestions: string[];
    /** Called with the prompt the person clicked; send it as the message. */
    onSelect: (suggestion: string) => void;
    /** Wrap onto more lines instead of scrolling sideways. */
    wrap?: boolean;
    /** Turns every suggestion off (while a reply runs). */
    disabled?: boolean;
}
/** A row of prompts the person can send in one click, above the prompt input or in an empty thread. */
export declare function TexoSuggestion({ suggestions, onSelect, wrap, disabled, }: TexoSuggestionProps): import("react").JSX.Element;
//# sourceMappingURL=suggestion.d.ts.map