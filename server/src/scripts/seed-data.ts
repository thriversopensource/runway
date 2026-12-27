import type { AvatarColor, Label, Priority, Role, Status } from '../models/constants.ts';

export interface SeedUser {
  name: string;
  email: string;
  avatarColor: AvatarColor;
}

export interface SeedProject {
  key: string;
  name: string;
  members: Record<string, Role>;
}

export interface SeedTask {
  ticketKey: string;
  title: string;
  status: Status;
  priority: Priority;
  labels: Label[];
  assignee: string;
  dueDate: string;
  description: string;
}

export const seedUsers: SeedUser[] = [
  { name: 'Sathi', email: 'sathi@runway.dev', avatarColor: 'cobalt' },
  { name: 'Maya Kapoor', email: 'maya@runway.dev', avatarColor: 'sky' },
  { name: 'Arjun Rao', email: 'arjun@runway.dev', avatarColor: 'indigo' },
  { name: 'Liam Chen', email: 'liam@runway.dev', avatarColor: 'emerald' },
  { name: 'Elena Brooks', email: 'elena@runway.dev', avatarColor: 'amber' },
];

export const seedProjects: SeedProject[] = [
  {
    key: 'RWY',
    name: 'Core Platform',
    members: {
      'sathi@runway.dev': 'Admin',
      'maya@runway.dev': 'Admin',
      'arjun@runway.dev': 'Member',
      'liam@runway.dev': 'Member',
      'elena@runway.dev': 'Viewer',
    },
  },
  // Left empty to show the empty state and a different role per workspace.
  {
    key: 'API',
    name: 'Backend Services',
    members: { 'liam@runway.dev': 'Admin', 'sathi@runway.dev': 'Member', 'arjun@runway.dev': 'Viewer' },
  },
];

/** The ten RWY issues from brand-kit/runway-brand-kit/ui-design/index.html. */
export const seedTasks: SeedTask[] = [
  {
    ticketKey: 'RWY-101',
    title: 'Set up workspace-scoped RBAC route guards',
    status: 'in_progress',
    priority: 'P0',
    labels: ['security', 'feature'],
    assignee: 'sathi@runway.dev',
    dueDate: '2026-12-29',
    description: [
      '#### Objective',
      'Enforce `Admin`, `Member`, and `Viewer` permissions at the Express middleware layer.',
      '',
      '#### Middleware Signature',
      '```ts',
      'export function requireRole(allowed: Role[]) {',
      '  return (req: AuthRequest, res: Response, next: NextFunction) => {',
      '    if (!allowed.includes(req.workspaceMember.role)) {',
      '      return res.status(403).json({ error: "INSUFFICIENT_ROLE" });',
      '    }',
      '    next();',
      '  };',
      '}',
      '```',
      '- Verify 403 payload for Viewer POST/PATCH attempts',
      '- Add integration tests for cross-workspace isolation',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-102',
    title: 'Fix drag-and-drop column index drift on fast reorder',
    status: 'in_progress',
    priority: 'P1',
    labels: ['bug'],
    assignee: 'sathi@runway.dev',
    dueDate: '2026-12-30',
    description: [
      '#### Stack Trace',
      '```text',
      'TypeError: Cannot read properties of undefined (reading "position")',
      '  at reorderCard (boardStore.ts:84:19)',
      '  at onDropColumn (KanbanBoard.tsx:142:7)',
      '```',
      '#### Expected Behavior',
      'Dropping a card into an empty column should initialize `position = 1000` cleanly.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-103',
    title: 'Render fenced code blocks inside Task Detail Markdown',
    status: 'in_review',
    priority: 'P1',
    labels: ['feature'],
    assignee: 'maya@runway.dev',
    dueDate: '2026-12-28',
    description: [
      '#### Acceptance Criteria',
      '- Support triple-backtick code fences with monospace font (`JetBrains Mono`)',
      '- Sanitize raw HTML tags before rendering to prevent XSS',
      '- Preserve inline `code` chip contrast in both Light and Dark themes',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-104',
    title: 'Implement instant client-side filter + Cmd+K modal',
    status: 'in_review',
    priority: 'P2',
    labels: ['feature'],
    assignee: 'arjun@runway.dev',
    dueDate: '2026-12-31',
    description: [
      '#### Behavior',
      'Pressing `Cmd+K` or `Ctrl+K` opens the instant command modal filtering by ticket ID (`RWY-*`), title, priority, and labels with sub-30ms latency.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-105',
    title: 'Add PostgreSQL / MongoDB compound index on (project_id, status)',
    status: 'todo',
    priority: 'P2',
    labels: ['tech-debt'],
    assignee: 'liam@runway.dev',
    dueDate: '2027-01-03',
    description: [
      '#### Query Plan Note',
      '```sql',
      'CREATE INDEX idx_tasks_project_status ON tasks (project_id, status, priority);',
      '```',
      'Eliminates full collection scan when loading filtered boards.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-106',
    title: 'Patch expired JWT silent refresh race on parallel tabs',
    status: 'todo',
    priority: 'P0',
    labels: ['bug', 'security'],
    assignee: 'sathi@runway.dev',
    dueDate: '2026-12-29',
    description: [
      '#### Reproduction',
      'Open two tabs, let access token expire, and trigger board fetch simultaneously. Second refresh call currently invalidates the rotation family.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-107',
    title: 'Design empty state cards for new workspaces',
    status: 'backlog',
    priority: 'P3',
    labels: ['feature'],
    assignee: 'maya@runway.dev',
    dueDate: '2027-01-06',
    description: [
      '#### Notes',
      'Provide a calm, zero-clutter empty state with a single `+ Create First Task` button and quick keyboard hint.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-108',
    title: 'Normalize ticket_number auto-increment per project key',
    status: 'backlog',
    priority: 'P2',
    labels: ['tech-debt'],
    assignee: 'arjun@runway.dev',
    dueDate: '2027-01-08',
    description: [
      '#### Spec',
      'Ensure atomic counter increments per workspace key (`RWY-109`, `MOB-12`) without collisions under concurrent inserts.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-109',
    title: 'Ship Runway design tokens & dark mode CSS variables',
    status: 'done',
    priority: 'P1',
    labels: ['feature'],
    assignee: 'maya@runway.dev',
    dueDate: '2026-12-26',
    description: [
      '#### Delivered',
      'Exported `tokens.json`, `tokens.css`, and `tailwind.config.js` mapped directly to the approved Runway logo palette.',
    ].join('\n'),
  },
  {
    ticketKey: 'RWY-110',
    title: 'Bootstrap REST API CRUD endpoints for /api/v1/tasks',
    status: 'done',
    priority: 'P1',
    labels: ['feature'],
    assignee: 'liam@runway.dev',
    dueDate: '2026-12-25',
    description: [
      '#### Endpoints Live',
      '- `GET /api/v1/projects/:key/tasks`',
      '- `POST /api/v1/projects/:key/tasks`',
      '- `PATCH /api/v1/tasks/:id`',
      '- `DELETE /api/v1/tasks/:id`',
    ].join('\n'),
  },
];
