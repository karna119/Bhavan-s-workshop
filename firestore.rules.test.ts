import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * Security Rules Invariant Simulator
 * Verifies the "Dirty Dozen" adversarial payloads against the same invariant rules
 * enforced by firestore.rules.
 */

interface AuthCtx {
  uid: string;
  email: string;
  emailVerified: boolean;
  role: 'student' | 'trainer' | 'writer' | 'admin';
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
const BOOTSTRAP_ADMIN = 'karunakar.pothuganti@gmail.com';

function canCreateUser(auth: AuthCtx | null, userId: string, data: Record<string, unknown>, serverNow: number): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (!VALID_ID_RE.test(userId) || userId.length > 128) return false;
  if (auth.uid !== userId) return false;
  const required = ['uid', 'email', 'displayName', 'role', 'createdAt', 'updatedAt'];
  const keys = Object.keys(data);
  if (!required.every((k) => keys.includes(k)) || !keys.every((k) => required.includes(k))) return false;
  if (data.uid !== userId) return false;
  if (data.createdAt !== serverNow || data.updatedAt !== serverNow) return false;
  if (data.role !== 'student' && auth.email !== BOOTSTRAP_ADMIN) return false;
  return true;
}

function canCreateCapstone(auth: AuthCtx | null, id: string, data: Record<string, unknown>, serverNow: number): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (!VALID_ID_RE.test(id) || id.length > 128) return false;
  const required = [
    'uid', 'authorName', 'projectTitle', 'domainTopic',
    'faqCount', 'faqSummary', 'workflowNotes', 'testQuestionsPassed',
    'status', 'createdAt', 'updatedAt',
  ];
  const keys = Object.keys(data);
  if (!required.every((k) => keys.includes(k)) || !keys.every((k) => required.includes(k))) return false;
  if (data.uid !== auth.uid) return false;
  if (data.status !== 'draft' && data.status !== 'submitted') return false;
  if (data.createdAt !== serverNow || data.updatedAt !== serverNow) return false;
  return true;
}

function canUpdateCapstone(
  auth: AuthCtx | null,
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>,
): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (incoming.uid !== existing.uid || incoming.createdAt !== existing.createdAt) return false;
  if (auth.role === 'trainer' || auth.role === 'admin') {
    const allowed = ['status', 'instructorFeedback', 'rubricScore', 'reviewedBy', 'updatedAt'];
    const changed = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
    return changed.every((k) => allowed.includes(k));
  }
  if (existing.uid !== auth.uid) return false;
  if (existing.status === 'reviewed') return false;
  if (incoming.status !== 'draft' && incoming.status !== 'submitted') return false;
  const studentAllowed = [
    'authorName', 'projectTitle', 'domainTopic', 'faqCount',
    'faqSummary', 'workflowNotes', 'testQuestionsPassed', 'status', 'updatedAt',
  ];
  const changed = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
  return changed.every((k) => studentAllowed.includes(k));
}

const studentA: AuthCtx = { uid: 'stu_a', email: 'a@example.com', emailVerified: true, role: 'student' };
const unverified: AuthCtx = { uid: 'stu_u', email: 'u@example.com', emailVerified: false, role: 'student' };
const trainer: AuthCtx = { uid: 'trn_1', email: 'trainer@neuralbro.com', emailVerified: true, role: 'trainer' };
const NOW = 1700000000;

test('Dirty Dozen #1: Student cannot self-escalate to admin on registration', () => {
  assert.equal(
    canCreateUser(studentA, 'stu_a', {
      uid: 'stu_a', email: 'a@example.com', displayName: 'A', role: 'admin', createdAt: NOW, updatedAt: NOW,
    }, NOW),
    false,
  );
});

test('Dirty Dozen #2: Unverified email cannot create capstone', () => {
  assert.equal(
    canCreateCapstone(unverified, 'cap_1', {
      uid: 'stu_u', authorName: 'U', projectTitle: 'Bot', domainTopic: 'Campus',
      faqCount: 15, faqSummary: 'ok', workflowNotes: 'n8n', testQuestionsPassed: 10,
      status: 'submitted', createdAt: NOW, updatedAt: NOW,
    }, NOW),
    false,
  );
});

