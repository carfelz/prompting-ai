# RTCE Prompt Generator

A web application that helps users create effective prompts using the **RTCE Framework** (Role, Task, Context, Expectation), refined by Anthropic's Claude AI.

## Features

- **RTCE Form**: Four structured input fields (Role, Task, Context, Expectation)
- **AI-Powered Generation**: Uses Anthropic Claude Sonnet 4 to optimize your prompts
- **Copy to Clipboard**: One-click copy of generated prompts
- **Persistent State**: Form data saved to localStorage across sessions
- **BYOK (Bring Your Own Key)**: Securely enter your own Anthropic API key
- **Dark Mode**: Sleek dark theme by default
- **Responsive Design**: Works on desktop and mobile

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 + TypeScript 6 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 + Shadcn UI |
| State Management | React Context API |
| Persistence | localStorage |
| AI Provider | Anthropic Claude API (browser-direct) |
| Testing | Vitest + React Testing Library |
| Package Manager | pnpm |

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 10+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd prompting-ai

# Install dependencies
pnpm install
```

### Running the Development Server

```bash
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Setting Up Your API Key

1. Click the ⚙️ settings icon in the top-right corner
2. Enter your Anthropic API key (starts with `sk-ant-`)
3. Click "Save Key"

> **Note**: Your API key is stored in localStorage with basic obfuscation. Do not use this on shared or public computers.

### Running Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode
pnpm test:watch
```

### Linting

```bash
pnpm lint
```

### Building for Production

```bash
pnpm build
```

### Preview Production Build

```bash
pnpm preview
```

## Project Structure

```
src/
├── __tests__/                  # Integration tests
├── components/
│   ├── apiKeyDialog/           # API key settings dialog
│   ├── header/                 # App header with branding
│   ├── promptForm/             # RTCE form with generate button
│   ├── promptOutput/           # Generated prompt display + copy
│   └── ui/                     # Shadcn UI primitives
├── context/
│   └── promptContext.tsx        # Global state (React Context + useReducer)
├── services/
│   ├── anthropicService.ts     # Anthropic Claude API integration
│   └── localStorageService.ts  # Type-safe localStorage operations
├── test/
│   └── setup.ts                # Vitest setup (jest-dom matchers)
├── types/
│   ├── anthropicTypes.ts       # Anthropic API request/response types
│   └── rtceTypes.ts            # RTCE form data & app state types
├── App.tsx                     # Root component with providers
├── index.css                   # Tailwind CSS + Shadcn theme tokens
└── main.tsx                    # React entry point
```

## Dependencies

### Production
- `react`, `react-dom` — UI framework
- `@base-ui/react` — Headless UI primitives (used by Shadcn)
- `@fontsource-variable/geist` — Geist font family
- `class-variance-authority` — Component variant system
- `clsx`, `tailwind-merge` — Tailwind class merging utilities
- `lucide-react` — Icon library
- `sonner` — Toast notifications
- `shadcn` — UI component CLI
- `tw-animate-css` — Tailwind animation utilities

### Development
- `typescript` — Type safety
- `vite`, `@vitejs/plugin-react` — Build tooling
- `tailwindcss`, `@tailwindcss/vite` — Styling
- `eslint`, `typescript-eslint` — Linting
- `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` — Testing

## License

Private project.
