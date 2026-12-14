import { ArrowUpRight, CheckCircle2, FileEdit, Megaphone, Save } from 'lucide-react';
import { useState } from 'react';
import { CURRICULUM_TOPICS, WORKSHOP_MODULES } from '../data/curriculum';
import type { AnnouncementItem, WorkshopDay } from '../types/lms';

interface WriterConsoleProps {
  topicOutcomeOverrides: Record<number, string>;
  announcements: AnnouncementItem[];
  onSaveTopicOutcome: (topicId: number, outcomeText: string) => void;
  onPostAnnouncement: (payload: {
    dayNumber: WorkshopDay;
    title: string;
    body: string;
    resourceUrl?: string;
  }) => void;
  onOpenTopic: (topicId: number) => void;
}

export function WriterConsole({
  topicOutcomeOverrides,
  announcements,
  onSaveTopicOutcome,
  onPostAnnouncement,
  onOpenTopic,
}: WriterConsoleProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<number>(1);
  const activeTopic =
    CURRICULUM_TOPICS.find((t) => t.id === selectedTopicId) ?? CURRICULUM_TOPICS[0];

  const [draftOutcome, setDraftOutcome] = useState(
    topicOutcomeOverrides[activeTopic.id] ?? activeTopic.learningOutcome,
  );
  const [outcomeSaved, setOutcomeSaved] = useState(false);

  const [guideDay, setGuideDay] = useState<WorkshopDay>(1);
  const [guideTitle, setGuideTitle] = useState('');
  const [guideBody, setGuideBody] = useState('');
  const [guideUrl, setGuideUrl] = useState('');
  const [guideNotice, setGuideNotice] = useState('');

  const handleSelectTopic = (id: number) => {
    setSelectedTopicId(id);
    const topic = CURRICULUM_TOPICS.find((t) => t.id === id);
    if (topic) {
      setDraftOutcome(topicOutcomeOverrides[id] ?? topic.learningOutcome);
      setOutcomeSaved(false);
    }
  };

  const handleSaveOutcome = () => {
    if (draftOutcome.trim().length < 6) return;
    onSaveTopicOutcome(activeTopic.id, draftOutcome.trim());
    setOutcomeSaved(true);
    setTimeout(() => setOutcomeSaved(false), 2000);
  };

  const handlePublishGuide = () => {
    if (guideTitle.trim().length < 2 || guideBody.trim().length < 4) return;
    onPostAnnouncement({
      dayNumber: guideDay,
      title: guideTitle.trim(),
      body: guideBody.trim(),
      resourceUrl: guideUrl.trim() || undefined,
    });
    setGuideTitle('');
    setGuideBody('');
    setGuideUrl('');
    setGuideNotice('Study guide resource published to learner feeds.');
    setTimeout(() => setGuideNotice(''), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider">
          Curriculum Authoring
        </p>
        <h1 className="font-display text-2xl font-bold text-white mt-1">
          Writer Studio & Topic Editor
        </h1>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-400">Workshop Modules</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {WORKSHOP_MODULES.length} Modules
          </p>
          <p className="mt-1 text-xs text-slate-400">Across 4 Workshop Days</p>
        </div>
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-400">Authored Topics</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {CURRICULUM_TOPICS.length} Topics
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {Object.keys(topicOutcomeOverrides).length} custom outcome edits saved
          </p>
        </div>
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-400">Published Study Notes</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {announcements.length} Guides
          </p>
          <p className="mt-1 text-xs text-slate-400">Visible in Mentor & Dashboard</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Topic Outcome Editor */}
        <section className="xl:col-span-7 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileEdit className="w-4 h-4 text-orange-400" />
              <h2 className="font-display text-lg font-bold text-white">
                Topic Learning Outcome Editor
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenTopic(activeTopic.id)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400 hover:underline"
            >
              <span>Preview Live Lesson</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <label
              htmlFor="writer-topic-select"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              Select Topic (01–17)
            </label>
            <select
              id="writer-topic-select"
              value={selectedTopicId}
              onChange={(e) => handleSelectTopic(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white"
            >
              {CURRICULUM_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {String(t.id).padStart(2, '0')}. {t.topic} ({t.moduleName})
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0A0F1C] border border-slate-800 space-y-1.5">
            <p className="text-[15px] font-semibold text-orange-400">
              Day {activeTopic.day} · {activeTopic.moduleName}
            </p>
            <p className="text-xs text-slate-300">
              Subtopics: {activeTopic.subtopics.join(' · ')}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="writer-outcome-input"
                className="block text-xs font-semibold text-slate-300"
              >
                Learning Outcome Copy
              </label>
              {outcomeSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
            </div>
            <textarea
              id="writer-outcome-input"
              rows={4}
              value={draftOutcome}
              onChange={(e) => setDraftOutcome(e.target.value)}
              className="w-full p-3 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white focus:outline-none focus:border-[#F97316]"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveOutcome}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Topic Copy</span>
          </button>
        </section>

        {/* Publish Curriculum Resource / Note */}
        <section className="xl:col-span-5 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-white">
            Publish Study Guide or Resource
          </h2>

          {guideNotice && (
            <p className="text-xs font-medium text-emerald-300 bg-emerald-950/50 border border-emerald-700/60 rounded-xl px-3 py-2">
              {guideNotice}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label htmlFor="guide-day" className="block text-xs font-semibold text-slate-300 mb-1">
                Workshop Day
              </label>
              <select
                id="guide-day"
                value={guideDay}
                onChange={(e) => setGuideDay(Number(e.target.value) as WorkshopDay)}
                className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white"
              >
                <option value={1}>Day 1 — AI Evolution & Prompt Craft</option>
                <option value={2}>Day 2 — Teachable Machine & n8n</option>
                <option value={3}>Day 3 — AI Agents with n8n</option>
                <option value={4}>Day 4 — Capstone Build & Demos</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="guide-title"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                Resource Title
              </label>
              <input
                id="guide-title"
                type="text"
                value={guideTitle}
                onChange={(e) => setGuideTitle(e.target.value)}
                placeholder="e.g., 15-FAQ Sheet Starter Template"
                className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="guide-body" className="block text-xs font-semibold text-slate-300 mb-1">
                Summary & Instructions
              </label>
              <textarea
                id="guide-body"
                rows={3}
                value={guideBody}
                onChange={(e) => setGuideBody(e.target.value)}
                placeholder="Explain how students should apply this sheet or guide..."
                className="w-full p-3 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="guide-url" className="block text-xs font-semibold text-slate-300 mb-1">
                External Link (Optional)
              </label>
              <input
                id="guide-url"
                type="url"
                value={guideUrl}
                onChange={(e) => setGuideUrl(e.target.value)}
                placeholder="https://docs.n8n.io/"
                className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white placeholder:text-slate-500"
              />
            </div>

            <button
              type="button"
              onClick={handlePublishGuide}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C]"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Publish Resource</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
