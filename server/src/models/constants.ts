export const ROLES = ['Admin', 'Member', 'Viewer'] as const;
export type Role = (typeof ROLES)[number];

export const STATUSES = ['backlog', 'todo', 'in_progress', 'in_review', 'done'] as const;
export type Status = (typeof STATUSES)[number];

export const PRIORITIES = ['P0', 'P1', 'P2', 'P3'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const LABELS = ['bug', 'feature', 'tech-debt', 'security'] as const;
export type Label = (typeof LABELS)[number];

/** Names of the avatar colour tokens; the client maps them to CSS classes. */
export const AVATAR_COLORS = ['cobalt', 'sky', 'indigo', 'emerald', 'amber'] as const;
export type AvatarColor = (typeof AVATAR_COLORS)[number];

/** Gap left between neighbouring cards so a card can be dropped between them. */
export const POSITION_STEP = 1000;
