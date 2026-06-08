/**
 * Header component — Displays the app title, subtitle, and settings button.
 */

import { Settings } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface HeaderProps {
  /** Callback fired when the settings button is clicked */
  onSettingsClick: () => void;
}

/**
 * Application header with branding and settings access.
 */
export function Header({ onSettingsClick }: HeaderProps) {
  return (
    <header className="relative flex flex-col items-center gap-3 pb-8 pt-12">
      {/* Settings button — positioned top-right */}
      <div className="absolute right-0 top-4">
        <Tooltip>
          <TooltipTrigger
            className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            onClick={onSettingsClick}
            aria-label="Open API key settings"
            id="settings-button"
          >
            <Settings className="h-5 w-5" />
          </TooltipTrigger>
          <TooltipContent>
            <p>API Key Settings</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Logo / Title */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <span className="text-lg font-bold">R</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          RTCE Prompt Generator
        </h1>
      </div>

      {/* Subtitle */}
      <p className="max-w-xl text-center text-muted-foreground">
        Create effective, structured prompts using the{" "}
        <span className="font-semibold text-foreground">
          Role · Task · Context · Expectation
        </span>{" "}
        framework — refined by AI for optimal results.
      </p>
    </header>
  );
}
