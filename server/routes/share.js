import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { HttpError, parseBody } from '../errors.js';

/**
 * Share one piece with a teacher or study partner (automated feedback works best with teacher support).
 * The learner creates a private link; anyone with it can read the piece and its feedback and leave a comment.
 * The learner can turn the link off at any time.
 */
const router = Router();

function ownedSession(req) {
  const row = db.prepare('SELECT * FROM writing_sessions WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!row) throw new HttpError(404, 'Session not found.');
  return row;
}

export function shareInfo(sessionId) {
  const share = db.prepare('SELECT token, created_at FROM session_shares WHERE session_id = ?').get(sessionId);
  const comments = db
    .prepare('SELECT id, name, text, created_at FROM share_comments WHERE session_id = ? ORDER BY created_at, id')
    .all(sessionId)
    .map((c) => ({ id: c.id, name: c.name, text: c.text, createdAt: c.created_at }));
  return { share: share ? { token: share.token, createdAt: share.created_at } : null, teacherComments: comments };
}

router.post('/sessions/:id/share', requireAuth, (req, res) => {
  const row = ownedSession(req);
  const existing = db.prepare('SELECT token FROM session_shares WHERE session_id = ?').get(row.id);
  if (!existing) {
    db.prepare('INSERT INTO session_shares (token, session_id) VALUES (?, ?)').run(crypto.randomBytes(18).toString('base64url'), row.id);
  }
  res.json(shareInfo(row.id));
});

router.delete('/sessions/:id/share', requireAuth, (req, res) => {
  const row = ownedSession(req);
  db.prepare('DELETE FROM session_shares WHERE session_id = ?').run(row.id);
  res.json(shareInfo(row.id));
});

function sharedRow(token) {
  const row = db
    .prepare(
      `SELECT s.*, u.name AS author FROM session_shares sh
       JOIN writing_sessions s ON s.id = sh.session_id
       JOIN users u ON u.id = s.user_id
       WHERE sh.token = ?`
    )
    .get(String(token));
  if (!row) throw new HttpError(404, 'This link has been turned off or does not exist.');
  return row;
}

// Public: no login. Only what a reader needs; the learner's first name, never their email.
router.get('/shared/:token', (req, res) => {
  const row = sharedRow(req.params.token);
  const fb = JSON.parse(row.feedback_json);
  res.json({
    piece: {
      prompt: row.prompt,
      text: row.text,
      wordCount: row.word_count,
      createdAt: row.created_at,
      author: String(row.author).trim().split(/\s+/)[0],
      feedback: {
        source: fb.source,
        overallComment: fb.overallComment,
        strengths: fb.strengths || [],
        observations: fb.observations || [],
        corrections: fb.corrections || [],
        nextStep: fb.nextStep,
        improvedVersion: fb.improvedVersion || null,
      },
      revision: row.revision_json ? JSON.parse(row.revision_json) : null,
    },
    comments: shareInfo(row.id).teacherComments,
  });
});

// Small limiter for the public comment form.
const recent = new Map();
function limit(key, max = 10, windowMs = 60 * 60000) {
  const now = Date.now();
  const list = (recent.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new HttpError(429, 'Too many comments from here. Please try again later.');
  list.push(now);
  recent.set(key, list);
}

const CommentSchema = z.object({
  name: z.string().trim().min(1, 'Please add your name.').max(60),
  text: z.string().trim().min(1, 'Please write a comment.').max(1500),
});

router.post('/shared/:token/comments', (req, res) => {
  const row = sharedRow(req.params.token);
  const body = parseBody(CommentSchema, req.body);
  limit(`${req.ip}:${row.id}`);
  db.prepare('INSERT INTO share_comments (session_id, name, text) VALUES (?, ?, ?)').run(row.id, body.name, body.text);
  res.status(201).json({ comments: shareInfo(row.id).teacherComments });
});

export default router;
