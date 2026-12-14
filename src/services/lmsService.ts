import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  SEED_ANNOUNCEMENTS,
  SEED_CAPSTONES,
  SEED_COHORT_PROGRESS,
  SEED_COHORT_SETTINGS,
  SEED_PEER_FEEDBACK,
  SEED_USERS,
} from '../data/curriculum';
import type {
  AnnouncementItem,
  CapstoneSubmission,
  CohortSettings,
  LearnerProgressRecord,
  PeerFeedbackItem,
  TopicNoteRecord,
  UserProfile,
  UserRole,
  WorkshopDay,
} from '../types/lms';
import { isNetworkOrOfflineError, type SyncMutation } from '../utils/offlineSyncLogic';

const BOOTSTRAP_ADMIN_EMAIL = 'karunakar.pothuganti@gmail.com';
const LOCAL_STORAGE_KEY = 'neuralbro_lms_demo_v1';

export interface DemoStoreState {
  isAuthenticated: boolean;
  activeRole: UserRole;
  users: UserProfile[];
  progressByUid: Record<string, LearnerProgressRecord>;
  notesByKey: Record<string, TopicNoteRecord>;
  capstones: CapstoneSubmission[];
  peerFeedback: PeerFeedbackItem[];
  announcements: AnnouncementItem[];
  cohortSettings: CohortSettings;
  topicOutcomeOverrides: Record<number, string>;
}

export function createInitialDemoState(): DemoStoreState {
  const progressByUid: Record<string, LearnerProgressRecord> = {};
  for (const row of SEED_COHORT_PROGRESS) {
    progressByUid[row.uid] = row;
  }
  return {
    isAuthenticated: false,
    activeRole: 'student',
    users: SEED_USERS,
    progressByUid,
    notesByKey: {},
    capstones: SEED_CAPSTONES,
    peerFeedback: SEED_PEER_FEEDBACK,
    announcements: SEED_ANNOUNCEMENTS,
    cohortSettings: SEED_COHORT_SETTINGS,
    topicOutcomeOverrides: {},
  };
}

export function loadDemoState(): DemoStoreState {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    const base = createInitialDemoState();
    return {
      ...base,
      ...parsed,
      users: Array.isArray(parsed.users) && parsed.users.length >= 4 ? parsed.users : base.users,
      progressByUid: {
        ...base.progressByUid,
        ...(parsed.progressByUid ?? {}),
      },
      notesByKey: parsed.notesByKey ?? {},
      capstones: Array.isArray(parsed.capstones) ? parsed.capstones : base.capstones,
      peerFeedback: Array.isArray(parsed.peerFeedback) ? parsed.peerFeedback : base.peerFeedback,
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : base.announcements,
      cohortSettings:
        parsed.cohortSettings &&
        parsed.cohortSettings.name !== 'Neuralbro AI & Agentic Workshop — Cohort 04' &&
        parsed.cohortSettings.name !== 'Agenverse — 4-Day AI & Agentic Workshop'
          ? parsed.cohortSettings
          : base.cohortSettings,
      topicOutcomeOverrides: parsed.topicOutcomeOverrides ?? {},
    };
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: DemoStoreState): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues in private browsing
  }
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function signInWithGoogleAccount(): Promise<void> {
  await signInWithPopup(auth, googleProvider);
}

export async function signOutGoogleAccount(): Promise<void> {
  await signOut(auth);
}

