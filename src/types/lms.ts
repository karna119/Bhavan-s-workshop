export type UserRole = 'student' | 'trainer' | 'writer' | 'admin';

export type WorkshopDay = 1 | 2 | 3 | 4;

export type HubTab = 'profile' | 'courses' | 'mentor' | 'active' | 'finished';

export type WorkspaceMode = 'auth' | 'hub' | 'learning';

export type NavSection =
  | 'dashboard'
  | 'capstone'
  | 'certificate'
  | 'trainer'
  | 'writer'
  | 'admin';

export type LabKind =
  | 'ai-evolution'
  | 'prompt-rtcf'
  | 'teachable-sim'
  | 'n8n-workflow'
  | 'agent-safety'
  | 'capstone-prep';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicItem {
  id: number;
  day: WorkshopDay;
  moduleIndex: number;
  moduleName: string;
  topic: string;
  subtopics: string[];
  learningOutcome: string;
  labKind: LabKind;
  quiz: QuizQuestion[];
}

export interface ModuleSummary {
  moduleIndex: number;
  moduleName: string;
  day: WorkshopDay;
  description: string;
  accentColor: string;
}

export interface DaySummary {
  day: WorkshopDay;
  title: string;
  focus: string;
  moduleNames: string[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isDemo?: boolean;
}

export interface LearnerProgressRecord {
  uid: string;
  displayName: string;
  role: UserRole;
  completedTopicIds: number[];
  activeDay: WorkshopDay;
  updatedAt: string;
}

export interface TopicNoteRecord {
  uid: string;
  topicId: number;
  noteText: string;
  quizPassed: boolean;
  updatedAt: string;
}

export type CapstoneStatus = 'draft' | 'submitted' | 'reviewed';

export interface CapstoneSubmission {
  id: string;
  uid: string;
  authorName: string;
  projectTitle: string;
  domainTopic: string;
  faqCount: number;
  faqSummary: string;
  workflowNotes: string;
  testQuestionsPassed: number;
  status: CapstoneStatus;
  instructorFeedback?: string;
  rubricScore?: number;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PeerFeedbackItem {
  id: string;
  capstoneId: string;
  capstoneOwnerUid: string;
  reviewerUid: string;
  reviewerName: string;
  strengths: string;
  suggestion: string;
  rating: number;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  authorUid: string;
  authorName: string;
  dayNumber: WorkshopDay;
  title: string;
  body: string;
  resourceUrl?: string;
  published: boolean;
  createdAt: string;
}

export interface CohortSettings {
  name: string;
  currentDay: WorkshopDay;
  updatedBy: string;
  updatedAt: string;
}
