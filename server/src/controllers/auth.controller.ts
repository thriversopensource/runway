import bcrypt from 'bcryptjs';
import type { RequestHandler } from 'express';
import { z } from 'zod';
import { currentUser } from '../middleware/auth.ts';
import { AVATAR_COLORS } from '../models/constants.ts';
import { UserModel } from '../models/user.model.ts';
import { conflict, HttpError } from '../utils/http-error.ts';
import { toUserDto } from '../utils/serializers.ts';
import { signToken } from '../utils/tokens.ts';

export const BCRYPT_ROUNDS = 12;

const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address.'));

export const registerSchema = z.strictObject({
  name: z.string().trim().min(1, 'Enter your name.').max(80),
  email,
  password: z
    .string()
    .min(8, 'Use at least 8 characters for the password.')
    // bcrypt ignores everything after 72 bytes.
    .refine((value) => Buffer.byteLength(value) <= 72, 'Use a password of at most 72 bytes.'),
});

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Enter your password.').max(200),
});

// Compared against when the email is unknown, so response time does not reveal who has an account.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', BCRYPT_ROUNDS);

export const register: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body as z.infer<typeof registerSchema>;
  const taken = () => conflict('EMAIL_TAKEN', 'An account with this email already exists.');
  if (await UserModel.exists({ email })) throw taken();

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)] ?? 'cobalt';
  const user = await UserModel.create({ name, email, passwordHash, avatarColor }).catch((err: unknown) => {
    throw (err as { code?: unknown }).code === 11000 ? taken() : err;
  });
  res.status(201).json({ token: signToken(user.id), user: toUserDto(user) });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const user = await UserModel.findOne({ email }).select('+passwordHash');
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  res.json({ token: signToken(user.id), user: toUserDto(user) });
};

export const getMe: RequestHandler = (req, res) => {
  res.json({ user: toUserDto(currentUser(req)) });
};
