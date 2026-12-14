import assert from 'node:assert/strict';
import test from 'node:test';
import type { CapstoneSubmission } from '../types/lms';
import {
  buildCertificateSvg,
  evaluateCertificateStatus,
  generateCredentialId,
  sanitizeFilename,
} from './certificateLogic';
import { calculateProgressStats } from './lmsLogic';

test('generateCredentialId produces stable AV-2026 format IDs', () => {
  const idA = generateCredentialId('student_123');
  const idB = generateCredentialId('student_123');
  const idC = generateCredentialId('student_456');

  assert.equal(idA, idB);
  assert.notEqual(idA, idC);
  assert.match(idA, /^AV-2026-[A-F0-9]{4}-[A-F0-9]{4}$/);
});

test('evaluateCertificateStatus transitions from Participation to Completion to Distinction', () => {
  const partialStats = calculateProgressStats([1, 2, 3]);
  const partial = evaluateCertificateStatus(partialStats);
  assert.equal(partial.tier, 'Participation');
  assert.equal(partial.isOfficialComplete, false);

  const allIds = Array.from({ length: 17 }, (_, i) => i + 1);
  const fullStats = calculateProgressStats(allIds);
  const completed = evaluateCertificateStatus(fullStats);
  assert.equal(completed.tier, 'Completion');
  assert.equal(completed.isOfficialComplete, true);

  const reviewedCapstone: CapstoneSubmission = {
    id: 'cap_1',
    uid: 'u1',
    authorName: 'Alex Student',
    projectTitle: 'Campus Helper Bot',
    domainTopic: 'Student Services',
    faqCount: 15,
    faqSummary: '15 FAQs verified in Sheets',
    workflowNotes: 'Webhook + Gemini + Sheets logger',
    testQuestionsPassed: 10,
    status: 'reviewed',
    rubricScore: 92,
    createdAt: '2026-12-19T10:00:00Z',
    updatedAt: '2026-12-19T10:00:00Z',
  };
  const distinction = evaluateCertificateStatus(fullStats, reviewedCapstone);
  assert.equal(distinction.tier, 'Distinction');
  assert.equal(distinction.titleText, 'Certificate of Excellence');
});

test('buildCertificateSvg escapes special XML characters and includes required metadata', () => {
  const svg = buildCertificateSvg({
    recipientName: 'Riya <Sharma> & Co',
    credentialId: 'AV-2026-1A2B-3C4D',
    tier: 'Completion',
    titleText: 'Certificate of Completion',
    programName: 'Agentverse',
    programDates: '16-12-2026 to 19-12-2026',
    issuedDate: '19-12-2026',
    cohortName: 'Agentverse (16-12-2026 to 19-12-2026)',
    modulesMastered: 6,
    topicsCompleted: 17,
    totalTopics: 17,
    theme: 'white',
  });

  assert.equal(svg.includes('<script>'), false);
  assert.equal(svg.includes('Riya &lt;Sharma&gt; &amp; Co'), true);
  assert.equal(svg.includes('AV-2026-1A2B-3C4D'), true);
  assert.equal(svg.includes('16-12-2026 to 19-12-2026'), true);
  assert.equal(svg.includes('Dr.Karunakar Pothuganti'), true);
  assert.equal(svg.includes('Program Director'), true);
  assert.equal(svg.includes('borderLattice'), true);
  assert.equal(sanitizeFilename('Riya Sharma!'), 'riya-sharma');
});
