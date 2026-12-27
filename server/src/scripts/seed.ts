import bcrypt from 'bcryptjs';
import type { Types } from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.ts';
import { env } from '../config/env.ts';
import { BCRYPT_ROUNDS } from '../controllers/auth.controller.ts';
import { POSITION_STEP, type Status } from '../models/constants.ts';
import { ProjectModel } from '../models/project.model.ts';
import { TaskModel } from '../models/task.model.ts';
import { UserModel } from '../models/user.model.ts';
import { seedProjects, seedTasks, seedUsers } from './seed-data.ts';

/**
 * Safe to run repeatedly: it only adds what is missing and never overwrites edits made in the app.
 */
async function seed(): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('Refusing to create demo accounts with a shared password while NODE_ENV=production.');
  }
  if (!env.SEED_PASSWORD) throw new Error('Set SEED_PASSWORD in server/.env (see .env.example).');

  await connectDatabase();
  await Promise.all([UserModel.init(), ProjectModel.init(), TaskModel.init()]);

  const passwordHash = await bcrypt.hash(env.SEED_PASSWORD, BCRYPT_ROUNDS);
  const userIds = new Map<string, Types.ObjectId>();
  for (const { email, ...rest } of seedUsers) {
    const user = await UserModel.findOneAndUpdate(
      { email },
      { $setOnInsert: { ...rest, passwordHash } },
      { upsert: true, returnDocument: 'after' },
    );
    userIds.set(email, user._id);
  }
  const idOf = (email: string): Types.ObjectId => {
    const id = userIds.get(email);
    if (!id) throw new Error(`No seed user ${email}`);
    return id;
  };

  const projectIds = new Map<string, Types.ObjectId>();
  for (const { key, name, members } of seedProjects) {
    const project = await ProjectModel.findOneAndUpdate(
      { key },
      {
        $setOnInsert: {
          name,
          members: Object.entries(members).map(([email, role]) => ({ userId: idOf(email), role, joinedAt: new Date() })),
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
    if (!project.members.some((member) => member.userId.equals(idOf('sathi@runway.dev')))) {
      throw new Error(`Workspace ${key} already exists and is not the demo one. Nothing was added to it.`);
    }
    projectIds.set(key, project._id);
  }

  const projectId = projectIds.get('RWY');
  if (!projectId) throw new Error('The RWY workspace is missing from the seed data.');
  const columnSizes = new Map<Status, number>();
  let added = 0;
  for (const { ticketKey, assignee, ...fields } of seedTasks) {
    const row = (columnSizes.get(fields.status) ?? 0) + 1;
    columnSizes.set(fields.status, row);
    const { upsertedCount } = await TaskModel.updateOne(
      { projectId, ticketKey },
      {
        $setOnInsert: {
          ...fields,
          assigneeId: idOf(assignee),
          position: row * POSITION_STEP,
          createdBy: idOf('sathi@runway.dev'),
        },
      },
      { upsert: true },
    );
    added += upsertedCount;
  }
  const lastNumber = Math.max(...seedTasks.map((task) => Number(task.ticketKey.split('-')[1])));
  await ProjectModel.updateOne({ _id: projectId }, { $max: { taskCounter: lastNumber } });

  console.log(`Seed complete: ${added} task(s) added, ${seedTasks.length - added} already present.`);
  console.log('Demo accounts (password: SEED_PASSWORD in server/.env):');
  for (const user of seedUsers) {
    const role = seedProjects[0]?.members[user.email] ?? '-';
    console.log(`  ${role.padEnd(7)} ${user.email}`);
  }
}

try {
  await seed();
} catch (err) {
  console.error('Seed failed:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
