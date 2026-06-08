/**
 * Prompt Context — Global state management for the RTCE Prompt Generator editor.
 *
 * Uses React Context API to share prompt form state across components.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type {
  PromptState,
  RtceFieldName,
  RtceFormData,
} from "@/types/rtceTypes";
import { defaultPromptState } from "@/types/rtceTypes";

// ─── Actions ─────────────────────────────────────────────────────────────────

type PromptAction =
  | { type: "UPDATE_FIELD"; field: RtceFieldName; value: string }
  | { type: "SET_FORM_DATA"; formData: RtceFormData }
  | { type: "SET_GENERATED_PROMPT"; prompt: string }
  | { type: "SET_LOADING"; isLoading: boolean }
  | { type: "SET_ERROR"; error: string | null }
  | { type: "RESET_GENERATION" };

// ─── Reducer ─────────────────────────────────────────────────────────────────

function promptReducer(state: PromptState, action: PromptAction): PromptState {
  switch (action.type) {
    case "UPDATE_FIELD":
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.field]: action.value,
        },
        hasChangedSinceGeneration: state.isGenerated,
        error: null,
      };

    case "SET_FORM_DATA":
      return {
        ...state,
        formData: action.formData,
      };

    case "SET_GENERATED_PROMPT":
      return {
        ...state,
        generatedPrompt: action.prompt,
        isGenerated: true,
        hasChangedSinceGeneration: false,
        isLoading: false,
        error: null,
      };

    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.isLoading,
        error: action.isLoading ? null : state.error,
      };

    case "SET_ERROR":
      return {
        ...state,
        error: action.error,
        isLoading: false,
      };

    case "RESET_GENERATION":
      return {
        ...state,
        isGenerated: false,
        hasChangedSinceGeneration: false,
        generatedPrompt: "",
        error: null,
      };

    default:
      return state;
  }
}

// ─── Context Shape ───────────────────────────────────────────────────────────

interface PromptContextValue {
  state: PromptState;
  updateField: (field: RtceFieldName, value: string) => void;
  setGeneratedPrompt: (prompt: string) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  resetGeneration: () => void;
}

const PromptContext = createContext<PromptContextValue | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

interface PromptProviderProps {
  children: ReactNode;
}

/**
 * Provides RTCE prompt state to all child components.
 */
export function PromptProvider({ children }: PromptProviderProps) {
  const [state, dispatch] = useReducer(promptReducer, defaultPromptState);

  // ── Stable action creators ──
  const updateField = useCallback(
    (field: RtceFieldName, value: string) => {
      dispatch({ type: "UPDATE_FIELD", field, value });
    },
    []
  );

  const setGeneratedPrompt = useCallback((prompt: string) => {
    dispatch({ type: "SET_GENERATED_PROMPT", prompt });
  }, []);

  const setLoading = useCallback((isLoading: boolean) => {
    dispatch({ type: "SET_LOADING", isLoading });
  }, []);

  const setError = useCallback((error: string | null) => {
    dispatch({ type: "SET_ERROR", error });
  }, []);

  const resetGeneration = useCallback(() => {
    dispatch({ type: "RESET_GENERATION" });
  }, []);

  const contextValue = useMemo<PromptContextValue>(
    () => ({
      state,
      updateField,
      setGeneratedPrompt,
      setLoading,
      setError,
      resetGeneration,
    }),
    [
      state,
      updateField,
      setGeneratedPrompt,
      setLoading,
      setError,
      resetGeneration,
    ]
  );

  return (
    <PromptContext.Provider value={contextValue}>
      {children}
    </PromptContext.Provider>
  );
}

// ─── Custom Hook ─────────────────────────────────────────────────────────────

/**
 * Hook to access the prompt context.
 * Must be used within a PromptProvider.
 *
 * @throws Error if used outside of PromptProvider
 */
export function usePrompt(): PromptContextValue {
  const context = useContext(PromptContext);

  if (context === undefined) {
    throw new Error("usePrompt must be used within a PromptProvider");
  }

  return context;
}
