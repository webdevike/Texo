/** A model the agent can run. */
export interface TexoModelOption {
    /** The id sent with the message (`gpt-5`, `claude-sonnet-4-5`). */
    id: string;
    /** The name shown ("GPT-5"). */
    name: string;
    /** One line on what it is good at, shown under the name in the menu. */
    description?: string;
    /** The company behind it; models are grouped under it in the menu. */
    provider?: string;
}
/** A level of how hard the model thinks. */
export interface TexoEffortOption {
    /** The id sent with the message (`low`, `medium`, `high`). */
    id: string;
    /** The name shown ("Medium"). */
    name: string;
    /** One line on the trade-off, shown under the name in the menu. */
    description?: string;
}
export interface TexoModelSelectorProps {
    /** The models to pick from, in menu order; models with a `provider` are grouped under it. */
    models: TexoModelOption[];
    /** Id of the selected model, with `onModelChange`; without it the first model starts selected. */
    model?: string;
    /** Called with the id of the model the person picked. */
    onModelChange?: (id: string) => void;
    /** Effort levels; without them only the model menu shows. */
    efforts?: TexoEffortOption[];
    /** Id of the selected effort, with `onEffortChange`; without it the first level starts selected. */
    effort?: string;
    /** Called with the id of the effort the person picked. */
    onEffortChange?: (id: string) => void;
    /** Turns both menus off. */
    disabled?: boolean;
}
/** Two compact menus for the prompt input's tools: which model the agent runs and how hard it thinks. */
export declare function TexoModelSelector({ models, model, onModelChange, efforts, effort, onEffortChange, disabled, }: TexoModelSelectorProps): import("react").JSX.Element;
//# sourceMappingURL=model-selector.d.ts.map