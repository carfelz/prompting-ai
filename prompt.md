# Context Engineering in Practice — Submission

## Project

Built a web tool for generating prompts that follow the **RTCE framework** (Role, Task, Context, Expectation). Stack: React + TypeScript + Vite + Shadcn UI + Tailwind, calling the Anthropic API directly from the browser, using the Context API for shared state and localStorage for persistence.

The session ran across roughly five major prompts plus follow-up exchanges, with one mid-session direction change (a fresh session) when I moved from building the core form to adding a help/examples feature.

---

## 1. Context Management Prompts

### Prompt A — Establishing the context anchor at session start
**Strategy:** Establishing context anchors at session start
**Mode:** Proactive

> Role: Senior Software Engineer
>
> Task: Create a web application that includes the following:
> - A form with 4 inputs: Role, Task, Context, Expectation
> - A button that generates a prompt using the RTCE framework
> - A text area that displays the generated prompt
> - A button that copies the generated prompt to the clipboard
> - When I click "generate prompt", call the Anthropic API using Sonnet 4.6
>
> Context: Creating prompts that adhere to the RTCE framework can be hard and time-consuming. This tool should help me create better prompts that yield better results when used with AI models.
>
> Expectation:
> - Monorepo using React. Use the Context API for shared state. Use localStorage to persist state. No backend or database.
> - Shadcn UI + Tailwind CSS for styling
> - Vite as the build tool
> - TypeScript for type safety
> - Smart Component architecture; styling isolated per component via Tailwind utilities; no inline styles or CSS-in-JS
> - Error handling at each level of the application
> - **pnpm as the package manager**
> - Clean Code and SOLID standards

This prompt front-loaded the anchors (stack, package manager, architecture, styling rules, state-management approach) that every later exchange was supposed to reference. Proactive — I committed all the constraints up front rather than letting them emerge as the AI made guesses.

---

### Prompt B — Narrowly scoped correction (no re-paste of the full spec)
**Strategy:** Using targeted scope instead of loading entire files
**Mode:** Reactive (staleness signal — see Section 2)

> Use pnpm for all package management operations. Avoid using yarn or npm.

When the AI drifted to `yarn`, I did **not** re-paste the original architecture spec. I sent the AI the single rule it had violated. This kept the corrective context tight rather than re-flooding the window with already-known information.

---

### Prompt C — Targeted external-doc scope instead of dumping the API client
**Strategy:** Using targeted scope instead of loading entire files
**Mode:** Reactive

> The API request is failing due to CORS errors. Check Anthropic documentation on the correct way to make requests from a local setup (localhost).

Rather than paste the full API client file or re-state the whole API contract, I pointed the AI at one specific question (CORS from localhost) and let it consult the right source. This kept the diagnosis narrow.

---

### Prompt D — Fresh session for a new phase
**Strategy:** Starting a fresh session when switching to a new task
**Mode:** Proactive

> *(Opened a new conversation — cleared the previous session memory)*
>
> Role: Senior software developer
>
> Task:
> - Add examples on how to use the tool
> - Add a "Show Examples" button before each input that opens a modal
> - The modal should have a close button
> - The modal content should be a list of 3 examples specific to that input (Role / Task / Context / Expectation)
>
> Context: While using this tool, users may need help understanding what to put in each field. Some may not know what RTCE means, so include an explanation in the examples.
>
> Expectation:
> - A new "Show Examples" button before each input
> - Unit tests for the buttons and modal functionality

The previous session had accumulated unrelated debugging history (the pnpm correction, the API format fix, the CORS fix). None of it was relevant to a pure UI-feature task. Proactive — I anticipated that the stale debugging history would dilute focus and risk pulling the AI back into "fix mode" instead of "build mode."

---

## 2. Prompts Where I Spotted Staleness

### Staleness Prompt 1 — Package-manager drift
**Signal observed:** The AI began producing `yarn add` commands and referencing a `yarn.lock` file, despite the opening prompt explicitly stating "Use pnpm as the package manager." This is the **"output contradicts an earlier instruction"** signal — the model had silently dropped a hard constraint from the original anchor.

> Use pnpm for all package management operations. Avoid using yarn or npm.

---

### Staleness Prompt 2 — Generic HTTP pattern instead of the current Anthropic format
**Signal observed:** The AI produced an API call using a generic HTTP-client pattern — no `x-api-key` header, no `anthropic-version` header, wrong body shape. This is the **"noticeably more generic output than expected"** signal. Despite the entire project being explicitly built around the Anthropic API, the model fell back to a generic fetch template from its training distribution instead of the actual Anthropic spec.

> Role: Senior software developer
>
> Task: Update the Anthropic API call to use the following format:
>
> ```bash
> curl https://api.anthropic.com/v1/messages \
>   --header "x-api-key: <YOUR_API_KEY>" \
>   --header "anthropic-version: 2023-06-01" \
>   --header "content-type: application/json" \
>   --data '{
>     "model": "claude-sonnet-4-6",
>     "max_tokens": 1024,
>     "messages": [
>       {"role": "user", "content": "Hello, world"}
>     ]
>   }'
> ```
>
> Context: The current implementation uses an incorrect API request and does not include the headers Anthropic expects.
>
> Expectation:
> - API request uses the headers and format required by Anthropic
> - Updated unit tests reflecting the change

---

## 3. Prompt Where I Excluded Context

**What I excluded:** When I opened the fresh session for the Examples-modal feature (Prompt D), I deliberately left out the prior session's debugging history: the pnpm/yarn correction, the Anthropic API format fix, and the CORS header fix. I also did not re-paste the full original architecture spec — only the constraints relevant to building a modal.

**Why it fell below the "Important" tier:** Those prior exchanges were **Useful** (they explained how the project arrived at its current state) but not **Important** or **Critical** to the new task. The Examples-modal feature touches React components, props, and local component state — it does not touch the API client, the build tooling, or the package manager. Carrying that history forward would have spent tokens on context the AI did not need and risked pulling it back into debugging mode instead of feature mode. The architectural anchors that actually mattered for the new task (Shadcn modal components, Tailwind utilities, Smart Component pattern, unit tests) were re-asserted concisely without dragging the rest along.

> Role: Senior software developer
>
> Task: Add a "Show Examples" button before each input that opens a modal containing 3 examples for that input...
>
> *(No history of the previous CORS, API-format, or package-manager corrections included.)*

---

## 4. Reflection

I would log staleness signals in real time instead of reconstructing them afterward — when I went back through the session to write this up, I had to infer which corrections counted as staleness drift versus which were just initial mistakes, and that distinction is much sharper when written down the moment it happens.