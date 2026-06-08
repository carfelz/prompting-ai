/**
 * RTCE Framework form data representing the four components of a prompt.
 *
 * - Role: Who the AI should act as
 * - Task: What the AI should accomplish
 * - Context: Background information for the task
 * - Expectation: Desired output format and quality
 */
export interface RtceFormData {
  role: string;
  task: string;
  context: string;
  expectation: string;
}

/**
 * Complete application state for the prompt generator.
 */
export interface PromptState {
  /** Current values of the RTCE form fields */
  formData: RtceFormData;
  /** The AI-generated prompt text */
  generatedPrompt: string;
  /** Whether an API call is currently in progress */
  isLoading: boolean;
  /** Error message from the last failed operation, or null */
  error: string | null;
  /** Whether a prompt has been generated at least once */
  isGenerated: boolean;
  /** Whether any input has changed since the last generation */
  hasChangedSinceGeneration: boolean;
}

/**
 * Default empty form state.
 */
export const defaultFormData: RtceFormData = {
  role: "",
  task: "",
  context: "",
  expectation: "",
};

/**
 * Default application state.
 */
export const defaultPromptState: PromptState = {
  formData: defaultFormData,
  generatedPrompt: "",
  isLoading: false,
  error: null,
  isGenerated: false,
  hasChangedSinceGeneration: false,
};

/**
 * Names of editable fields in the RTCE form.
 */
export type RtceFieldName = keyof RtceFormData;
