import test from 'node:test';
import assert from 'node:assert/strict';
import { FREE_WORKSHOP_SOURCES } from '../data/freeResources';
import {
  coalesceSyncMutation,
  isFreeResourceUrl,
  isNetworkOrOfflineError,
  type SyncMutation,
} from './offlineSyncLogic';

test('coalesceSyncMutation replaces duplicate progress updates for same uid', () => {
  const m1: SyncMutation = {
    id: 'm1',
    kind: 'progress',
    uid: 'u1',
    payload: {
      displayName: 'Alex',
      role: 'student',
      completedTopicIds: [1],
      activeDay: 1,
    },
    createdAt: '2026-12-16T09:00:00Z',
  };
  const m2: SyncMutation = {
    id: 'm2',
    kind: 'progress',
    uid: 'u1',
    payload: {
      displayName: 'Alex',
      role: 'student',
      completedTopicIds: [1, 2],
      activeDay: 1,
    },
    createdAt: '2026-12-16T09:05:00Z',
  };

  const next = coalesceSyncMutation([m1], m2);
  assert.equal(next.length, 1);
  assert.equal(next[0].id, 'm2');
  if (next[0].kind === 'progress') {
    assert.deepEqual(next[0].payload.completedTopicIds, [1, 2]);
  }
});

test('coalesceSyncMutation preserves isNew=true when drafting and updating capstone offline', () => {
  const createMut: SyncMutation = {
    id: 'c1',
    kind: 'capstone',
    uid: 'u1',
    payload: {
      isNew: true,
      capstone: {
        id: 'cap_1',
        uid: 'u1',
        authorName: 'Alex',
        projectTitle: 'Draft Bot',
        domainTopic: 'Campus',
        faqCount: 15,
        faqSummary: '15 FAQs ready for testing',
        workflowNotes: 'n8n workflow notes ready',
        testQuestionsPassed: 5,
        status: 'draft',
        createdAt: '2026-12-16T09:00:00Z',
        updatedAt: '2026-12-16T09:00:00Z',
      },
    },
    createdAt: '2026-12-16T09:00:00Z',
  };

  const updateMut: SyncMutation = {
    ...createMut,
    id: 'c2',
    payload: {
      isNew: false,
      capstone: {
        ...createMut.payload.capstone,
        status: 'submitted',
        testQuestionsPassed: 10,
      },
    },
    createdAt: '2026-12-16T09:10:00Z',
  };

  const next = coalesceSyncMutation([createMut], updateMut);
  assert.equal(next.length, 1);
  if (next[0].kind === 'capstone') {
    assert.equal(next[0].payload.isNew, true);
    assert.equal(next[0].payload.capstone.status, 'submitted');
  }
});

test('coalesceSyncMutation keeps distinct topic notes separate', () => {
  const n1: SyncMutation = {
    id: 'n1',
    kind: 'topicNote',
    uid: 'u1',
    payload: { topicId: 1, noteText: 'First note', quizPassed: false },
    createdAt: '2026-12-16T09:00:00Z',
  };
  const n2: SyncMutation = {
    id: 'n2',
    kind: 'topicNote',
    uid: 'u1',
    payload: { topicId: 2, noteText: 'Second note', quizPassed: true },
    createdAt: '2026-12-16T09:01:00Z',
  };

  const next = coalesceSyncMutation([n1], n2);
  assert.equal(next.length, 2);
});

test('isNetworkOrOfflineError recognizes Firestore and browser offline signals', () => {
  assert.equal(
    isNetworkOrOfflineError(
      new Error('Failed to get document because the client is offline.'),
    ),
    true,
  );
  assert.equal(isNetworkOrOfflineError(new Error('permission-denied')), false);
});

test('isFreeResourceUrl accepts HTTPS free tools and rejects non-HTTPS or paid endpoints', () => {
  assert.equal(isFreeResourceUrl('https://teachablemachine.withgoogle.com/'), true);
  assert.equal(isFreeResourceUrl('https://aistudio.google.com/'), true);
  assert.equal(isFreeResourceUrl('http://insecure.example.com/'), false);
  assert.equal(isFreeResourceUrl('not-a-url'), false);
});

test('all curated workshop sources are HTTPS and marked free or open-source', () => {
  assert.ok(FREE_WORKSHOP_SOURCES.length >= 6);
  for (const source of FREE_WORKSHOP_SOURCES) {
    assert.equal(isFreeResourceUrl(source.url), true);
    assert.match(source.licenseOrTier.toLowerCase(), /free|open source/);
  }
});
