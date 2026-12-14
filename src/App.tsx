import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminConsole } from './components/AdminConsole';
import { AuthScreen } from './components/AuthScreen';
import { CapstoneStudio } from './components/CapstoneStudio';
import { CertificateStudio } from './components/CertificateStudio';
import { CoursesHubView } from './components/CoursesHubView';
import { DashboardOverview } from './components/DashboardOverview';
import { DashboardSidebar } from './components/DashboardSidebar';
import { OfflineIndicator } from './components/PWAStatusControls';
import { TopicDetailView } from './components/TopicDetailView';
import { TrainerConsole } from './components/TrainerConsole';
import { WriterConsole } from './components/WriterConsole';
import { CURRICULUM_TOPICS, SEED_COHORT_SETTINGS } from './data/curriculum';
import { auth } from './firebase';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  type DemoStoreState,
  createFirebaseAnnouncement,
  createFirebasePeerFeedback,
  ensureFirebaseUserProfile,
  fetchFirebaseAnnouncements,
  fetchFirebaseCapstones,
  fetchFirebaseCohortSettings,
  fetchFirebaseLearnerProgress,
  fetchFirebasePeerFeedback,
  fetchFirebaseTopicNotes,
  fetchFirebaseTopicOutcomes,
  fetchFirebaseUsersForAdmin,
  flushOfflineMutationsToFirestore,
  loadDemoState,
  reviewFirebaseCapstone,
  saveDemoState,
  saveFirebaseCohortSettings,
  saveFirebaseLearnerProgress,
  saveFirebaseTopicNote,
  saveFirebaseTopicOutcome,
  signInWithGoogleAccount,
  signOutGoogleAccount,
  updateFirebaseUserRole,
  upsertFirebaseCapstone,
} from './services/lmsService';
import {
  enqueueOfflineMutation,
  readCachedFirebaseProfile,
  readCachedLiveWorkspace,
  readOfflineOutbox,
  readOfflineWorkspaceSnapshot,
  replaceOfflineOutbox,
  writeCachedFirebaseProfile,
  writeCachedLiveWorkspace,
  writeOfflineWorkspaceSnapshot,
} from './services/offlineDb';
import type {
  AnnouncementItem,
  CapstoneSubmission,
  CohortSettings,
  HubTab,
  LearnerProgressRecord,
  NavSection,
  PeerFeedbackItem,
  TopicItem,
  TopicNoteRecord,
  UserProfile,
  UserRole,
  WorkspaceMode,
  WorkshopDay,
} from './types/lms';
import { calculateProgressStats, getNextRecommendedTopic } from './utils/lmsLogic';
import { isNetworkOrOfflineError, type SyncMutation } from './utils/offlineSyncLogic';

interface HistoryEntry {
  section: NavSection;
  topicId: number | null;
}

