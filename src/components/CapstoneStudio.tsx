import { CheckCircle2, MessageSquarePlus, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  CapstoneSubmission,
  PeerFeedbackItem,
  UserProfile,
} from '../types/lms';
import { canUserEditCapstone, validateCapstonePayload } from '../utils/lmsLogic';

interface CapstoneStudioProps {
  user: UserProfile;
  userCapstone: CapstoneSubmission | undefined;
  allCapstones: CapstoneSubmission[];
  peerFeedback: PeerFeedbackItem[];
  onSaveCapstone: (payload: {
    id?: string;
    projectTitle: string;
    domainTopic: string;
    faqCount: number;
    faqSummary: string;
    workflowNotes: string;
    testQuestionsPassed: number;
    status: 'draft' | 'submitted';
  }) => void;
  onAddPeerFeedback: (payload: {
    capstoneId: string;
    capstoneOwnerUid: string;
    strengths: string;
    suggestion: string;
    rating: number;
  }) => void;
}

export function CapstoneStudio({
  user,
  userCapstone,
  allCapstones,
  peerFeedback,
  onSaveCapstone,
  onAddPeerFeedback,
}: CapstoneStudioProps) {
  const [activeTab, setActiveTab] = useState<'build' | 'showcase'>('build');

  const [projectTitle, setProjectTitle] = useState(userCapstone?.projectTitle ?? '');
  const [domainTopic, setDomainTopic] = useState(userCapstone?.domainTopic ?? '');
  const [faqCount, setFaqCount] = useState<number>(userCapstone?.faqCount ?? 15);
  const [faqSummary, setFaqSummary] = useState(userCapstone?.faqSummary ?? '');
  const [workflowNotes, setWorkflowNotes] = useState(userCapstone?.workflowNotes ?? '');
  const [testQuestionsPassed, setTestQuestionsPassed] = useState<number>(
    userCapstone?.testQuestionsPassed ?? 0,
  );
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [saveMessage, setSaveMessage] = useState<string>('');

  const [selectedCapstoneId, setSelectedCapstoneId] = useState<string>('');
  const [strengths, setStrengths] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [rating, setRating] = useState(5);
  const [feedbackError, setFeedbackError] = useState('');

  useEffect(() => {
    if (userCapstone) {
      setProjectTitle(userCapstone.projectTitle);
      setDomainTopic(userCapstone.domainTopic);
      setFaqCount(userCapstone.faqCount);
      setFaqSummary(userCapstone.faqSummary);
      setWorkflowNotes(userCapstone.workflowNotes);
      setTestQuestionsPassed(userCapstone.testQuestionsPassed);
    }
  }, [userCapstone]);

  const editable = userCapstone
    ? canUserEditCapstone(user.role, user.uid, userCapstone)
    : true;

  const handleSubmitCapstone = (targetStatus: 'draft' | 'submitted') => {
    const check = validateCapstonePayload({
      projectTitle,
      domainTopic,
      faqCount: Number(faqCount),
      faqSummary,
      workflowNotes,
      testQuestionsPassed: Number(testQuestionsPassed),
    });

    if (!check.valid) {
      setFormErrors(check.errors);
      setSaveMessage('');
      return;
    }

    setFormErrors([]);
    onSaveCapstone({
      id: userCapstone?.id,
      projectTitle: projectTitle.trim(),
      domainTopic: domainTopic.trim(),
      faqCount: Number(faqCount),
      faqSummary: faqSummary.trim(),
      workflowNotes: workflowNotes.trim(),
      testQuestionsPassed: Number(testQuestionsPassed),
      status: targetStatus,
    });
    setSaveMessage(
      targetStatus === 'submitted'
        ? 'Capstone submitted for Trainer review and Demo Showcase.'
        : 'Capstone draft saved.',
    );
  };

  const showcaseCapstones = allCapstones.filter(
    (c) => c.status === 'submitted' || c.status === 'reviewed',
  );

  const handlePostFeedback = (cap: CapstoneSubmission) => {
    if (strengths.trim().length < 3) {
      setFeedbackError('Please enter at least a short strength note before submitting feedback.');
      return;
    }
    setFeedbackError('');
    onAddPeerFeedback({
      capstoneId: cap.id,
      capstoneOwnerUid: cap.uid,
      strengths: strengths.trim(),
      suggestion: suggestion.trim() || 'Clear demo structure.',
      rating,
    });
    setStrengths('');
    setSuggestion('');
    setSelectedCapstoneId('');
  };

  return (
    <div className="space-y-6">
      {/* Studio Banner */}
      <section className="bg-[#0F1523] border border-slate-800 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-orange-400">
              Day 4 · Module 06: Capstone Project · Topics 16 & 17
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold text-white text-balance">
              Capstone Build, 10-Question Test & Demo Studio
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-2xl">
              Choose a domain topic, write 15 structured FAQs in Google Sheets, build your n8n
              chatbot + logging workflow, verify 10 test questions, and share peer feedback during
              5-minute live demos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0A0F1C] border border-slate-800 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveTab('build')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'build'
                  ? 'bg-[#F97316] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              My Plan & Submission
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('showcase')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'showcase'
                  ? 'bg-[#F97316] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Demo Showcase & Peer Feedback ({showcaseCapstones.length})
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#0A0F1C] border-t lg:border-t-0 lg:border-l border-slate-800 min-h-[180px]">
          <img
            src="/src/assets/images/capstone_showcase_art_1797136123977.jpg"
            alt="Agentic FAQ workflow architecture diagram"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {activeTab === 'build' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-8 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Capstone Project Specification
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Status:{' '}
                  <strong className="text-white capitalize">
                    {userCapstone?.status ?? 'Not started'}
                  </strong>
                  {userCapstone?.status === 'reviewed' &&
                    ` · Score ${userCapstone.rubricScore ?? 0}/100`}
                </p>
              </div>
              {!editable && (
                <span className="text-xs font-semibold text-emerald-400">
                  Locked after Trainer Review
                </span>
              )}
            </div>

            {formErrors.length > 0 && (
              <div className="p-4 rounded-xl bg-red-950/60 border border-red-800/70 space-y-1">
                {formErrors.map((err) => (
                  <p key={err} className="text-xs text-red-200">
                    {err}
                  </p>
                ))}
              </div>
            )}

            {saveMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-700/60 text-xs font-medium text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{saveMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cap-title" className="block text-xs font-semibold text-slate-300 mb-1">
                  Capstone Project Title
                </label>
                <input
                  id="cap-title"
                  type="text"
                  disabled={!editable}
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="e.g., Campus Library FAQ Agent"
                  className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 disabled:opacity-60 focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label
                  htmlFor="cap-domain"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Chosen Domain Topic
                </label>
                <input
                  id="cap-domain"
                  type="text"
                  disabled={!editable}
                  value={domainTopic}
                  onChange={(e) => setDomainTopic(e.target.value)}
                  placeholder="e.g., Student Services & Library Rules"
                  className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 disabled:opacity-60 focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label
                  htmlFor="cap-faq-count"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Google Sheets FAQ Rows Written (Target: 15)
                </label>
                <input
                  id="cap-faq-count"
                  type="number"
                  min={0}
                  max={50}
                  disabled={!editable}
                  value={faqCount}
                  onChange={(e) => setFaqCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0A0F1C] border border-slate-800 rounded-xl text-white disabled:opacity-60 focus:outline-none focus:border-[#F97316]"
                />
              </div>

              <div>
                <label
                  htmlFor="cap-test-passed"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Test Questions Passed (Out of 10)
                </label>
                <input
                  id="cap-test-passed"
                  type="number"
                  min={0}
                  max={10}
                  disabled={!editable}
                  value={testQuestionsPassed}
                  onChange={(e) => setTestQuestionsPassed(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#0A0F1C] border border-slate-800 rounded-xl text-white disabled:opacity-60 focus:outline-none focus:border-[#F97316]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cap-faq-summary"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                15 FAQs Coverage & Safety Guardrail Summary
              </label>
              <textarea
                id="cap-faq-summary"
                rows={4}
                disabled={!editable}
                value={faqSummary}
                onChange={(e) => setFaqSummary(e.target.value)}
                placeholder="Summarize the 15 FAQ categories in your Google Sheet and describe how you tested the 'I don't know' fallback..."
                className="w-full p-3 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 disabled:opacity-60 focus:outline-none focus:border-[#F97316]"
              />
            </div>

            <div>
              <label
                htmlFor="cap-workflow-notes"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                n8n Chatbot & Logging Workflow Architecture
              </label>
              <textarea
                id="cap-workflow-notes"
                rows={3}
                disabled={!editable}
                value={workflowNotes}
                onChange={(e) => setWorkflowNotes(e.target.value)}
                placeholder="Describe your Chat Trigger -> AI Agent -> Memory -> Google Sheets FAQ & conversation logging nodes..."
                className="w-full p-3 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500 disabled:opacity-60 focus:outline-none focus:border-[#F97316]"
              />
            </div>

            {editable && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => handleSubmitCapstone('draft')}
                  className="px-4 py-2 text-xs font-semibold text-slate-200 bg-[#161F33] border border-slate-700 rounded-xl hover:bg-[#1E2942]"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitCapstone('submitted')}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Capstone</span>
                </button>
              </div>
            )}
          </section>

          <aside className="xl:col-span-4 space-y-6">
            <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-white">Capstone Checklist</h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center justify-between">
                  <span>1. Topic & domain chosen</span>
                  <span className="font-mono font-semibold text-orange-400">
                    {domainTopic.trim().length >= 2 ? 'Ready' : 'Pending'}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>2. 15 FAQs written in Sheets</span>
                  <span className="font-mono tabular-nums font-semibold text-orange-400">
                    {faqCount}/15
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>3. Chatbot + logging workflow</span>
                  <span className="font-mono font-semibold text-orange-400">
                    {workflowNotes.trim().length >= 10 ? 'Ready' : 'Pending'}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span>4. 10 test questions verified</span>
                  <span className="font-mono tabular-nums font-semibold text-orange-400">
                    {testQuestionsPassed}/10
                  </span>
                </li>
              </ul>
            </div>

            {userCapstone?.instructorFeedback && (
              <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-2">
                <p className="text-xs font-semibold text-emerald-400">
                  Trainer Review · {userCapstone.rubricScore ?? 0}/100
                </p>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {userCapstone.instructorFeedback}
                </p>
                <p className="text-xs text-slate-400">
                  Reviewed by {userCapstone.reviewedBy || 'Workshop Trainer'}
                </p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <div className="space-y-4">
          {showcaseCapstones.length === 0 ? (
            <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-10 text-center">
              <p className="text-sm font-semibold text-white">No submitted capstones yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Submit your Capstone plan to appear in the 5-minute demo showcase.
              </p>
            </div>
          ) : (
            showcaseCapstones.map((cap) => {
              const feedbackList = peerFeedback.filter((f) => f.capstoneId === cap.id);
              const isAdding = selectedCapstoneId === cap.id;

              return (
                <article
                  key={cap.id}
                  className="bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        {cap.authorName} · {cap.domainTopic} · {cap.faqCount} FAQs ·{' '}
                        {cap.testQuestionsPassed}/10 Tests Passed
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-white">
                        {cap.projectTitle}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        cap.status === 'reviewed' ? 'text-emerald-400' : 'text-orange-400'
                      }`}
                    >
                      {cap.status === 'reviewed'
                        ? `Reviewed (${cap.rubricScore ?? 0}/100)`
                        : 'Submitted for Demo'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 mb-1">FAQ Scope</p>
                      <p>{cap.faqSummary}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 mb-1">
                        Workflow Architecture
                      </p>
                      <p>{cap.workflowNotes}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">
                        Peer Feedback ({feedbackList.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedCapstoneId(isAdding ? '' : cap.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400 hover:text-orange-300"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        <span>{isAdding ? 'Cancel Feedback' : 'Add Peer Feedback'}</span>
                      </button>
                    </div>

                    {feedbackList.length > 0 && (
                      <div className="space-y-2">
                        {feedbackList.map((fb) => (
                          <div
                            key={fb.id}
                            className="p-3 rounded-xl bg-[#0A0F1C] border border-slate-800 text-xs space-y-1"
                          >
                            <p className="font-semibold text-white">
                              {fb.reviewerName} · Rating {fb.rating}/5
                            </p>
                            <p className="text-slate-300">
                              <strong className="text-white">Strengths:</strong> {fb.strengths}
                            </p>
                            <p className="text-slate-400">
                              <strong className="text-slate-200">Suggestion:</strong>{' '}
                              {fb.suggestion}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {isAdding && (
                      <div className="p-4 rounded-xl bg-[#0A0F1C] border border-slate-800 space-y-3">
                        {feedbackError && <p className="text-xs text-red-400">{feedbackError}</p>}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-3">
                            <label
                              htmlFor={`fb-strength-${cap.id}`}
                              className="block text-xs font-semibold text-slate-300 mb-1"
                            >
                              Demo Strengths
                            </label>
                            <input
                              id={`fb-strength-${cap.id}`}
                              type="text"
                              value={strengths}
                              onChange={(e) => setStrengths(e.target.value)}
                              placeholder="What worked well in their 5-minute demo?"
                              className="w-full px-3 py-2 text-xs bg-[#080C18] border border-slate-800 rounded-lg text-white placeholder:text-slate-500"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`fb-rating-${cap.id}`}
                              className="block text-xs font-semibold text-slate-300 mb-1"
                            >
                              Demo Rating (1–5)
                            </label>
                            <select
                              id={`fb-rating-${cap.id}`}
                              value={rating}
                              onChange={(e) => setRating(Number(e.target.value))}
                              className="w-full px-3 py-2 text-xs bg-[#080C18] border border-slate-800 rounded-lg text-white"
                            >
                              {[5, 4, 3, 2, 1].map((n) => (
                                <option key={n} value={n}>
                                  {n} / 5
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor={`fb-suggest-${cap.id}`}
                            className="block text-xs font-semibold text-slate-300 mb-1"
                          >
                            Improvement Suggestion
                          </label>
                          <input
                            id={`fb-suggest-${cap.id}`}
                            type="text"
                            value={suggestion}
                            onChange={(e) => setSuggestion(e.target.value)}
                            placeholder="One edge case or FAQ improvement to consider..."
                            className="w-full px-3 py-2 text-xs bg-[#080C18] border border-slate-800 rounded-lg text-white placeholder:text-slate-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handlePostFeedback(cap)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C]"
                        >
                          Submit Peer Feedback
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
