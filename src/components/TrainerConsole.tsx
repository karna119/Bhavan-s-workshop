import { CheckCircle2, Megaphone, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AnnouncementItem,
  CapstoneSubmission,
  LearnerProgressRecord,
  WorkshopDay,
} from '../types/lms';

interface TrainerConsoleProps {
  cohortProgress: LearnerProgressRecord[];
  capstones: CapstoneSubmission[];
  announcements: AnnouncementItem[];
  currentDay: WorkshopDay;
  onUpdateActiveDay: (day: WorkshopDay) => void;
  onReviewCapstone: (capstoneId: string, rubricScore: number, feedback: string) => void;
  onPostAnnouncement: (payload: {
    dayNumber: WorkshopDay;
    title: string;
    body: string;
    resourceUrl?: string;
  }) => void;
}

export function TrainerConsole({
  cohortProgress,
  capstones,
  announcements,
  currentDay,
  onUpdateActiveDay,
  onReviewCapstone,
  onPostAnnouncement,
}: TrainerConsoleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rubricScore, setRubricScore] = useState(90);
  const [feedbackText, setFeedbackText] = useState('');

  const [annDay, setAnnDay] = useState<WorkshopDay>(currentDay);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annUrl, setAnnUrl] = useState('');
  const [annMessage, setAnnMessage] = useState('');

  const filteredLearners = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return cohortProgress.filter((l) =>
      q ? l.displayName.toLowerCase().includes(q) : true,
    );
  }, [cohortProgress, searchTerm]);

  const handleOpenReview = (cap: CapstoneSubmission) => {
    setReviewingId(cap.id);
    setRubricScore(cap.rubricScore ?? 90);
    setFeedbackText(cap.instructorFeedback ?? '');
  };

  const handleSubmitReview = (capstoneId: string) => {
    if (feedbackText.trim().length < 4) return;
    onReviewCapstone(capstoneId, rubricScore, feedbackText.trim());
    setReviewingId(null);
    setFeedbackText('');
  };

  const handlePublishAnnouncement = () => {
    if (annTitle.trim().length < 2 || annBody.trim().length < 4) return;
    onPostAnnouncement({
      dayNumber: annDay,
      title: annTitle.trim(),
      body: annBody.trim(),
      resourceUrl: annUrl.trim() || undefined,
    });
    setAnnTitle('');
    setAnnBody('');
    setAnnUrl('');
    setAnnMessage('Announcement published to cohort dashboard.');
    setTimeout(() => setAnnMessage(''), 2500);
  };

  const pendingReviewsCount = capstones.filter((c) => c.status === 'submitted').length;
  const avgCompletion =
    cohortProgress.length === 0
      ? 0
      : Math.round(
          cohortProgress.reduce(
            (acc, l) => acc + (l.completedTopicIds.length / 17) * 100,
            0,
          ) / cohortProgress.length,
        );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider">
          Trainer Workspace
        </p>
        <h1 className="font-display text-2xl font-bold text-white mt-1">
          Trainer Hub & Cohort Reviews
        </h1>
      </div>

      {/* Trainer KPI Strip & Active Day Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-400">Cohort Participants</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {cohortProgress.length} Learners
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {avgCompletion}% average topic completion
          </p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-400">Pending Capstone Reviews</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {pendingReviewsCount} Submissions
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {capstones.filter((c) => c.status === 'reviewed').length} already reviewed
          </p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Live Cohort Focus Day</p>
            <p className="mt-1 text-xs text-slate-300">
              Highlights the active day across learner dashboards
            </p>
          </div>
          <div className="mt-3 flex items-center gap-1 p-1 bg-[#0A0F1C] border border-slate-800 rounded-xl">
            {([1, 2, 3, 4] as WorkshopDay[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onUpdateActiveDay(d)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  currentDay === d
                    ? 'bg-[#F97316] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Day {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Capstone Review Queue */}
      <section className="bg-[#0F1523] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="font-display text-lg font-bold text-white">Capstone Review Queue</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluate 15-FAQ coverage, safety guardrails, and 10-question test outcomes
          </p>
        </div>

        <div className="divide-y divide-slate-800">
          {capstones.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No capstone submissions yet.
            </div>
          ) : (
            capstones.map((cap) => {
              const isReviewing = reviewingId === cap.id;
              return (
                <div key={cap.id} className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        {cap.authorName} · {cap.domainTopic} · {cap.faqCount} FAQs ·{' '}
                        {cap.testQuestionsPassed}/10 Tests
                      </p>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        {cap.projectTitle}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-semibold ${
                          cap.status === 'reviewed'
                            ? 'text-emerald-400'
                            : cap.status === 'submitted'
                              ? 'text-amber-400'
                              : 'text-slate-400'
                        }`}
                      >
                        {cap.status === 'reviewed'
                          ? `Reviewed (${cap.rubricScore ?? 0}/100)`
                          : cap.status === 'submitted'
                            ? 'Needs Review'
                            : 'Draft'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          isReviewing ? setReviewingId(null) : handleOpenReview(cap)
                        }
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C] whitespace-nowrap"
                      >
                        {isReviewing ? 'Close' : 'Grade & Review'}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{cap.faqSummary}</p>

                  {isReviewing && (
                    <div className="p-4 rounded-xl bg-[#0A0F1C] border border-slate-800 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label
                            htmlFor={`rubric-score-${cap.id}`}
                            className="block text-xs font-semibold text-slate-300 mb-1"
                          >
                            Rubric Score (0–100)
                          </label>
                          <input
                            id={`rubric-score-${cap.id}`}
                            type="number"
                            min={0}
                            max={100}
                            value={rubricScore}
                            onChange={(e) => setRubricScore(Number(e.target.value))}
                            className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#080C18] border border-slate-800 rounded-lg text-white"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label
                            htmlFor={`rubric-feedback-${cap.id}`}
                            className="block text-xs font-semibold text-slate-300 mb-1"
                          >
                            Trainer Feedback
                          </label>
                          <input
                            id={`rubric-feedback-${cap.id}`}
                            type="text"
                            value={feedbackText}
                            onChange={(e) => setFeedbackText(e.target.value)}
                            placeholder="Evaluate FAQ quality, 'I don't know' safety, and demo clarity..."
                            className="w-full px-3 py-2 text-sm bg-[#080C18] border border-slate-800 rounded-lg text-white placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSubmitReview(cap.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Publish Review</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Cohort Progress Roster */}
        <section className="xl:col-span-7 bg-[#0F1523] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-white">
              Cohort Progress Roster
            </h2>
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="cohort-roster-search" className="sr-only">
                Search cohort learners
              </label>
              <input
                id="cohort-roster-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter learner..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#0A0F1C] border border-slate-800 rounded-lg text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0A0F1C] text-xs font-semibold text-slate-400">
                  <th className="py-3 px-5">Participant</th>
                  <th className="py-3 px-4">Active Day</th>
                  <th className="py-3 px-4 text-right">Topics Completed</th>
                  <th className="py-3 px-5 text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                {filteredLearners.map((learner) => {
                  const count = learner.completedTopicIds.length;
                  const pct = Math.round((count / 17) * 100);
                  return (
                    <tr key={learner.uid} className="hover:bg-[#141C2F]/60">
                      <td className="py-3 px-5 font-medium text-white">
                        {learner.displayName}
                      </td>
                      <td className="py-3 px-4 text-slate-300 tabular-nums">
                        Day {learner.activeDay}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">
                        {count} / 17
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-orange-400">
                        {pct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Post Announcement Form */}
        <section className="xl:col-span-5 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">
              Post Workshop Announcement
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {announcements.length} posted
            </span>
          </div>

          {annMessage && (
            <p className="text-xs font-medium text-emerald-300 bg-emerald-950/50 border border-emerald-700/60 rounded-xl px-3 py-2">
              {annMessage}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label htmlFor="ann-day" className="block text-xs font-semibold text-slate-300 mb-1">
                Target Workshop Day
              </label>
              <select
                id="ann-day"
                value={annDay}
                onChange={(e) => setAnnDay(Number(e.target.value) as WorkshopDay)}
                className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white"
              >
                <option value={1}>Day 1 — AI Evolution & Prompt Craft</option>
                <option value={2}>Day 2 — Teachable Machine & n8n</option>
                <option value={3}>Day 3 — AI Agents with n8n</option>
                <option value={4}>Day 4 — Capstone Build & Demos</option>
              </select>
            </div>

            <div>
              <label htmlFor="ann-title" className="block text-xs font-semibold text-slate-300 mb-1">
                Announcement Title
              </label>
              <input
                id="ann-title"
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="e.g., Day 3 n8n Agent Starter Template"
                className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="ann-body" className="block text-xs font-semibold text-slate-300 mb-1">
                Message
              </label>
              <textarea
                id="ann-body"
                rows={3}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Share instructions, lab checkpoints, or troubleshooting tips..."
                className="w-full p-3 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="ann-url" className="block text-xs font-semibold text-slate-300 mb-1">
                Optional Workshop Tool URL
              </label>
              <input
                id="ann-url"
                type="url"
                value={annUrl}
                onChange={(e) => setAnnUrl(e.target.value)}
                placeholder="https://teachablemachine.withgoogle.com/"
                className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500"
              />
            </div>

            <button
              type="button"
              onClick={handlePublishAnnouncement}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C]"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Publish Announcement</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