export async function ensureFirebaseUserProfile(firebaseUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
}): Promise<UserProfile> {
  const path = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);
  const email = (firebaseUser.email || 'learner@neuralbro.edu').slice(0, 200);
  const displayName = (firebaseUser.displayName || email.split('@')[0] || 'Workshop Learner').slice(0, 100);
  const defaultRole: UserRole =
    email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL ? 'admin' : 'student';

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: firebaseUser.uid,
        email: String(data.email ?? email),
        displayName: String(data.displayName ?? displayName),
        role: (data.role as UserRole) || defaultRole,
      };
    }

    await setDoc(userRef, {
      uid: firebaseUser.uid,
      email,
      displayName,
      role: defaultRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const progressRef = doc(db, 'learnerProgress', firebaseUser.uid);
    const progSnap = await getDoc(progressRef);
    if (!progSnap.exists()) {
      await setDoc(progressRef, {
        uid: firebaseUser.uid,
        displayName,
        role: defaultRole,
        completedTopicIds: [],
        activeDay: 1,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      uid: firebaseUser.uid,
      email,
      displayName,
      role: defaultRole,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFirebaseLearnerProgress(
  uid: string,
  role: UserRole,
): Promise<LearnerProgressRecord[]> {
  const path = 'learnerProgress';
  try {
    if (role === 'trainer' || role === 'admin') {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid),
          displayName: String(data.displayName),
          role: (data.role as UserRole) || 'student',
          completedTopicIds: Array.isArray(data.completedTopicIds)
            ? data.completedTopicIds.map(Number)
            : [],
          activeDay: (Number(data.activeDay) || 1) as WorkshopDay,
          updatedAt: toIsoString(data.updatedAt),
        };
      });
    }

    const q = query(collection(db, path), where('uid', '==', uid), limit(1));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid),
        displayName: String(data.displayName),
        role: (data.role as UserRole) || 'student',
        completedTopicIds: Array.isArray(data.completedTopicIds)
          ? data.completedTopicIds.map(Number)
          : [],
        activeDay: (Number(data.activeDay) || 1) as WorkshopDay,
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFirebaseLearnerProgress(
  uid: string,
  displayName: string,
  role: UserRole,
  completedTopicIds: number[],
  activeDay: WorkshopDay,
): Promise<void> {
  const path = `learnerProgress/${uid}`;
  const cleanIds = Array.from(new Set(completedTopicIds))
    .filter((id) => Number.isInteger(id) && id >= 1 && id <= 17)
    .slice(0, 17);
  try {
    const ref = doc(db, 'learnerProgress', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        displayName: displayName.slice(0, 100),
        role,
        completedTopicIds: cleanIds,
        activeDay,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: displayName.slice(0, 100),
        completedTopicIds: cleanIds,
        activeDay,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFirebaseTopicNotes(uid: string): Promise<Record<number, TopicNoteRecord>> {
  const path = 'topicNotes';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(25));
    const snap = await getDocs(q);
    const result: Record<number, TopicNoteRecord> = {};
    for (const d of snap.docs) {
      const data = d.data();
      const topicId = Number(data.topicId);
      result[topicId] = {
        uid: String(data.uid),
        topicId,
        noteText: String(data.noteText ?? ''),
        quizPassed: Boolean(data.quizPassed),
        updatedAt: toIsoString(data.updatedAt),
      };
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFirebaseTopicNote(
  uid: string,
  topicId: number,
  noteText: string,
  quizPassed: boolean,
): Promise<void> {
  const noteId = `${uid}_topic_${topicId}`;
  const path = `topicNotes/${noteId}`;
  try {
    const ref = doc(db, 'topicNotes', noteId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        topicId,
        noteText: noteText.slice(0, 4000),
        quizPassed,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        noteText: noteText.slice(0, 4000),
        quizPassed,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFirebaseCapstones(
  uid: string,
  role: UserRole,
): Promise<CapstoneSubmission[]> {
  const path = 'capstones';
  try {
    let q;
    if (role === 'trainer' || role === 'admin') {
      q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(50));
    } else {
      q = query(
        collection(db, path),
        where('status', 'in', ['submitted', 'reviewed']),
        limit(50),
      );
    }
    const snap = await getDocs(q);
    const list: CapstoneSubmission[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        authorName: String(data.authorName),
        projectTitle: String(data.projectTitle),
        domainTopic: String(data.domainTopic),
        faqCount: Number(data.faqCount),
        faqSummary: String(data.faqSummary),
        workflowNotes: String(data.workflowNotes),
        testQuestionsPassed: Number(data.testQuestionsPassed),
        status: data.status,
        instructorFeedback: data.instructorFeedback ? String(data.instructorFeedback) : undefined,
        rubricScore: typeof data.rubricScore === 'number' ? data.rubricScore : undefined,
        reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    if (role === 'student' || role === 'writer') {
      const ownQ = query(collection(db, path), where('uid', '==', uid), limit(10));
      const ownSnap = await getDocs(ownQ);
      for (const d of ownSnap.docs) {
        if (!list.some((item) => item.id === d.id)) {
          const data = d.data();
          list.unshift({
            id: d.id,
            uid: String(data.uid),
            authorName: String(data.authorName),
            projectTitle: String(data.projectTitle),
            domainTopic: String(data.domainTopic),
            faqCount: Number(data.faqCount),
            faqSummary: String(data.faqSummary),
            workflowNotes: String(data.workflowNotes),
            testQuestionsPassed: Number(data.testQuestionsPassed),
            status: data.status,
            instructorFeedback: data.instructorFeedback ? String(data.instructorFeedback) : undefined,
            rubricScore: typeof data.rubricScore === 'number' ? data.rubricScore : undefined,
            reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
            createdAt: toIsoString(data.createdAt),
            updatedAt: toIsoString(data.updatedAt),
          });
        }
      }
    }
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertFirebaseCapstone(
  capstone: Omit<CapstoneSubmission, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
): Promise<void> {
  const path = `capstones/${capstone.id}`;
  try {
    const ref = doc(db, 'capstones', capstone.id);
    if (isNew) {
      await setDoc(ref, {
        uid: capstone.uid,
        authorName: capstone.authorName.slice(0, 100),
        projectTitle: capstone.projectTitle.slice(0, 140),
        domainTopic: capstone.domainTopic.slice(0, 140),
        faqCount: Math.max(0, Math.min(50, Math.round(capstone.faqCount))),
        faqSummary: capstone.faqSummary.slice(0, 4000),
        workflowNotes: capstone.workflowNotes.slice(0, 2000),
        testQuestionsPassed: Math.max(0, Math.min(10, Math.round(capstone.testQuestionsPassed))),
        status: capstone.status === 'reviewed' ? 'submitted' : capstone.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        authorName: capstone.authorName.slice(0, 100),
        projectTitle: capstone.projectTitle.slice(0, 140),
        domainTopic: capstone.domainTopic.slice(0, 140),
        faqCount: Math.max(0, Math.min(50, Math.round(capstone.faqCount))),
        faqSummary: capstone.faqSummary.slice(0, 4000),
        workflowNotes: capstone.workflowNotes.slice(0, 2000),
        testQuestionsPassed: Math.max(0, Math.min(10, Math.round(capstone.testQuestionsPassed))),
        status: capstone.status === 'reviewed' ? 'submitted' : capstone.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function reviewFirebaseCapstone(
  capstoneId: string,
  rubricScore: number,
  instructorFeedback: string,
  reviewedBy: string,
): Promise<void> {
  const path = `capstones/${capstoneId}`;
  try {
    await updateDoc(doc(db, 'capstones', capstoneId), {
      status: 'reviewed',
      rubricScore: Math.max(0, Math.min(100, Math.round(rubricScore))),
      instructorFeedback: instructorFeedback.slice(0, 2000),
      reviewedBy: reviewedBy.slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFirebaseAnnouncements(): Promise<AnnouncementItem[]> {
  const path = 'announcements';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: String(data.authorUid),
        authorName: String(data.authorName),
        dayNumber: (Number(data.dayNumber) || 1) as WorkshopDay,
        title: String(data.title),
        body: String(data.body),
        resourceUrl: data.resourceUrl ? String(data.resourceUrl) : undefined,
        published: Boolean(data.published),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFirebaseAnnouncement(
  item: Omit<AnnouncementItem, 'createdAt'>,
): Promise<void> {
  const path = `announcements/${item.id}`;
  try {
    const payload: Record<string, unknown> = {
      authorUid: item.authorUid,
      authorName: item.authorName.slice(0, 100),
      dayNumber: item.dayNumber,
      title: item.title.slice(0, 140),
      body: item.body.slice(0, 2000),
      published: true,
      createdAt: serverTimestamp(),
    };
    if (item.resourceUrl && item.resourceUrl.trim()) {
      payload.resourceUrl = item.resourceUrl.trim().slice(0, 300);
    }
    await setDoc(doc(db, 'announcements', item.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchFirebaseUsersForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid),
        email: String(data.email),
        displayName: String(data.displayName),
        role: (data.role as UserRole) || 'student',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateFirebaseUserRole(
  targetUid: string,
  newRole: UserRole,
  adminUid: string,
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: newRole,
      updatedAt: serverTimestamp(),
    });
    const progRef = doc(db, 'learnerProgress', targetUid);
    const progSnap = await getDoc(progRef);
    if (progSnap.exists()) {
      await updateDoc(progRef, {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
    }
    if (newRole === 'admin') {
      await setDoc(doc(db, 'admins', targetUid), {
        uid: targetUid,
        assignedBy: adminUid,
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'instructors', targetUid)).catch(() => {});
      await deleteDoc(doc(db, 'writers', targetUid)).catch(() => {});
    } else if (newRole === 'trainer') {
      await setDoc(doc(db, 'instructors', targetUid), {
        uid: targetUid,
        assignedBy: adminUid,
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'admins', targetUid)).catch(() => {});
      await deleteDoc(doc(db, 'writers', targetUid)).catch(() => {});
    } else if (newRole === 'writer') {
      await setDoc(doc(db, 'writers', targetUid), {
        uid: targetUid,
        assignedBy: adminUid,
        createdAt: serverTimestamp(),
      });
      await deleteDoc(doc(db, 'admins', targetUid)).catch(() => {});
      await deleteDoc(doc(db, 'instructors', targetUid)).catch(() => {});
    } else {
      await deleteDoc(doc(db, 'admins', targetUid)).catch(() => {});
      await deleteDoc(doc(db, 'instructors', targetUid)).catch(() => {});
      await deleteDoc(doc(db, 'writers', targetUid)).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFirebaseCohortSettings(): Promise<CohortSettings | null> {
  const path = 'cohorts/workshop-4day';
  try {
    const snap = await getDoc(doc(db, 'cohorts', 'workshop-4day'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      name: String(data.name),
      currentDay: (Number(data.currentDay) || 1) as WorkshopDay,
      updatedBy: String(data.updatedBy),
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveFirebaseCohortSettings(
  name: string,
  currentDay: WorkshopDay,
  updatedBy: string,
): Promise<void> {
  const path = 'cohorts/workshop-4day';
  try {
    await setDoc(doc(db, 'cohorts', 'workshop-4day'), {
      name: name.slice(0, 120),
      currentDay,
      updatedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFirebasePeerFeedback(
  uid: string,
  role: UserRole,
): Promise<PeerFeedbackItem[]> {
  const path = 'peerFeedback';
  try {
    const q =
      role === 'trainer' || role === 'admin'
        ? query(collection(db, path), limit(50))
        : query(collection(db, path), where('reviewerUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        capstoneId: String(data.capstoneId),
        capstoneOwnerUid: String(data.capstoneOwnerUid),
        reviewerUid: String(data.reviewerUid),
        reviewerName: String(data.reviewerName),
        strengths: String(data.strengths),
        suggestion: String(data.suggestion),
        rating: Number(data.rating),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFirebasePeerFeedback(
  item: Omit<PeerFeedbackItem, 'createdAt'>,
): Promise<void> {
  const path = `peerFeedback/${item.id}`;
  try {
    await setDoc(doc(db, 'peerFeedback', item.id), {
      capstoneId: item.capstoneId,
      capstoneOwnerUid: item.capstoneOwnerUid,
      reviewerUid: item.reviewerUid,
      reviewerName: item.reviewerName.slice(0, 100),
      strengths: item.strengths.slice(0, 1000),
      suggestion: item.suggestion.slice(0, 1000),
      rating: Math.max(1, Math.min(5, Math.round(item.rating))),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchFirebaseTopicOutcomes(): Promise<Record<number, string>> {
  const path = 'topicOutcomes';
  try {
    const q = query(
      collection(db, path),
      where('topicId', '>=', 1),
      where('topicId', '<=', 17),
      limit(20),
    );
    const snap = await getDocs(q);
    const result: Record<number, string> = {};
    for (const d of snap.docs) {
      const data = d.data();
      const topicId = Number(data.topicId);
      if (Number.isInteger(topicId) && topicId >= 1 && topicId <= 17 && data.outcomeText) {
        result[topicId] = String(data.outcomeText);
      }
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFirebaseTopicOutcome(
  topicId: number,
  outcomeText: string,
  updatedBy: string,
): Promise<void> {
  const docId = `topic_${topicId}`;
  const path = `topicOutcomes/${docId}`;
  try {
    await setDoc(doc(db, 'topicOutcomes', docId), {
      topicId,
      outcomeText: outcomeText.slice(0, 1000),
      updatedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function flushOfflineMutationsToFirestore(
  uid: string,
  queue: SyncMutation[],
): Promise<{ remainingQueue: SyncMutation[]; syncedCount: number }> {
  let syncedCount = 0;

  for (let i = 0; i < queue.length; i += 1) {
    const mutation = queue[i];
    try {
      switch (mutation.kind) {
        case 'progress':
          await saveFirebaseLearnerProgress(
            mutation.uid || uid,
            mutation.payload.displayName,
            mutation.payload.role,
            mutation.payload.completedTopicIds,
            mutation.payload.activeDay,
          );
          break;
        case 'topicNote':
          await saveFirebaseTopicNote(
            mutation.uid || uid,
            mutation.payload.topicId,
            mutation.payload.noteText,
            mutation.payload.quizPassed,
          );
          break;
        case 'capstone':
          await upsertFirebaseCapstone(mutation.payload.capstone, mutation.payload.isNew);
          break;
        case 'peerFeedback':
          await createFirebasePeerFeedback(mutation.payload);
          break;
        case 'announcement':
          await createFirebaseAnnouncement(mutation.payload);
          break;
        case 'cohortSettings':
          await saveFirebaseCohortSettings(
            mutation.payload.name,
            mutation.payload.currentDay,
            mutation.uid || uid,
          );
          break;
        case 'topicOutcome':
          await saveFirebaseTopicOutcome(
            mutation.payload.topicId,
            mutation.payload.outcomeText,
            mutation.uid || uid,
          );
          break;
      }
      syncedCount += 1;
    } catch (error) {
      if (isNetworkOrOfflineError(error)) {
        return {
          remainingQueue: queue.slice(i),
          syncedCount,
        };
      }
      console.warn('Skipping invalid queued mutation during sync:', mutation.kind, error);
    }
  }

  return { remainingQueue: [], syncedCount };
}
