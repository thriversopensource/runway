import type { Types } from 'mongoose';
import { POSITION_STEP, type Status } from '../models/constants.ts';
import { TaskModel } from '../models/task.model.ts';

const MIN_GAP = 0.001;

/** Position that places a card at the top of a column (1000 when the column is empty). */
export async function topOfColumn(projectId: Types.ObjectId, status: Status): Promise<number> {
  const first = await TaskModel.findOne({ projectId, status }).sort({ position: 1 }).select('position').lean();
  return first ? first.position - POSITION_STEP : POSITION_STEP;
}

/**
 * Repeatedly dropping cards into the same gap halves it each time until neighbours collide.
 * When that is about to happen, re-space the whole column. Returns true if it was re-spaced.
 */
export async function respaceIfCrowded(
  projectId: Types.ObjectId,
  status: Status,
  position: number,
): Promise<boolean> {
  const nearby = await TaskModel.countDocuments({
    projectId,
    status,
    position: { $gt: position - MIN_GAP, $lt: position + MIN_GAP },
  });
  if (nearby < 2) return false;

  const column = await TaskModel.find({ projectId, status }).sort({ position: 1, _id: 1 }).select('_id').lean();
  await TaskModel.bulkWrite(
    column.map((task, index) => ({
      updateOne: { filter: { _id: task._id }, update: { $set: { position: (index + 1) * POSITION_STEP } } },
    })),
  );
  return true;
}