function getAutostartFlag(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const autostart = useMemo(() => getAutostartFlag(), []);
  const isOnline = useOnlineStatus();
  const [demoState, setDemoState] = useState<DemoStoreState>(() => loadDemoState());
  const localMutationTouchedRef = useRef(false);
  const [activeDemoUid, setActiveDemoUid] = useState<string | null>(null);

  // Firebase Auth & Offline Sync state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseProfile, setFirebaseProfile] = useState<UserProfile | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [authError, setAuthError] = useState<string>('');
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncNotice, setSyncNotice] = useState('');

  // Live Firestore state (used when signed in with Google)
  const [liveProgressList, setLiveProgressList] = useState<LearnerProgressRecord[]>([]);
  const [liveNotes, setLiveNotes] = useState<Record<number, TopicNoteRecord>>({});
  const [liveCapstones, setLiveCapstones] = useState<CapstoneSubmission[]>([]);
  const [livePeerFeedback, setLivePeerFeedback] = useState<PeerFeedbackItem[]>([]);
  const [liveAnnouncements, setLiveAnnouncements] = useState<AnnouncementItem[]>([]);
  const [liveUsers, setLiveUsers] = useState<UserProfile[]>([]);
  const [liveCohort, setLiveCohort] = useState<CohortSettings>(SEED_COHORT_SETTINGS);
  const [liveTopicOutcomes, setLiveTopicOutcomes] = useState<Record<number, string>>({});

  // Workspace mode & Navigation state
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(() => {
    if (autostart) return 'learning';
    return loadDemoState().isAuthenticated ? 'hub' : 'auth';
  });
  const [hubTab, setHubTab] = useState<HubTab>('courses');
  const [expandedModuleIndex, setExpandedModuleIndex] = useState<number | null>(1);

  const [history, setHistory] = useState<HistoryEntry[]>([
    { section: 'dashboard', topicId: null },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentRoute = history[historyIndex] ?? { section: 'dashboard', topicId: null };
  const activeSection = currentRoute.section;
  const selectedTopicId = currentRoute.topicId;

  const isFirebaseAuthed = Boolean(firebaseProfile);

  // Hydrate richer local IndexedDB snapshot once on mount if user hasn't interacted yet
  useEffect(() => {
    let active = true;
    void readOfflineWorkspaceSnapshot<DemoStoreState>().then((cached) => {
      if (!active || !cached || localMutationTouchedRef.current) return;
      setDemoState((prev) => ({
        ...prev,
        ...cached,
        users: Array.isArray(cached.users) && cached.users.length >= 4 ? cached.users : prev.users,
        progressByUid: {
          ...prev.progressByUid,
          ...(cached.progressByUid ?? {}),
        },
        notesByKey: {
          ...prev.notesByKey,
          ...(cached.notesByKey ?? {}),
        },
        topicOutcomeOverrides: {
          ...prev.topicOutcomeOverrides,
          ...(cached.topicOutcomeOverrides ?? {}),
        },
      }));
      if (cached.isAuthenticated && !autostart) {
        setWorkspaceMode((curr) => (curr === 'auth' ? 'hub' : curr));
      }
    });
    return () => {
      active = false;
    };
  }, [autostart]);

  // Persist local workspace state to both localStorage and IndexedDB
  useEffect(() => {
    saveDemoState(demoState);
    void writeOfflineWorkspaceSnapshot(demoState);
  }, [demoState]);

  const queueOfflineMutation = useCallback(async (uid: string, mutation: SyncMutation) => {
    const updatedQueue = await enqueueOfflineMutation(uid, mutation);
    setPendingSyncCount(updatedQueue.length);
  }, []);

  const hydrateLiveData = useCallback(async (profile: UserProfile) => {
    setLoadingLive(true);
    try {
      const [progress, notes, capstones, announcements, peerFb, cohort, topicOutcomes] =
        await Promise.all([
          fetchFirebaseLearnerProgress(profile.uid, profile.role),
          fetchFirebaseTopicNotes(profile.uid),
          fetchFirebaseCapstones(profile.uid, profile.role),
          fetchFirebaseAnnouncements(),
          fetchFirebasePeerFeedback(profile.uid, profile.role),
          fetchFirebaseCohortSettings(),
          fetchFirebaseTopicOutcomes().catch(() => ({})),
        ]);

      const resolvedCohort = cohort ?? SEED_COHORT_SETTINGS;
      const usersList =
        profile.role === 'admin' ? await fetchFirebaseUsersForAdmin() : [profile];

      setLiveProgressList(progress);
      setLiveNotes(notes);
      setLiveCapstones(capstones);
      setLiveAnnouncements(announcements);
      setLivePeerFeedback(peerFb);
      setLiveCohort(resolvedCohort);
      setLiveTopicOutcomes(topicOutcomes);
      setLiveUsers(usersList);

      await writeCachedLiveWorkspace(profile.uid, {
        progressList: progress,
        notes,
        capstones,
        peerFeedback: peerFb,
        announcements,
        users: usersList,
        cohortSettings: resolvedCohort,
        topicOutcomeOverrides: topicOutcomes,
        syncedAt: new Date().toISOString(),
      });
    } catch (error) {
      const cached = await readCachedLiveWorkspace(profile.uid);
      if (cached) {
        setLiveProgressList(cached.progressList);
        setLiveNotes(cached.notes);
        setLiveCapstones(cached.capstones);
        setLivePeerFeedback(cached.peerFeedback);
        setLiveAnnouncements(cached.announcements);
        setLiveUsers(cached.users);
        setLiveCohort(cached.cohortSettings);
        setLiveTopicOutcomes(cached.topicOutcomeOverrides ?? {});
      } else if (!isNetworkOrOfflineError(error)) {
        throw error;
      }
    } finally {
      setLoadingLive(false);
    }
  }, []);

  // Persist live workspace snapshot into IndexedDB whenever live data changes
  useEffect(() => {
    if (!firebaseProfile) return;
    void writeCachedLiveWorkspace(firebaseProfile.uid, {
      progressList: liveProgressList,
      notes: liveNotes,
      capstones: liveCapstones,
      peerFeedback: livePeerFeedback,
      announcements: liveAnnouncements,
      users: liveUsers,
      cohortSettings: liveCohort,
      topicOutcomeOverrides: liveTopicOutcomes,
      syncedAt: new Date().toISOString(),
    });
  }, [
    firebaseProfile,
    liveProgressList,
    liveNotes,
    liveCapstones,
    livePeerFeedback,
    liveAnnouncements,
    liveUsers,
    liveCohort,
    liveTopicOutcomes,
  ]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          const cachedProfile = await readCachedFirebaseProfile();
          if (cachedProfile) {
            setFirebaseProfile(cachedProfile);
            setWorkspaceMode((prev) => (prev === 'auth' ? 'hub' : prev));
            const outbox = await readOfflineOutbox(cachedProfile.uid);
            setPendingSyncCount(outbox.length);
            const cachedWorkspace = await readCachedLiveWorkspace(cachedProfile.uid);
            if (cachedWorkspace) {
              setLiveProgressList(cachedWorkspace.progressList);
              setLiveNotes(cachedWorkspace.notes);
              setLiveCapstones(cachedWorkspace.capstones);
              setLivePeerFeedback(cachedWorkspace.peerFeedback);
              setLiveAnnouncements(cachedWorkspace.announcements);
              setLiveUsers(cachedWorkspace.users);
              setLiveCohort(cachedWorkspace.cohortSettings);
              setLiveTopicOutcomes(cachedWorkspace.topicOutcomeOverrides ?? {});
            }
            setAuthReady(true);
            return;
          }
        }
        setFirebaseProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        let profile: UserProfile;
        try {
          profile = await ensureFirebaseUserProfile(fbUser);
        } catch (profileErr) {
          const cachedProfile = await readCachedFirebaseProfile();
          if (cachedProfile && cachedProfile.uid === fbUser.uid) {
            profile = cachedProfile;
          } else if (isNetworkOrOfflineError(profileErr)) {
            profile = {
              uid: fbUser.uid,
              email: fbUser.email || 'learner@agentverse.edu',
              displayName: fbUser.displayName || 'Workshop Learner',
              role: 'student',
            };
          } else {
            throw profileErr;
          }
        }
        setFirebaseProfile(profile);
        await writeCachedFirebaseProfile(profile);
        const outbox = await readOfflineOutbox(profile.uid);
        setPendingSyncCount(outbox.length);
        setWorkspaceMode((prev) => (prev === 'auth' ? 'hub' : prev));
        await hydrateLiveData(profile);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to load Firebase profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [hydrateLiveData]);

  // Flush queued offline mutations automatically when back online
  useEffect(() => {
    if (!isOnline || !firebaseProfile) return;
    let active = true;

    void (async () => {
      const queue = await readOfflineOutbox(firebaseProfile.uid);
      if (queue.length === 0 || !active) return;

      const { remainingQueue, syncedCount } = await flushOfflineMutationsToFirestore(
        firebaseProfile.uid,
        queue,
      );
      await replaceOfflineOutbox(firebaseProfile.uid, remainingQueue);
      if (!active) return;

      setPendingSyncCount(remainingQueue.length);
      if (syncedCount > 0) {
        setSyncNotice(
          `Synced ${syncedCount} offline ${syncedCount === 1 ? 'change' : 'changes'} to cloud database.`,
        );
        window.setTimeout(() => {
          setSyncNotice('');
        }, 3500);
        void hydrateLiveData(firebaseProfile);
      }
    })();

    return () => {
      active = false;
    };
  }, [isOnline, firebaseProfile, hydrateLiveData]);

  // Derived active user & dataset (Live Firebase vs Local/Offline Workspace)
  const activeUser: UserProfile = useMemo(() => {
    if (firebaseProfile) return firebaseProfile;
    if (activeDemoUid) {
      const byUid = demoState.users.find((u) => u.uid === activeDemoUid);
      if (byUid) return byUid;
    }
    return (
      demoState.users.find((u) => u.role === demoState.activeRole) ?? demoState.users[0]
    );
  }, [firebaseProfile, activeDemoUid, demoState.users, demoState.activeRole]);

  const activeCohortSettings = isFirebaseAuthed ? liveCohort : demoState.cohortSettings;
  const activeAnnouncements = isFirebaseAuthed ? liveAnnouncements : demoState.announcements;
  const activeCapstones = isFirebaseAuthed ? liveCapstones : demoState.capstones;
  const activePeerFeedback = isFirebaseAuthed ? livePeerFeedback : demoState.peerFeedback;
  const activeCohortProgress = isFirebaseAuthed
    ? liveProgressList
    : Object.values(demoState.progressByUid);
  const activeUsersList = isFirebaseAuthed ? liveUsers : demoState.users;
  const activeTopicOutcomes = isFirebaseAuthed
    ? liveTopicOutcomes
    : demoState.topicOutcomeOverrides;

  // In demo mode, store learner progress under activeUser.uid if student, else demo-student so trainers/writers/admins also see live workshop progress seamlessly
  const learnerProgressUid = isFirebaseAuthed
    ? activeUser.uid
    : activeUser.role === 'student'
      ? activeUser.uid
      : 'demo-student';

  const currentProgressRecord = useMemo(() => {
    return (
      activeCohortProgress.find((p) => p.uid === learnerProgressUid) ?? {
        uid: learnerProgressUid,
        displayName: activeUser.displayName,
        role: activeUser.role,
        completedTopicIds: [],
        activeDay: activeCohortSettings.currentDay,
        updatedAt: new Date().toISOString(),
      }
    );
  }, [activeCohortProgress, learnerProgressUid, activeUser, activeCohortSettings.currentDay]);

  const completedTopicIds = currentProgressRecord.completedTopicIds;
  const progressStats = useMemo(
    () => calculateProgressStats(completedTopicIds),
    [completedTopicIds],
  );
  const nextTopic = useMemo(
    () => getNextRecommendedTopic(completedTopicIds),
    [completedTopicIds],
  );

  const notesByTopic = useMemo(() => {
    if (isFirebaseAuthed) return liveNotes;
    const map: Record<number, TopicNoteRecord> = {};
    for (const [key, val] of Object.entries(demoState.notesByKey)) {
      if (key.startsWith(`${learnerProgressUid}_`)) {
        map[val.topicId] = val;
      }
    }
    return map;
  }, [isFirebaseAuthed, liveNotes, demoState.notesByKey, learnerProgressUid]);

  const userCapstone = useMemo(
    () => activeCapstones.find((c) => c.uid === learnerProgressUid),
    [activeCapstones, learnerProgressUid],
  );

  const selectedTopic = useMemo(
    () =>
      selectedTopicId !== null
        ? CURRICULUM_TOPICS.find((t) => t.id === selectedTopicId) ?? null
        : null,
    [selectedTopicId],
  );

  const navigateTo = useCallback(
    (section: NavSection, topicId: number | null) => {
      setHistory((prev) => {
        const current = prev[historyIndex];
        if (current && current.section === section && current.topicId === topicId) {
          return prev;
        }
        const trimmed = prev.slice(0, historyIndex + 1);
        const nextList = [...trimmed, { section, topicId }];
        setHistoryIndex(nextList.length - 1);
        return nextList;
      });
      if (topicId !== null) {
        const topic = CURRICULUM_TOPICS.find((t) => t.id === topicId);
        if (topic) setExpandedModuleIndex(topic.moduleIndex);
      }
    },
    [historyIndex],
  );

  // Guard restricted sections if role changes
  useEffect(() => {
    if (activeSection === 'trainer' && activeUser.role !== 'trainer' && activeUser.role !== 'admin') {
      navigateTo('dashboard', null);
    }
    if (activeSection === 'writer' && activeUser.role !== 'writer' && activeUser.role !== 'admin') {
      navigateTo('dashboard', null);
    }
    if (activeSection === 'admin' && activeUser.role !== 'admin') {
      navigateTo('dashboard', null);
    }
  }, [activeSection, activeUser.role, navigateTo]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [workspaceMode, activeSection, selectedTopicId]);

  // Auth handlers
  const handleDemoSignIn = (
    email: string,
    password: string,
    displayName?: string,
  ): string | null => {
    localMutationTouchedRef.current = true;
    const normalizedEmail = email.toLowerCase();
    if (displayName) {
      if (password.length < 4) {
        return 'Password must be at least 4 characters.';
      }
      const existing = demoState.users.find(
        (u) => u.email.toLowerCase() === normalizedEmail,
      );
      if (existing) {
        setActiveDemoUid(existing.uid);
        setDemoState((prev) => ({
          ...prev,
          isAuthenticated: true,
          activeRole: existing.role,
        }));
      } else {
        const newUid = `student_${Date.now()}`;
        const newUser: UserProfile = {
          uid: newUid,
          email: normalizedEmail,
          displayName,
          role: 'student',
          isDemo: true,
        };
        setActiveDemoUid(newUid);
        setDemoState((prev) => ({
          ...prev,
          isAuthenticated: true,
          activeRole: 'student',
          users: [...prev.users, newUser],
          progressByUid: {
            ...prev.progressByUid,
            [newUid]: {
              uid: newUid,
              displayName,
              role: 'student',
              completedTopicIds: [],
              activeDay: 1,
              updatedAt: new Date().toISOString(),
            },
          },
        }));
      }
      setHubTab('courses');
      setWorkspaceMode('hub');
      navigateTo('dashboard', null);
      return null;
    }

    const matched = demoState.users.find(
      (u) => u.email.toLowerCase() === normalizedEmail,
    );
    if (!matched) {
      return 'Account not found. Switch to Create Account to register.';
    }
    if (password !== 'password') {
      return 'Incorrect password. Please try again.';
    }
    setActiveDemoUid(matched.uid);
    setDemoState((prev) => ({
      ...prev,
      isAuthenticated: true,
      activeRole: matched.role,
    }));
    setHubTab('courses');
    setWorkspaceMode('hub');
    navigateTo('dashboard', null);
    return null;
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    if (!isOnline) {
      setAuthError('Google Sign-In requires an internet connection. Sign in with email for offline access.');
      return;
    }
    try {
      await signInWithGoogleAccount();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In did not complete.',
      );
    }
  };

  const handleSignOut = async () => {
    localMutationTouchedRef.current = true;
    if (isFirebaseAuthed) {
      await signOutGoogleAccount().catch(() => {});
      await writeCachedFirebaseProfile(null);
      setFirebaseProfile(null);
      setPendingSyncCount(0);
    }
    setActiveDemoUid(null);
    setDemoState((prev) => ({ ...prev, isAuthenticated: false }));
    setWorkspaceMode('auth');
    setHistory([{ section: 'dashboard', topicId: null }]);
    setHistoryIndex(0);
  };

  // Learning & CRUD handlers
  const handleToggleComplete = async (topicId: number) => {
    localMutationTouchedRef.current = true;
    const exists = completedTopicIds.includes(topicId);
    const updatedIds = exists
      ? completedTopicIds.filter((id) => id !== topicId)
      : [...completedTopicIds, topicId].sort((a, b) => a - b);

    const topicObj = CURRICULUM_TOPICS.find((t) => t.id === topicId);
    const updatedDay = topicObj ? topicObj.day : currentProgressRecord.activeDay;

    if (isFirebaseAuthed && firebaseProfile) {
      setLiveProgressList((prev) => {
        const others = prev.filter((p) => p.uid !== firebaseProfile.uid);
        return [
          ...others,
          {
            ...currentProgressRecord,
            completedTopicIds: updatedIds,
            activeDay: updatedDay,
            updatedAt: new Date().toISOString(),
          },
        ];
      });
      try {
        await saveFirebaseLearnerProgress(
          firebaseProfile.uid,
          firebaseProfile.displayName,
          firebaseProfile.role,
          updatedIds,
          updatedDay,
        );
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `prog_${Date.now()}`,
            kind: 'progress',
            uid: firebaseProfile.uid,
            payload: {
              displayName: firebaseProfile.displayName,
              role: firebaseProfile.role,
              completedTopicIds: updatedIds,
              activeDay: updatedDay,
            },
            createdAt: new Date().toISOString(),
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to save progress.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        progressByUid: {
          ...prev.progressByUid,
          [learnerProgressUid]: {
            ...(prev.progressByUid[learnerProgressUid] ?? currentProgressRecord),
            completedTopicIds: updatedIds,
            activeDay: updatedDay,
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    }
  };

  const handleSaveNoteAndQuiz = async (
    topicId: number,
    noteText: string,
    quizPassed: boolean,
  ) => {
    localMutationTouchedRef.current = true;
    const record: TopicNoteRecord = {
      uid: learnerProgressUid,
      topicId,
      noteText,
      quizPassed,
      updatedAt: new Date().toISOString(),
    };

    if (isFirebaseAuthed && firebaseProfile) {
      setLiveNotes((prev) => ({ ...prev, [topicId]: record }));
      try {
        await saveFirebaseTopicNote(firebaseProfile.uid, topicId, noteText, quizPassed);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `note_${topicId}_${Date.now()}`,
            kind: 'topicNote',
            uid: firebaseProfile.uid,
            payload: { topicId, noteText, quizPassed },
            createdAt: new Date().toISOString(),
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to save study note.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        notesByKey: {
          ...prev.notesByKey,
          [`${learnerProgressUid}_topic_${topicId}`]: record,
        },
      }));
    }
  };

  const handleSaveCapstone = async (payload: {
    id?: string;
    projectTitle: string;
    domainTopic: string;
    faqCount: number;
    faqSummary: string;
    workflowNotes: string;
    testQuestionsPassed: number;
    status: 'draft' | 'submitted';
  }) => {
    localMutationTouchedRef.current = true;
    const isNew = !payload.id;
    const capId = payload.id ?? `cap_${learnerProgressUid}_${Date.now()}`;
    const nowIso = new Date().toISOString();

    const updated: CapstoneSubmission = {
      id: capId,
      uid: learnerProgressUid,
      authorName: activeUser.displayName,
      projectTitle: payload.projectTitle,
      domainTopic: payload.domainTopic,
      faqCount: payload.faqCount,
      faqSummary: payload.faqSummary,
      workflowNotes: payload.workflowNotes,
      testQuestionsPassed: payload.testQuestionsPassed,
      status: payload.status,
      createdAt: userCapstone?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    if (isFirebaseAuthed && firebaseProfile) {
      setLiveCapstones((prev) => [updated, ...prev.filter((c) => c.id !== capId)]);
      try {
        await upsertFirebaseCapstone(updated, isNew);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `cap_${Date.now()}`,
            kind: 'capstone',
            uid: firebaseProfile.uid,
            payload: { capstone: updated, isNew },
            createdAt: nowIso,
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to save capstone.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        capstones: [updated, ...prev.capstones.filter((c) => c.id !== capId)],
      }));
    }
  };

  const handleAddPeerFeedback = async (payload: {
    capstoneId: string;
    capstoneOwnerUid: string;
    strengths: string;
    suggestion: string;
    rating: number;
  }) => {
    localMutationTouchedRef.current = true;
    const item: PeerFeedbackItem = {
      id: `fb_${Date.now()}`,
      capstoneId: payload.capstoneId,
      capstoneOwnerUid: payload.capstoneOwnerUid,
      reviewerUid: activeUser.uid,
      reviewerName: activeUser.displayName,
      strengths: payload.strengths,
      suggestion: payload.suggestion,
      rating: payload.rating,
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseAuthed && firebaseProfile) {
      setLivePeerFeedback((prev) => [item, ...prev]);
      try {
        await createFirebasePeerFeedback(item);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `pfb_${Date.now()}`,
            kind: 'peerFeedback',
            uid: firebaseProfile.uid,
            payload: item,
            createdAt: new Date().toISOString(),
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to submit peer feedback.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        peerFeedback: [item, ...prev.peerFeedback],
      }));
    }
  };

  const handleReviewCapstone = async (
    capstoneId: string,
    rubricScore: number,
    feedback: string,
  ) => {
    localMutationTouchedRef.current = true;
    if (isFirebaseAuthed) {
      setLiveCapstones((prev) =>
        prev.map((c) =>
          c.id === capstoneId
            ? {
                ...c,
                status: 'reviewed',
                rubricScore,
                instructorFeedback: feedback,
                reviewedBy: activeUser.displayName,
              }
            : c,
        ),
      );
      await reviewFirebaseCapstone(capstoneId, rubricScore, feedback, activeUser.displayName);
    } else {
      setDemoState((prev) => ({
        ...prev,
        capstones: prev.capstones.map((c) =>
          c.id === capstoneId
            ? {
                ...c,
                status: 'reviewed',
                rubricScore,
                instructorFeedback: feedback,
                reviewedBy: activeUser.displayName,
                updatedAt: new Date().toISOString(),
              }
            : c,
        ),
      }));
    }
  };

  const handlePostAnnouncement = async (payload: {
    dayNumber: WorkshopDay;
    title: string;
    body: string;
    resourceUrl?: string;
  }) => {
    localMutationTouchedRef.current = true;
    const ann: AnnouncementItem = {
      id: `ann_${Date.now()}`,
      authorUid: activeUser.uid,
      authorName: activeUser.displayName,
      dayNumber: payload.dayNumber,
      title: payload.title,
      body: payload.body,
      resourceUrl: payload.resourceUrl,
      published: true,
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseAuthed && firebaseProfile) {
      setLiveAnnouncements((prev) => [ann, ...prev]);
      try {
        await createFirebaseAnnouncement(ann);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `ann_${Date.now()}`,
            kind: 'announcement',
            uid: firebaseProfile.uid,
            payload: ann,
            createdAt: new Date().toISOString(),
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to post announcement.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        announcements: [ann, ...prev.announcements],
      }));
    }
  };

  const handleSaveTopicOutcome = async (topicId: number, outcomeText: string) => {
    localMutationTouchedRef.current = true;
    if (isFirebaseAuthed && firebaseProfile) {
      setLiveTopicOutcomes((prev) => ({ ...prev, [topicId]: outcomeText }));
      try {
        await saveFirebaseTopicOutcome(topicId, outcomeText, firebaseProfile.uid);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `out_${topicId}_${Date.now()}`,
            kind: 'topicOutcome',
            uid: firebaseProfile.uid,
            payload: { topicId, outcomeText },
            createdAt: new Date().toISOString(),
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to save topic copy.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        topicOutcomeOverrides: {
          ...prev.topicOutcomeOverrides,
          [topicId]: outcomeText,
        },
      }));
    }
  };

  const handleUpdateCohortSettings = async (name: string, currentDay: WorkshopDay) => {
    localMutationTouchedRef.current = true;
    const next: CohortSettings = {
      name,
      currentDay,
      updatedBy: activeUser.uid,
      updatedAt: new Date().toISOString(),
    };
    if (isFirebaseAuthed && firebaseProfile) {
      setLiveCohort(next);
      try {
        await saveFirebaseCohortSettings(name, currentDay, activeUser.uid);
      } catch (err) {
        if (isNetworkOrOfflineError(err)) {
          await queueOfflineMutation(firebaseProfile.uid, {
            id: `cohort_${Date.now()}`,
            kind: 'cohortSettings',
            uid: firebaseProfile.uid,
            payload: { name, currentDay },
            createdAt: new Date().toISOString(),
          });
        } else {
          setAuthError(err instanceof Error ? err.message : 'Unable to save cohort settings.');
        }
      }
    } else {
      setDemoState((prev) => ({
        ...prev,
        cohortSettings: next,
      }));
    }
  };

  const handleUpdateUserRole = async (targetUid: string, newRole: UserRole) => {
    localMutationTouchedRef.current = true;
    if (isFirebaseAuthed) {
      setLiveUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u)),
      );
      await updateFirebaseUserRole(targetUid, newRole, activeUser.uid);
    } else {
      setDemoState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u)),
      }));
    }
  };

  // Workspace Routing Helpers
  const handleEnterModuleLearning = (moduleIndex: number) => {
    setExpandedModuleIndex(moduleIndex);
    setWorkspaceMode('learning');
    navigateTo('dashboard', null);
  };

  const handleOpenTopicFromHub = (topic: TopicItem) => {
    setExpandedModuleIndex(topic.moduleIndex);
    setWorkspaceMode('learning');
    navigateTo('dashboard', topic.id);
  };

  const handleOpenRoleWorkspace = () => {
    setWorkspaceMode('learning');
    if (activeUser.role === 'trainer') {
      navigateTo('trainer', null);
    } else if (activeUser.role === 'writer') {
      navigateTo('writer', null);
    } else if (activeUser.role === 'admin') {
      navigateTo('admin', null);
    } else {
      navigateTo('dashboard', null);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#080C18] flex items-center justify-center p-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] animate-pulse" />
      </div>
    );
  }

  // Screen 1: Agentverse AuthScreen
  if (workspaceMode === 'auth' && !isFirebaseAuthed) {
    return (
      <>
        <AuthScreen
          onDemoSignIn={handleDemoSignIn}
          onGoogleSignIn={() => void handleGoogleSignIn()}
          authError={authError}
        />
        <OfflineIndicator pendingSyncCount={pendingSyncCount} syncNotice={syncNotice} />
      </>
    );
  }

  // Screen 2: All Courses Hub
  if (workspaceMode === 'hub') {
    return (
      <>
        <CoursesHubView
          user={activeUser}
          cohortName={activeCohortSettings.name}
          activeTab={hubTab}
          onSelectTab={setHubTab}
          progressStats={progressStats}
          completedTopicIds={completedTopicIds}
          announcements={activeAnnouncements}
          userCapstone={userCapstone}
          onEnterModuleLearning={handleEnterModuleLearning}
          onOpenTopic={handleOpenTopicFromHub}
          onOpenRoleWorkspace={handleOpenRoleWorkspace}
          onOpenCertificate={() => {
            setWorkspaceMode('learning');
            navigateTo('certificate', null);
          }}
          onSignOut={() => void handleSignOut()}
        />
        <OfflineIndicator pendingSyncCount={pendingSyncCount} syncNotice={syncNotice} />
      </>
    );
  }

  // Screen 3: Learning Dashboard + Lesson View + Role Consoles
  return (
    <div className="min-h-screen bg-[#080C18] text-slate-100 flex">
      <DashboardSidebar
        activeSection={activeSection}
        selectedTopicId={selectedTopicId}
        completedTopicIds={completedTopicIds}
        user={activeUser}
        progressStats={progressStats}
        canGoBack={historyIndex > 0}
        canGoForward={historyIndex < history.length - 1}
        onGoBack={() => setHistoryIndex((i) => Math.max(0, i - 1))}
        onRefreshView={() => {
          if (firebaseProfile && isOnline) {
            void hydrateLiveData(firebaseProfile);
          }
        }}
        onGoForward={() => setHistoryIndex((i) => Math.min(history.length - 1, i + 1))}
        onSelectSection={(section) => navigateTo(section, null)}
        onOpenAllCourses={() => setWorkspaceMode('hub')}
        onOpenTopic={(id) => navigateTo('dashboard', id)}
        onSignOut={() => void handleSignOut()}
        expandedModuleIndex={expandedModuleIndex}
        onToggleModule={(modIdx) =>
          setExpandedModuleIndex((prev) => (prev === modIdx ? null : modIdx))
        }
      />

      <main className="flex-1 min-w-0 pt-20 lg:pt-8 pb-12 px-4 sm:px-8 max-w-[1260px] mx-auto w-full">
        {authError && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-200 flex items-center justify-between gap-4">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError('')}
              className="font-semibold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {loadingLive ? (
          <div className="space-y-4">
            <div className="h-48 rounded-2xl bg-[#0F1523] border border-slate-800 animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-2xl bg-[#0F1523] border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : selectedTopic ? (
          <TopicDetailView
            topic={selectedTopic}
            outcomeOverride={activeTopicOutcomes[selectedTopic.id]}
            isCompleted={completedTopicIds.includes(selectedTopic.id)}
            noteRecord={notesByTopic[selectedTopic.id]}
            onBackToDashboard={() => navigateTo('dashboard', null)}
            onSelectTopic={(id) => navigateTo('dashboard', id)}
            onToggleComplete={(id) => void handleToggleComplete(id)}
            onSaveNoteAndQuiz={(id, text, passed) =>
              void handleSaveNoteAndQuiz(id, text, passed)
            }
            onOpenCapstoneStudio={() => navigateTo('capstone', null)}
          />
        ) : activeSection === 'dashboard' ? (
          <DashboardOverview
            user={activeUser}
            cohortName={activeCohortSettings.name}
            activeWorkshopDay={activeCohortSettings.currentDay}
            progressStats={progressStats}
            nextTopic={nextTopic}
            announcements={activeAnnouncements}
            userCapstone={userCapstone}
            onOpenTopic={(id) => navigateTo('dashboard', id)}
            onOpenCapstone={() => navigateTo('capstone', null)}
            onOpenCertificate={() => navigateTo('certificate', null)}
          />
        ) : activeSection === 'capstone' ? (
          <CapstoneStudio
            user={activeUser}
            userCapstone={userCapstone}
            allCapstones={activeCapstones}
            peerFeedback={activePeerFeedback}
            onSaveCapstone={(payload) => void handleSaveCapstone(payload)}
            onAddPeerFeedback={(payload) => void handleAddPeerFeedback(payload)}
          />
        ) : activeSection === 'certificate' ? (
          <CertificateStudio
            user={activeUser}
            cohortName={activeCohortSettings.name}
            progressStats={progressStats}
            userCapstone={userCapstone}
            onOpenDashboard={() => navigateTo('dashboard', null)}
            onOpenCapstone={() => navigateTo('capstone', null)}
          />
        ) : activeSection === 'trainer' ? (
          <TrainerConsole
            cohortProgress={activeCohortProgress}
            capstones={activeCapstones}
            announcements={activeAnnouncements}
            currentDay={activeCohortSettings.currentDay}
            onUpdateActiveDay={(day) =>
              void handleUpdateCohortSettings(activeCohortSettings.name, day)
            }
            onReviewCapstone={(id, score, fb) => void handleReviewCapstone(id, score, fb)}
            onPostAnnouncement={(payload) => void handlePostAnnouncement(payload)}
          />
        ) : activeSection === 'writer' ? (
          <WriterConsole
            topicOutcomeOverrides={activeTopicOutcomes}
            announcements={activeAnnouncements}
            onSaveTopicOutcome={(id, text) => void handleSaveTopicOutcome(id, text)}
            onPostAnnouncement={(payload) => void handlePostAnnouncement(payload)}
            onOpenTopic={(id) => navigateTo('dashboard', id)}
          />
        ) : (
          <AdminConsole
            users={activeUsersList}
            currentUserUid={activeUser.uid}
            cohortSettings={activeCohortSettings}
            onUpdateCohortSettings={(name, day) =>
              void handleUpdateCohortSettings(name, day)
            }
            onUpdateUserRole={(uid, role) => void handleUpdateUserRole(uid, role)}
          />
        )}
      </main>
      <OfflineIndicator pendingSyncCount={pendingSyncCount} syncNotice={syncNotice} />
    </div>
  );
}
