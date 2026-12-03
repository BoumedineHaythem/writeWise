import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { HttpError, parseBody } from '../errors.js';
import { hashPassword, verifyPassword, createToken, revokeToken, requireAuth, publicUser } from '../auth.js';

const router = Router();

const email = z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254);

const SignupSchema = z
  .object({
    name: z.string().trim().min(1, 'Your name is required.').max(80),
    email,
    password: z.string().min(8, 'Password must be at least 8 characters.').max(200),
    ageGroup: z.enum(['15-or-older', 'under-15'], { message: 'Please tell us your age group.' }),
    // the learner confirms they know their writing is sent to an AI service to be marked
    aiConsent: z.literal(true, { message: 'Please confirm you understand how your writing is marked.' }),
    parentEmail: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(254).optional().or(z.literal('')),
    parentConsent: z.boolean().optional(),
  })
  // Under 15 (France: CNIL), a parent or guardian must agree.
  .superRefine((v, ctx) => {
    if (v.ageGroup !== 'under-15') return;
    if (!v.parentEmail) ctx.addIssue({ code: 'custom', path: ['parentEmail'], message: 'A parent or guardian’s email is needed.' });
    else if (v.parentEmail === v.email) ctx.addIssue({ code: 'custom', path: ['parentEmail'], message: 'Use your parent or guardian’s own email.' });
    if (v.parentConsent !== true) ctx.addIssue({ code: 'custom', path: ['parentConsent'], message: 'Your parent or guardian needs to agree.' });
  });

const LoginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required.').max(200),
});

const UpdateMeSchema = z.object({
  name: z.string().trim().min(1, 'Your name is required.').max(80).optional(),
  weeklyGoal: z.number().int().min(1).max(21).optional(),
  // onboarding
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  goal: z.enum(['school', 'work', 'exam', 'confidence']).optional(),
  onboarded: z.literal(true).optional(),
});

router.post('/auth/signup', (req, res) => {
  const body = parseBody(SignupSchema, req.body);
  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(body.email);
  if (exists) throw new HttpError(409, 'An account with this email already exists.', { fields: { email: 'This email is already registered. Try logging in.' } });
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, age_group, parent_email, consented_at)
       VALUES (?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`
    )
    .run(body.name, body.email, hashPassword(body.password), body.ageGroup, body.ageGroup === 'under-15' ? body.parentEmail : null);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(lastInsertRowid);
  res.status(201).json({ token: createToken(user.id), user: publicUser(user) });
});

router.post('/auth/login', (req, res) => {
  const body = parseBody(LoginSchema, req.body);
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(body.email);
  if (!user || !verifyPassword(body.password, user.password_hash)) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  res.json({ token: createToken(user.id), user: publicUser(user) });
});

router.post('/auth/logout', requireAuth, (req, res) => {
  revokeToken(req.token);
  res.status(204).end();
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.patch('/me', requireAuth, (req, res) => {
  const body = parseBody(UpdateMeSchema, req.body);
  if (body.name !== undefined) db.prepare('UPDATE users SET name = ? WHERE id = ?').run(body.name, req.user.id);
  if (body.weeklyGoal !== undefined) db.prepare('UPDATE users SET weekly_goal = ? WHERE id = ?').run(body.weeklyGoal, req.user.id);
  if (body.level !== undefined) db.prepare('UPDATE users SET level = ? WHERE id = ?').run(body.level, req.user.id);
  if (body.goal !== undefined) db.prepare('UPDATE users SET goal = ? WHERE id = ?').run(body.goal, req.user.id);
  if (body.onboarded) {
    db.prepare("UPDATE users SET onboarded_at = COALESCE(onboarded_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?").run(req.user.id);
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user) });
});

router.delete('/me', requireAuth, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
  res.status(204).end();
});

export default router;
