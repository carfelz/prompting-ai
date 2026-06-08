/**
 * PromptOutput component — Displays the generated prompt with copy-to-clipboard.
 * Only rendered when a prompt has been generated.
 */

import { useState } from "react";
import { Check, Copy, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePrompt } from "@/context/promptContext";

/**
 * Displays the AI-generated prompt with a copy-to-clipboard button.
 * Conditionally rendered — only shows when a prompt exists.
 */
export function PromptOutput() {
  const { state } = usePrompt();
  const [copied, setCopied] = useState(false);

  const { generatedPrompt, isGenerated } = state;

  // Don't render if no prompt has been generated
  if (!isGenerated || !generatedPrompt) {
    return null;
  }

  /**
   * Copies the generated prompt to the clipboard.
   */
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);

      // Reset the "copied" state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy to clipboard:", err);
    }
  }

  return (
    <Card className="border-border/50 shadow-sm animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-xl">
            <FileText className="h-5 w-5" />
            Generated Prompt
          </CardTitle>
          <CardDescription>
            Review your AI-optimized prompt below. Copy it to use with any AI
            model.
          </CardDescription>
        </div>

        <Button
          id="copy-prompt-button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="shrink-0 gap-1.5 transition-all"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-green-500" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy
            </>
          )}
        </Button>
      </CardHeader>

      <CardContent>
        <div className="rounded-lg border bg-muted/50 p-4">
          <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-foreground">
            {generatedPrompt}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}
