/**
 * ExamplesDialog component — Modal dialog displaying RTCE framework explanations and examples.
 * Helps users understand how to define fields and optionally use pre-written examples.
 */

import { Sparkles, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { RtceFieldName } from "@/types/rtceTypes";
import { useState } from "react";

interface ExamplesDialogProps {
  /** The field we are showing examples for, or null if closed */
  field: RtceFieldName | null;
  /** Callback to close the dialog */
  onClose: () => void;
  /** Callback fired when an example is selected to be used in the form */
  onSelectExample: (field: RtceFieldName, value: string) => void;
}

interface ExampleItem {
  title: string;
  description: string | string[];
}

const FIELD_INFO: Record<
  RtceFieldName,
  { title: string; definition: string; icon: string }
> = {
  role: {
    title: "Role",
    definition: "Role is the 'R' in the RTCE Framework. It defines who the AI should act as, establishing the persona, expertise level, tone, and perspective of the AI model.",
    icon: "👤",
  },
  task: {
    title: "Task",
    definition: "Task is the 'T' in the RTCE Framework. It defines the core instruction or objective, explaining exactly what the AI needs to accomplish or produce.",
    icon: "🎯",
  },
  context: {
    title: "Context",
    definition: "Context is the 'C' in the RTCE Framework. It provides background information, constraints, domain knowledge, or target audience details to narrow down the AI's focus.",
    icon: "📋",
  },
  expectation: {
    title: "Expectation",
    definition: "Expectation is the 'E' in the RTCE Framework. It specifies output formatting, style, constraints, quality standards, or specific things the AI must include or avoid.",
    icon: "✨",
  },
};

const EXAMPLES: Record<RtceFieldName, ExampleItem[]> = {
  role: [
    {
      title: "Senior software developer",
      description: "An experienced developer who designs, writes, and tests code, leading software projects and mentoring junior team members.",
    },
    {
      title: "Data analyst",
      description: "A professional who collects, processes, and performs statistical analyses on large datasets to help businesses make data-driven decisions.",
    },
    {
      title: "Technical writer",
      description: "A writer who creates technical documentation, manuals, guides, and tutorials to explain complex systems or software to users.",
    },
  ],
  task: [
    {
      title: "Create a web application",
      description: "Develop a complete web application from scratch, including frontend components, state management, and user interface design.",
    },
    {
      title: "Generate a report",
      description: "Compile and analyze data to produce a comprehensive business report detailing performance metrics and recommendations.",
    },
    {
      title: "Write documentation",
      description: "Produce clear, structured user guides, API references, or developer documentation for a software library or application.",
    },
  ],
  context: [
    {
      title: "RTCE Framework Optimization",
      description: "Creating Prompts that adhire with the RTCE Framework can something be hard and time consuming. This tool should help me create better prompts. The idea is to create more effective prompts that will yield better results when used with AI models.",
    },
    {
      title: "Accessible Portfolio Website",
      description: "I am building a personal portfolio website to showcase my photography. I want it to be simple but elegant, using modern web technologies. I need copy that explains my philosophy of capturing natural light.",
    },
    {
      title: "Database Migration Guidelines",
      description: "Our team is migrating a legacy database structure from MySQL to PostgreSQL. We want to ensure we don't introduce performance bottlenecks during the transition and need to define best practices.",
    },
  ],
  expectation: [
    {
      title: "React Web App Development Stack",
      description: [
        "A monolithic project written using React in the frontend. Use use-context API to share the state between components. Use local storage to persist the state. No backend or database needed",
        "For styling and components use Shadcn UI library and Tailwind CSS.",
        "Use vite as the build tool for the project.",
        "Use pnpm as the package manager.",
      ],
    },
    {
      title: "Code Quality & Architecture Standards",
      description: [
        "Write clean, well-documented and maintainable code following the best practices of React and web development.",
        "Use TypeScript for type safety.",
        "The code should be modular and easy to understand. Following Clean Code and Solid standards",
        "Use the Smart Component architecture when creating components. Styling should be isolated to each component using Tailwind CSS utilities. Avoid inline styles and CSS-in-JS.",
      ],
    },
    {
      title: "State Management & Error Handling Specs",
      description: [
        "If global state is required, use the use-context API to share the state between components. Use local storage to persist the state.",
        "Error handling should be implemented at each level of the application.",
      ],
    },
  ],
};

export function ExamplesDialog({ field, onClose, onSelectExample }: ExamplesDialogProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!field) return null;

  const fieldInfo = FIELD_INFO[field];
  const list = EXAMPLES[field];

  const getExampleText = (desc: string | string[]): string => {
    if (Array.isArray(desc)) {
      return desc.map((bullet) => `- ${bullet}`).join("\n");
    }
    return desc;
  };

  const handleUseExample = (text: string) => {
    onSelectExample(field, text);
    onClose();
  };

  const handleCopyExample = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <Dialog open={field !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col p-6">
        <DialogHeader className="shrink-0 pb-2">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <span className="text-2xl" aria-hidden="true">
              {fieldInfo.icon}
            </span>
            <span>{fieldInfo.title} Examples</span>
          </DialogTitle>
          <DialogDescription className="mt-1">
            {fieldInfo.definition}
          </DialogDescription>
        </DialogHeader>

        {/* Examples List */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 min-h-0">
          <h4 className="text-sm font-semibold text-foreground/90 shrink-0">
            Select one of the 3 examples below:
          </h4>
          <div className="space-y-3">
            {list.map((item, index) => {
              const exampleText = getExampleText(item.description);
              return (
                <div
                  key={index}
                  className="rounded-lg border border-border bg-card p-4 hover:border-border-hover transition-colors flex flex-col justify-between gap-3"
                  data-testid={`example-item-${index}`}
                >
                  <div>
                    <h5 className="text-xs font-semibold text-foreground">
                      {item.title}
                    </h5>
                    {Array.isArray(item.description) ? (
                      <ul className="list-disc list-inside space-y-1 mt-1.5 text-xs text-muted-foreground">
                        {item.description.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="pl-1 -indent-5 ml-5 list-item text-muted-foreground leading-relaxed"
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed whitespace-pre-line">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 justify-end pt-1 border-t border-border/30">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyExample(exampleText, index)}
                      className="h-8 px-3 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                      title="Copy to clipboard"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-green-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUseExample(exampleText)}
                      className="h-8 px-3 text-xs gap-1.5 bg-primary/5 hover:bg-primary/10 hover:text-primary border-primary/20 text-primary"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Use Example
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="shrink-0 pt-4 border-t mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            id="close-examples-dialog"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
