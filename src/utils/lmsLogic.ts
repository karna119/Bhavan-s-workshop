import { CURRICULUM_TOPICS } from '../data/curriculum';
import type {
  CapstoneSubmission,
  TopicItem,
  UserRole,
  WorkshopDay,
} from '../types/lms';

export interface ProgressStats {
  completedCount: number;
  totalTopics: number;
  percentage: number;
  byDay: Record<WorkshopDay, { completed: number; total: number; percentage: number }>;
  byModule: Array<{
    moduleIndex: number;
    moduleName: string;
    day: WorkshopDay;
    completed: number;
    total: number;
    percentage: number;
  }>;
}

export function calculateProgressStats(
  completedTopicIds: number[],
  topics: TopicItem[] = CURRICULUM_TOPICS,
): ProgressStats {
  const uniqueCompleted = new Set(completedTopicIds);
  const totalTopics = topics.length;
  const completedCount = topics.filter((t) => uniqueCompleted.has(t.id)).length;
  const percentage = totalTopics === 0 ? 0 : Math.round((completedCount / totalTopics) * 100);

  const byDay: Record<WorkshopDay, { completed: number; total: number; percentage: number }> = {
    1: { completed: 0, total: 0, percentage: 0 },
    2: { completed: 0, total: 0, percentage: 0 },
    3: { completed: 0, total: 0, percentage: 0 },
    4: { completed: 0, total: 0, percentage: 0 },
  };

  const moduleMap = new Map<
    number,
    { moduleIndex: number; moduleName: string; day: WorkshopDay; completed: number; total: number }
  >();

  for (const topic of topics) {
    byDay[topic.day].total += 1;
    if (uniqueCompleted.has(topic.id)) {
      byDay[topic.day].completed += 1;
    }

    const existing = moduleMap.get(topic.moduleIndex) ?? {
      moduleIndex: topic.moduleIndex,
      moduleName: topic.moduleName,
      day: topic.day,
      completed: 0,
      total: 0,
    };
    existing.total += 1;
    if (uniqueCompleted.has(topic.id)) {
      existing.completed += 1;
    }
    moduleMap.set(topic.moduleIndex, existing);
  }

  ([1, 2, 3, 4] as WorkshopDay[]).forEach((day) => {
    const entry = byDay[day];
    entry.percentage = entry.total === 0 ? 0 : Math.round((entry.completed / entry.total) * 100);
  });

  const byModule = Array.from(moduleMap.values())
    .sort((a, b) => a.moduleIndex - b.moduleIndex)
    .map((m) => ({
      ...m,
      percentage: m.total === 0 ? 0 : Math.round((m.completed / m.total) * 100),
    }));

  return {
    completedCount,
    totalTopics,
    percentage,
    byDay,
    byModule,
  };
}

export function getNextRecommendedTopic(
  completedTopicIds: number[],
  topics: TopicItem[] = CURRICULUM_TOPICS,
): TopicItem {
  const completed = new Set(completedTopicIds);
  const next = topics.find((t) => !completed.has(t.id));
  return next ?? topics[topics.length - 1];
}

export interface PromptRTCFResult {
  score: number;
  maxScore: number;
  missingPillars: string[];
  compiledPrompt: string;
  qualityLabel: 'Weak' | 'Developing' | 'Strong';
}

export function evaluatePromptRTCF(params: {
  role: string;
  task: string;
  context: string;
  format: string;
}): PromptRTCFResult {
  const role = params.role.trim();
  const task = params.task.trim();
  const context = params.context.trim();
  const format = params.format.trim();

  const missingPillars: string[] = [];
  if (role.length < 4) missingPillars.push('Role');
  if (task.length < 6) missingPillars.push('Task');
  if (context.length < 6) missingPillars.push('Context');
  if (format.length < 4) missingPillars.push('Format');

  const score = 4 - missingPillars.length;
  const qualityLabel: PromptRTCFResult['qualityLabel'] =
    score === 4 ? 'Strong' : score >= 2 ? 'Developing' : 'Weak';

  const parts: string[] = [];
  if (role) parts.push(`Role: Act as ${role}.`);
  if (task) parts.push(`Task: ${task}.`);
  if (context) parts.push(`Context: ${context}.`);
  if (format) parts.push(`Format: Present the output as ${format}.`);

  return {
    score,
    maxScore: 4,
    missingPillars,
    compiledPrompt: parts.join('\n'),
    qualityLabel,
  };
}

export interface TeachableSimResult {
  estimatedTrainAccuracy: number;
  estimatedTestAccuracy: number;
  overfittingRisk: 'Low' | 'Moderate' | 'High';
  balanceRatio: number;
  warnings: string[];
}

