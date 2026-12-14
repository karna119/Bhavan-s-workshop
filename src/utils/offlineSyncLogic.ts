import type {
  AnnouncementItem,
  CapstoneSubmission,
  PeerFeedbackItem,
  UserRole,
  WorkshopDay,
} from '../types/lms';

export type SyncMutation =
  | {
      id: string;
      kind: 'progress';
      uid: string;
      payload: {
        displayName: string;
        role: UserRole;
        completedTopicIds: number[];
        activeDay: WorkshopDay;
      };
      createdAt: string;
    }
  | {
      id: string;
      kind: 'topicNote';
      uid: string;
      payload: {
        topicId: number;
        noteText: string;
        quizPassed: boolean;
      };
      createdAt: string;
    }
  | {
      id: string;
      kind: 'capstone';
      uid: string;
      payload: {
        capstone: CapstoneSubmission;
        isNew: boolean;
      };
      createdAt: string;
    }
  | {
      id: string;
      kind: 'peerFeedback';
      uid: string;
      payload: PeerFeedbackItem;
      createdAt: string;
    }
  | {
      id: string;
      kind: 'announcement';
      uid: string;
      payload: AnnouncementItem;
      createdAt: string;
    }
  | {
      id: string;
      kind: 'cohortSettings';
      uid: string;
      payload: {
        name: string;
        currentDay: WorkshopDay;
      };
      createdAt: string;
    }
  | {
      id: string;
      kind: 'topicOutcome';
      uid: string;
      payload: {
        topicId: number;
        outcomeText: string;
      };
      createdAt: string;
    };

function getMutationDedupeKey(m: SyncMutation): string {
  switch (m.kind) {
    case 'progress':
      return `progress:${m.uid}`;
    case 'topicNote':
      return `topicNote:${m.uid}:${m.payload.topicId}`;
    case 'capstone':
      return `capstone:${m.payload.capstone.id}`;
    case 'peerFeedback':
      return `peerFeedback:${m.payload.id}`;
    case 'announcement':
      return `announcement:${m.payload.id}`;
    case 'cohortSettings':
      return 'cohortSettings:workshop-4day';
    case 'topicOutcome':
      return `topicOutcome:${m.payload.topicId}`;
  }
}

export function coalesceSyncMutation(
  existingQueue: SyncMutation[],
  incoming: SyncMutation,
): SyncMutation[] {
  const incomingKey = getMutationDedupeKey(incoming);
  let preservedIsNew = false;

  const filtered = existingQueue.filter((item) => {
    const same = getMutationDedupeKey(item) === incomingKey;
    if (same && item.kind === 'capstone' && item.payload.isNew) {
      preservedIsNew = true;
    }
    return !same;
  });

  if (incoming.kind === 'capstone' && preservedIsNew && !incoming.payload.isNew) {
    return [
      ...filtered,
      {
        ...incoming,
        payload: {
          ...incoming.payload,
          isNew: true,
        },
      },
    ];
  }

  return [...filtered, incoming];
}

export function isNetworkOrOfflineError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }
  const msg =
    error instanceof Error
      ? `${error.name} ${error.message}`.toLowerCase()
      : String(error).toLowerCase();
  return (
    msg.includes('offline') ||
    msg.includes('unavailable') ||
    msg.includes('network') ||
    msg.includes('failed to get document because the client is offline') ||
    msg.includes('err_internet_disconnected')
  );
}

const PAID_DOMAIN_BLOCKLIST = [
  'openai.com/pricing',
  'stripe.com',
  'paypal.com',
  'anthropic.com/pricing',
];

export function isFreeResourceUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const full = `${parsed.hostname}${parsed.pathname}`.toLowerCase();
    return !PAID_DOMAIN_BLOCKLIST.some((blocked) => full.includes(blocked));
  } catch {
    return false;
  }
}
