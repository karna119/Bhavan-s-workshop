import type {
  AnnouncementItem,
  CapstoneSubmission,
  CohortSettings,
  LearnerProgressRecord,
  PeerFeedbackItem,
  TopicNoteRecord,
  UserProfile,
} from '../types/lms';
import { coalesceSyncMutation, type SyncMutation } from '../utils/offlineSyncLogic';

const DB_NAME = 'agentverse_lms_db';
const DB_VERSION = 1;
const STORE_SNAPSHOTS = 'snapshots';
const STORE_OUTBOX = 'syncOutbox';

export interface CachedLiveWorkspace {
  progressList: LearnerProgressRecord[];
  notes: Record<number, TopicNoteRecord>;
  capstones: CapstoneSubmission[];
  peerFeedback: PeerFeedbackItem[];
  announcements: AnnouncementItem[];
  users: UserProfile[];
  cohortSettings: CohortSettings;
  topicOutcomeOverrides: Record<number, string>;
  syncedAt: string;
}

function canUseIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (!canUseIndexedDb()) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_SNAPSHOTS)) {
          database.createObjectStore(STORE_SNAPSHOTS);
        }
        if (!database.objectStoreNames.contains(STORE_OUTBOX)) {
          database.createObjectStore(STORE_OUTBOX);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  const database = await openDatabase();
  if (!database) return null;
  return new Promise((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut<T>(storeName: string, key: string, value: T): Promise<void> {
  const database = await openDatabase();
  if (!database) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const database = await openDatabase();
  if (!database) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = database.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function readOfflineWorkspaceSnapshot<T>(): Promise<T | null> {
  return idbGet<T>(STORE_SNAPSHOTS, 'localWorkspace');
}

export async function writeOfflineWorkspaceSnapshot<T>(state: T): Promise<void> {
  await idbPut(STORE_SNAPSHOTS, 'localWorkspace', state);
}

export async function readCachedLiveWorkspace(
  uid: string,
): Promise<CachedLiveWorkspace | null> {
  return idbGet<CachedLiveWorkspace>(STORE_SNAPSHOTS, `liveWorkspace:${uid}`);
}

export async function writeCachedLiveWorkspace(
  uid: string,
  payload: CachedLiveWorkspace,
): Promise<void> {
  await idbPut(STORE_SNAPSHOTS, `liveWorkspace:${uid}`, payload);
}

export async function readCachedFirebaseProfile(): Promise<UserProfile | null> {
  return idbGet<UserProfile>(STORE_SNAPSHOTS, 'lastFirebaseProfile');
}

export async function writeCachedFirebaseProfile(
  profile: UserProfile | null,
): Promise<void> {
  if (!profile) {
    await idbDelete(STORE_SNAPSHOTS, 'lastFirebaseProfile');
    return;
  }
  await idbPut(STORE_SNAPSHOTS, 'lastFirebaseProfile', profile);
}

export async function readOfflineOutbox(uid: string): Promise<SyncMutation[]> {
  const list = await idbGet<SyncMutation[]>(STORE_OUTBOX, `queue:${uid}`);
  return Array.isArray(list) ? list : [];
}

export async function enqueueOfflineMutation(
  uid: string,
  mutation: SyncMutation,
): Promise<SyncMutation[]> {
  const current = await readOfflineOutbox(uid);
  const next = coalesceSyncMutation(current, mutation);
  await idbPut(STORE_OUTBOX, `queue:${uid}`, next);
  return next;
}

export async function replaceOfflineOutbox(
  uid: string,
  queue: SyncMutation[],
): Promise<void> {
  if (queue.length === 0) {
    await idbDelete(STORE_OUTBOX, `queue:${uid}`);
    return;
  }
  await idbPut(STORE_OUTBOX, `queue:${uid}`, queue);
}

export async function readCertificateNamePref(uid: string): Promise<string | null> {
  return idbGet<string>(STORE_SNAPSHOTS, `certName:${uid}`);
}

export async function writeCertificateNamePref(
  uid: string,
  name: string,
): Promise<void> {
  await idbPut(STORE_SNAPSHOTS, `certName:${uid}`, name);
}
