# Runway — Complete Brand Kit & Full UI Design System

Everything your engineering team and coding agent need to ship **Runway** (Core MVP) with a refined, cohesive visual identity anchored around the approved Runway ribbon monogram.

## Quick Preview (Zero Build Step)
Unzip this archive and open any of the interactive HTML files directly in your browser:
1. **`ui-design/index.html`** — Complete interactive Core MVP prototype (Light & Dark mode toggle, drag-and-drop Kanban board, List view, Markdown + code block Task Detail drawer, Create Task modal, `Cmd/Ctrl + K` instant search, and Workspaces & RBAC settings).
2. **`ui-design/component-library.html`** — Interactive UI Component Kit with click-to-copy color swatches, typography scale, buttons, priority pills (`P0`–`P3`), label badges, cards, inputs, and code blocks.
3. **`ui-design/auth-screens.html`** — Split-screen Login / Workspace Onboarding screen.
4. **`brand-book/Runway-Brand-and-UI-Guidelines.pdf`** — Print-ready Brand Book & UI Specification PDF.

## Package Contents

```text
runway-brand-kit/
├── README.md                                # This quick-start guide
├── CODING_AGENT_SPEC.md                     # Prompt-ready implementation blueprint for your coding agent
├── brand-book/
│   └── Runway-Brand-and-UI-Guidelines.pdf   # Visual Brand Book & UI Design Guidelines
├── logos/
│   ├── png/                                 # Approved full lockup, transparent cutouts, dark/light app tiles, OG card
│   ├── favicons/                            # favicon.ico, 16/32/180/192/512 PNGs, site.webmanifest
│   └── svg/                                 # Vector icon and horizontal light/dark navbar lockups
├── design-tokens/
│   ├── tokens.json                          # W3C design tokens (Light + Dark mode, priority, status, typography)
│   ├── tokens.css                           # Drop-in CSS custom properties
│   └── tailwind.config.js                   # Tailwind CSS theme extension
└── ui-design/
    ├── index.html                           # Interactive Core MVP App Prototype
    ├── component-library.html               # UI Component Kit Showcase
    ├── auth-screens.html                    # Auth / Login Screen
    └── styles/runway-ui.css                 # Production token-driven stylesheet
```

## Handing Off to Your Coding Agent
Drop `CODING_AGENT_SPEC.md`, `design-tokens/tokens.css`, `design-tokens/tailwind.config.js`, and `ui-design/index.html` into your repository root (or docs folder) and instruct your coding agent:
> *"Implement the Runway Core MVP frontend using the exact design tokens in `design-tokens/tokens.css` (or `tailwind.config.js`), matching the layout geometry, typography, Light/Dark themes, and component specs defined in `CODING_AGENT_SPEC.md` and `ui-design/index.html`."*