test('Dirty Dozen #3 & #4 & #9 & #10: Spoofed uid, shadow field, bad id, forged timestamp are denied', () => {
  assert.equal(
    canCreateCapstone(studentA, 'cap_2', {
      uid: 'stu_b', authorName: 'A', projectTitle: 'Bot', domainTopic: 'Campus',
      faqCount: 15, faqSummary: 'ok', workflowNotes: 'n8n', testQuestionsPassed: 10,
      status: 'submitted', createdAt: NOW, updatedAt: NOW,
    }, NOW),
    false,
  );
  assert.equal(
    canCreateCapstone(studentA, 'cap_2', {
      uid: 'stu_a', authorName: 'A', projectTitle: 'Bot', domainTopic: 'Campus',
      faqCount: 15, faqSummary: 'ok', workflowNotes: 'n8n', testQuestionsPassed: 10,
      status: 'submitted', isApproved: true, createdAt: NOW, updatedAt: NOW,
    }, NOW),
    false,
  );
  assert.equal(
    canCreateCapstone(studentA, 'bad!id@here', {
      uid: 'stu_a', authorName: 'A', projectTitle: 'Bot', domainTopic: 'Campus',
      faqCount: 15, faqSummary: 'ok', workflowNotes: 'n8n', testQuestionsPassed: 10,
      status: 'submitted', createdAt: NOW, updatedAt: NOW,
    }, NOW),
    false,
  );
  assert.equal(
    canCreateCapstone(studentA, 'cap_3', {
      uid: 'stu_a', authorName: 'A', projectTitle: 'Bot', domainTopic: 'Campus',
      faqCount: 15, faqSummary: 'ok', workflowNotes: 'n8n', testQuestionsPassed: 10,
      status: 'submitted', createdAt: 1000, updatedAt: NOW,
    }, NOW),
    false,
  );
});

test('Dirty Dozen #7 & #8: Student cannot edit reviewed capstone or self-grade; instructor can review', () => {
  const submitted = {
    uid: 'stu_a', authorName: 'A', projectTitle: 'Bot', domainTopic: 'Campus',
    faqCount: 15, faqSummary: 'ok', workflowNotes: 'n8n', testQuestionsPassed: 8,
    status: 'submitted', createdAt: NOW, updatedAt: NOW,
  };
  assert.equal(
    canUpdateCapstone(studentA, submitted, { ...submitted, status: 'reviewed', rubricScore: 100 }),
    false,
  );
  const reviewed = { ...submitted, status: 'reviewed', rubricScore: 88 };
  assert.equal(
    canUpdateCapstone(studentA, reviewed, { ...reviewed, testQuestionsPassed: 10 }),
    false,
  );
  assert.equal(
    canUpdateCapstone(trainer, submitted, {
      ...submitted, status: 'reviewed', rubricScore: 92, instructorFeedback: 'Great work', reviewedBy: 'Trainer Maya', updatedAt: NOW + 10,
    }),
    true,
  );
});

function canWriteTopicOutcome(auth: AuthCtx | null, topicIdDoc: string, data: Record<string, unknown>, serverNow: number): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (!VALID_ID_RE.test(topicIdDoc) || topicIdDoc.length > 128) return false;
  if (auth.role !== 'writer' && auth.role !== 'trainer' && auth.role !== 'admin') return false;
  const required = ['topicId', 'outcomeText', 'updatedBy', 'updatedAt'];
  const keys = Object.keys(data);
  if (!required.every((k) => keys.includes(k)) || !keys.every((k) => required.includes(k))) return false;
  if (typeof data.topicId !== 'number' || !Number.isInteger(data.topicId) || data.topicId < 1 || data.topicId > 17) return false;
  if (typeof data.outcomeText !== 'string' || data.outcomeText.length < 6 || data.outcomeText.length > 1000) return false;
  if (data.updatedBy !== auth.uid || data.updatedAt !== serverNow) return false;
  return true;
}

function canListTopicOutcomes(
  auth: AuthCtx | null,
  isRegistered: boolean,
  queryFilter: { minTopicId?: number; maxTopicId?: number },
): boolean {
  if (!auth || !auth.emailVerified || !isRegistered) return false;
  if (typeof queryFilter.minTopicId !== 'number' || queryFilter.minTopicId < 1) return false;
  if (typeof queryFilter.maxTopicId !== 'number' || queryFilter.maxTopicId > 17) return false;
  return true;
}

test('Topic outcomes: student is denied write, writer with valid payload is allowed, and registered list requires bounded topicId filter', () => {
  const writer: AuthCtx = { uid: 'wrt_1', email: 'writer@neuralbro.com', emailVerified: true, role: 'writer' };
  const payload = { topicId: 1, outcomeText: 'Explain rule-based vs ML systems.', updatedBy: 'wrt_1', updatedAt: NOW };
  assert.equal(canWriteTopicOutcome(studentA, 'topic_1', { ...payload, updatedBy: 'stu_a' }, NOW), false);
  assert.equal(canWriteTopicOutcome(writer, 'topic_1', payload, NOW), true);
  assert.equal(canWriteTopicOutcome(writer, 'topic_1', { ...payload, topicId: 99 }, NOW), false);

  // Unfiltered list query is denied; bounded range [1, 17] for registered user is allowed
  assert.equal(canListTopicOutcomes(studentA, true, {}), false);
  assert.equal(canListTopicOutcomes(studentA, false, { minTopicId: 1, maxTopicId: 17 }), false);
  assert.equal(canListTopicOutcomes(studentA, true, { minTopicId: 1, maxTopicId: 17 }), true);
});
