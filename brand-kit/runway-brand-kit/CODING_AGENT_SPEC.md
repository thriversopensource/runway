# Runway — Coding Agent UI & Architecture Specification (Core MVP)

Use this document alongside `design-tokens/tokens.css`, `design-tokens/tokens.json`, `design-tokens/tailwind.config.js`, and `ui-design/index.html` to implement Runway's Core MVP faithfully.

---

## 1. Visual Direction & Theme System
Runway pairs **quiet architectural luxury** with **developer speed**. Avoid loud gradients, visual clutter, or heavy drop shadows.

- **Light Mode (Default Editorial Workspace):** Warm Ivory canvas (`#F9F9F7`), Soft Warm Sidebar (`#F2F2EE`), Pure White cards (`#FFFFFF`), Midnight Obsidian typography (`#0B101D`), and Runway Cobalt primary actions (`#203979`).
- **Dark Mode (Developer Focus Mode):** Obsidian Canvas (`#090D18`), Deep Midnight Sidebar (`#0D1323`), Elevated Slate-Navy cards (`#111A2E`), Crisp Off-White text (`#F4F6FA`), and Horizon Sky accents (`#5D99E1`).
- **Theme Switching:** Toggle `data-theme="light"` / `data-theme="dark"` on `<html>`. Persist choice in `localStorage` and respect `prefers-color-scheme` on first visit.

---

## 2. Typography Stack
Import Google Fonts (or self-host via `@fontsource`):
- **Display / Headings / Wordmark:** `Plus Jakarta Sans` (Weights `600`, `700`, tight tracking `-0.02em` to `-0.03em`)
- **UI Body / Forms / Tables:** `Inter` (Weights `400`, `500`, `600`)
- **Ticket IDs / Code Blocks / Shortcuts:** `JetBrains Mono` (Weights `400`, `500`, `600`)

---

## 3. Application Shell Geometry
```text
┌──────────────┬─────────────────────────────────────────────────────────┐
│   Sidebar    │ Top Bar (56px): Breadcrumb | Board/List Toggle | Cmd+K │
│   (248px)    ├─────────────────────────────────────────────────────────┤
│              │ Filter Bar (48px): Search, Priority, Label, Assignee   │
│ • Logo       ├─────────────────────────────────────────────────────────┤
│ • Workspace  │                                                         │
│ • Nav Links  │  Main Canvas: Kanban Board (5 cols x 300px)             │
│ • Quick Filt │               OR Dense List View Table                  │
│ • Theme Btn  │               OR Workspaces & RBAC Settings             │
│ • User Chip  │                                                         │
└──────────────┴─────────────────────────────────────────────────────────┘
                 Slide-Over Task Detail Drawer (540px, right-anchored)
```

---

## 4. Core MVP Feature Requirements & UI Contracts

### 4.1 Task CRUD with Markdown Support
- **Fields:** `id`, `ticket_number` (formatted `<KEY>-<N>`, e.g., `RWY-104`), `title`, `description` (Markdown), `status` (`backlog | todo | in_progress | in_review | done`), `priority` (`P0 | P1 | P2 | P3`), `assignee_id`, `due_date`, `labels[]` (`bug | feature | tech-debt | security`).
- **Task Detail Drawer (`540px` right slide-over):**
  - Header: Monospace Ticket ID, live Priority pill, Delete action (Admin only), Close (`Esc`).
  - Metadata Grid (2×2): Status, Priority, Assignee, Due Date inline dropdowns/inputs that persist immediately (`PATCH /api/v1/tasks/:id`).
  - Markdown Description: Render headings, bullet lists, inline `code`, and dark fenced code blocks (`background: #0D1426`, `JetBrains Mono 12px`). Always sanitize HTML (e.g., `DOMPurify` + `marked` or `react-markdown` with `rehype-sanitize`). Provide an `Edit Markdown` toggle with monospace textarea.

### 4.2 Kanban Board & List View
- **Kanban Columns (Fixed MVP Order):**
  1. `Backlog` (`#8E98A8`)
  2. `To Do` (`#576E98`)
  3. `In Progress` (`#5D99E1`)
  4. `In Review` (`#D97706`)
  5. `Done` (`#16A34A`)
- **Card Anatomy:** Top row (`ticket_id` left, `priority` pill right) -> `title` (2-line clamp, 13.5px weight 600) -> Footer (`labels[]` left, `due_date` + `22px` circular assignee avatar right).
- **Drag-and-Drop:** Optimistically update card status on drop, highlight target column with `border-color: var(--border-focus)` and `background: var(--accent-soft)`, rollback cleanly on API error.
- **List View:** Dense table (`ID`, `Title`, `Status`, `Priority`, `Labels`, `Assignee`, `Due`) sharing the exact same filter state as the Kanban board.

### 4.3 Workspaces & Role-Based Access Control (RBAC)
- **Roles:**
  - `Admin`: Full CRUD on tasks, delete tasks, invite/remove members, assign roles, edit workspace metadata.
  - `Member`: View workspace, create/edit/move tasks and Markdown descriptions. Cannot delete tasks or manage roles.
  - `Viewer`: Read-only access across board, list, and task details. Hide `+ New Task`, drag handles, and `Edit Markdown` controls in UI AND enforce `403 Forbidden` on backend routes.
- **Auth Screen (`ui-design/auth-screens.html`):** Split-screen layout with Midnight-Cobalt architectural brand pane on left and crisp centered sign-in card on right.

### 4.4 Instant Search & Filtering
- **Filter Bar:** Live text search (`title` + `ticket_number`) combined with `Priority`, `Label`, and `Assignee` selects plus one-click `Reset`.
- **Quick Filters (Sidebar):** `All Open Issues`, `My Open Bugs`, `P0 Critical`, `In Review`.
- **Command Search Modal (`Cmd/Ctrl + K`):** Keyboard-accessible centered modal searching across IDs, titles, labels, and assignees, opening the selected task's detail drawer directly.

---

## 5. Logo Asset Usage Rules
- **Light UI Sidebar / Header:** Use `logos/png/runway-icon-mark-transparent.png` (or `logos/svg/runway-icon.svg`) at `28px × 28px` alongside `Runway` in `Plus Jakarta Sans Bold`.
- **Dark UI Sidebar / Auth / App Tile:** Use `logos/png/runway-icon-app-tile-dark.png` (or `logos/svg/runway-lockup-dark.svg`).
- **Favicons & Metadata:** Copy everything inside `logos/favicons/` into your web root (`public/`), and reference `logos/png/runway-og-social-card.png` in `<meta property="og:image">`.
