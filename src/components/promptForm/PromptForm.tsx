/**
 * PromptForm component — RTCE form with generate button.
 * Container component that manages form state and API submission.
 */

import { useCallback, useState } from "react";
import { Sparkles, Loader2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePrompt } from "@/context/promptContext";
import { useAuth } from "@/context/authContext";
import { generatePrompt } from "@/services/anthropicService";
import { AnthropicApiError } from "@/services/anthropicService";
import type { RtceFieldName } from "@/types/rtceTypes";
import { ExamplesDialog } from "@/components/examplesDialog/examplesDialog";

interface PromptFormProps {
  /** Callback fired when the user needs to set an API key */
  onApiKeyRequired: () => void;
}

/**
 * RTCE form with four input fields and a generate button.
 * Handles API call orchestration and error management.
 */
export function PromptForm({ onApiKeyRequired }: PromptFormProps) {
  const {
    state,
    updateField,
    setGeneratedPrompt,
    setLoading,
    setError,
  } = usePrompt();

  const { user } = useAuth();

  const { formData, isLoading, isGenerated, hasChangedSinceGeneration } =
    state;

  const [activeExamplesField, setActiveExamplesField] = useState<RtceFieldName | null>(null);

  // Determine if the form has enough data to generate
  const hasFormContent =
    formData.role.trim().length > 0 ||
    formData.task.trim().length > 0 ||
    formData.context.trim().length > 0 ||
    formData.expectation.trim().length > 0;

  const hasApiKey = !!user?.hasApiKey;

  // Button is disabled when:
  // - No form content
  // - API call in progress
  // - Already generated and no changes made since
  const isGenerateDisabled =
    !hasFormContent || isLoading || (isGenerated && !hasChangedSinceGeneration);

  /**
   * Handles the field change event.
   */
  const handleFieldChange = useCallback(
    (field: RtceFieldName, value: string) => {
      updateField(field, value);
    },
    [updateField]
  );

  /**
   * Handles form submission — calls the Anthropic API.
   */
  async function handleGenerate() {
    if (!hasApiKey) {
      onApiKeyRequired();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await generatePrompt(formData);
      setGeneratedPrompt(result);
    } catch (err) {
      if (err instanceof AnthropicApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(`Unexpected error: ${err.message}`);
      } else {
        setError("An unknown error occurred.");
      }
    }
  }

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">Define Your Prompt</CardTitle>
        <CardDescription>
          Fill in the RTCE fields below. The more detail you provide, the better
          your generated prompt will be.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Role — single-line text input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="role-input" className="text-sm font-medium">
              Role
              <span className="ml-1 text-muted-foreground font-normal">
                — Who should the AI act as?
              </span>
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveExamplesField("role")}
              className="h-7 px-2 text-xs font-normal text-muted-foreground hover:text-foreground"
            >
              Show Examples
            </Button>
          </div>
          <Input
            id="role-input"
            placeholder='e.g., "Senior Software Engineer", "Marketing Strategist"'
            value={formData.role}
            onChange={(e) => handleFieldChange("role", e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* Task — textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="task-input" className="text-sm font-medium">
              Task
              <span className="ml-1 text-muted-foreground font-normal">
                — What should the AI accomplish?
              </span>
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveExamplesField("task")}
              className="h-7 px-2 text-xs font-normal text-muted-foreground hover:text-foreground"
            >
              Show Examples
            </Button>
          </div>
          <Textarea
            id="task-input"
            placeholder="Describe the specific task or objective..."
            value={formData.task}
            onChange={(e) => handleFieldChange("task", e.target.value)}
            disabled={isLoading}
            rows={3}
            className="resize-y"
          />
        </div>

        {/* Context — textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="context-input" className="text-sm font-medium">
              Context
              <span className="ml-1 text-muted-foreground font-normal">
                — What background information is relevant?
              </span>
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveExamplesField("context")}
              className="h-7 px-2 text-xs font-normal text-muted-foreground hover:text-foreground"
            >
              Show Examples
            </Button>
          </div>
          <Textarea
            id="context-input"
            placeholder="Provide relevant background, constraints, or domain knowledge..."
            value={formData.context}
            onChange={(e) => handleFieldChange("context", e.target.value)}
            disabled={isLoading}
            rows={3}
            className="resize-y"
          />
        </div>

        {/* Expectation — textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="expectation-input" className="text-sm font-medium">
              Expectation
              <span className="ml-1 text-muted-foreground font-normal">
                — What should the output look like?
              </span>
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveExamplesField("expectation")}
              className="h-7 px-2 text-xs font-normal text-muted-foreground hover:text-foreground"
            >
              Show Examples
            </Button>
          </div>
          <Textarea
            id="expectation-input"
            placeholder="Describe the desired format, tone, length, or quality..."
            value={formData.expectation}
            onChange={(e) => handleFieldChange("expectation", e.target.value)}
            disabled={isLoading}
            rows={3}
            className="resize-y"
          />
        </div>

        {/* Error display */}
        {state.error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {state.error}
          </div>
        )}

        {/* Generate button */}
        <div className="flex items-center gap-3">
          <Button
            id="generate-prompt-button"
            onClick={handleGenerate}
            disabled={isGenerateDisabled}
            size="lg"
            className="gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {isGenerated && hasChangedSinceGeneration
                  ? "Regenerate Prompt"
                  : "Generate Prompt"}
              </>
            )}
          </Button>

          {!hasApiKey && (
            <Button
              variant="outline"
              size="sm"
              onClick={onApiKeyRequired}
              className="gap-1.5 text-muted-foreground"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Set API Key
            </Button>
          )}
        </div>
      </CardContent>
      <ExamplesDialog
        field={activeExamplesField}
        onClose={() => setActiveExamplesField(null)}
        onSelectExample={handleFieldChange}
      />
    </Card>
  );
}
