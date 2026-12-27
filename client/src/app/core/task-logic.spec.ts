import { matchesFilters, NO_FILTERS, positionForDrop } from './task-logic';
import type { Task } from './models';

const task = (id: string, position: number, overrides: Partial<Task> = {}): Task => ({
  id,
  projectId: 'p',
  ticketKey: `RWY-${id}`,
  title: `Task ${id}`,
  description: '',
  status: 'todo',
  priority: 'P2',
  labels: [],
  assigneeId: null,
  dueDate: null,
  position,
  createdBy: 'u',
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

describe('positionForDrop', () => {
  const [a, b, c] = [task('1', 1000), task('2', 2000), task('3', 3000)] as const;
  const column = [a, b, c];

  it('starts an empty column at 1000', () => {
    expect(positionForDrop([], [], 0)).toBe(1000);
  });
  it('places cards at the top, middle and bottom', () => {
    expect(positionForDrop(column, column, 0)).toBe(0);
    expect(positionForDrop(column, column, 1)).toBe(1500);
    expect(positionForDrop(column, column, 3)).toBe(4000);
  });
  it('stays next to the visible neighbour when a filter hides cards', () => {
    expect(positionForDrop([a, c], column, 1)).toBe(1500);
    expect(positionForDrop([c], column, 0)).toBe(2500);
  });
  it('goes to the top when every card in the column is hidden', () => {
    expect(positionForDrop([], column, 0)).toBe(0);
  });
});

describe('matchesFilters', () => {
  const bug = task('104', 1, { title: 'Fix login', labels: ['bug'], priority: 'P0', assigneeId: 'u1' });
  const matches = (filters: Partial<typeof NO_FILTERS>) => matchesFilters(bug, { ...NO_FILTERS, ...filters }, 'Maya Kapoor');

  it('searches ticket key, title, labels and assignee, ignoring case', () => {
    for (const q of ['rwy-104', 'LOGIN', 'bug', 'maya', 'fix kapoor', '  ']) expect(matches({ q })).toBe(true);
    expect(matches({ q: 'payments' })).toBe(false);
  });
  it('combines every filter', () => {
    expect(matches({ priority: 'P0', label: 'bug', assigneeId: 'u1', scope: 'open' })).toBe(true);
    expect(matches({ priority: 'P0', label: 'feature' })).toBe(false);
    expect(matches({ scope: 'done' })).toBe(false);
  });
});