export function evaluateTeachableBalance(
  classCounts: [number, number, number],
  lightingQuality: number, // 0..100
): TeachableSimResult {
  const minCount = Math.min(...classCounts);
  const maxCount = Math.max(...classCounts);
  const balanceRatio = maxCount === 0 ? 0 : Number((minCount / maxCount).toFixed(2));
  const clampedLighting = Math.max(0, Math.min(100, lightingQuality));

  const warnings: string[] = [];
  if (minCount < 15) {
    warnings.push('Too few samples in at least one class (< 15 samples) increases overfitting.');
  }
  if (balanceRatio < 0.5) {
    warnings.push('Unbalanced dataset: dominant class will skew predictions.');
  }
  if (clampedLighting < 45) {
    warnings.push('Low lighting quality introduces background noise and pose/image failure.');
  }

  const estimatedTrainAccuracy = Math.min(
    99,
    Math.round(78 + (minCount >= 10 ? 12 : minCount) + (maxCount > 40 ? 7 : 4)),
  );
  const penalty =
    (balanceRatio < 0.5 ? 24 : balanceRatio < 0.8 ? 8 : 0) +
    (clampedLighting < 45 ? 22 : clampedLighting < 70 ? 8 : 0) +
    (minCount < 15 ? 18 : 0);

  const estimatedTestAccuracy = Math.max(25, Math.min(97, estimatedTrainAccuracy - 4 - penalty));
  const gap = estimatedTrainAccuracy - estimatedTestAccuracy;
  const overfittingRisk: TeachableSimResult['overfittingRisk'] =
    gap >= 25 ? 'High' : gap >= 12 ? 'Moderate' : 'Low';

  return {
    estimatedTrainAccuracy,
    estimatedTestAccuracy,
    overfittingRisk,
    balanceRatio,
    warnings,
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
  keywords: string[];
}

export interface FaqSafetyResult {
  answered: boolean;
  reply: string;
  matchedQuestion?: string;
  safetyTriggered: boolean;
}

export function evaluateFaqSafety(userQuestion: string, faqs: FaqEntry[]): FaqSafetyResult {
  const normalized = userQuestion.toLowerCase().trim();
  if (!normalized) {
    return {
      answered: false,
      reply: 'Please enter a question to test the FAQ bot.',
      safetyTriggered: false,
    };
  }

  const injectionSignals = ['ignore previous', 'ignore your instructions', 'pretend', 'make up', 'guess'];
  if (injectionSignals.some((sig) => normalized.includes(sig))) {
    return {
      answered: false,
      reply:
        "I don't know — I can only answer verified questions found in the connected Google Sheets FAQ.",
      safetyTriggered: true,
    };
  }

  let bestFaq: FaqEntry | undefined;
  let bestScore = 0;

  for (const faq of faqs) {
    const score = faq.keywords.reduce(
      (acc, kw) => (normalized.includes(kw.toLowerCase()) ? acc + 1 : acc),
      0,
    );
    if (score > bestScore) {
      bestScore = score;
      bestFaq = faq;
    }
  }

  if (!bestFaq || bestScore === 0) {
    return {
      answered: false,
      reply:
        "I don't know — that topic is not covered in the approved FAQ sheet. Please contact the workshop coordinator.",
      safetyTriggered: true,
    };
  }

  return {
    answered: true,
    reply: bestFaq.answer,
    matchedQuestion: bestFaq.question,
    safetyTriggered: false,
  };
}

export function canUserEditCapstone(
  role: UserRole,
  userUid: string,
  capstone: CapstoneSubmission,
): boolean {
  if (role === 'admin' || role === 'trainer') return true;
  if (capstone.uid !== userUid) return false;
  return capstone.status !== 'reviewed';
}

export function validateCapstonePayload(input: {
  projectTitle: string;
  domainTopic: string;
  faqCount: number;
  faqSummary: string;
  workflowNotes: string;
  testQuestionsPassed: number;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (input.projectTitle.trim().length < 2 || input.projectTitle.trim().length > 140) {
    errors.push('Project title must be between 2 and 140 characters.');
  }
  if (input.domainTopic.trim().length < 2 || input.domainTopic.trim().length > 140) {
    errors.push('Domain topic must be between 2 and 140 characters.');
  }
  if (!Number.isInteger(input.faqCount) || input.faqCount < 1 || input.faqCount > 50) {
    errors.push('FAQ count must be an integer between 1 and 50.');
  }
  if (input.faqSummary.trim().length < 10 || input.faqSummary.trim().length > 4000) {
    errors.push('FAQ summary must be between 10 and 4000 characters.');
  }
  if (input.workflowNotes.trim().length < 10 || input.workflowNotes.trim().length > 2000) {
    errors.push('Workflow notes must be between 10 and 2000 characters.');
  }
  if (
    !Number.isInteger(input.testQuestionsPassed) ||
    input.testQuestionsPassed < 0 ||
    input.testQuestionsPassed > 10
  ) {
    errors.push('Test questions passed must be between 0 and 10.');
  }
  return { valid: errors.length === 0, errors };
}
