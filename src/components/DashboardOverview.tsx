import {
  Award,
  BookOpen,
  Download,
  ExternalLink,
  Layers,
  Play,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { CURRICULUM_TOPICS, WORKSHOP_DAYS, WORKSHOP_MODULES } from '../data/curriculum';
import type {
  AnnouncementItem,
  CapstoneSubmission,
  TopicItem,
  UserProfile,
  WorkshopDay,
} from '../types/lms';
import type { ProgressStats } from '../utils/lmsLogic';

interface DashboardOverviewProps {
  user: UserProfile;
  cohortName: string;
  activeWorkshopDay: WorkshopDay;
  progressStats: ProgressStats;
  nextTopic: TopicItem;
  announcements: AnnouncementItem[];
  userCapstone: CapstoneSubmission | undefined;
  onOpenTopic: (topicId: number) => void;
  onOpenCapstone: () => void;
  onOpenCertificate: () => void;
}

export function DashboardOverview({
  user,
  cohortName,
  activeWorkshopDay,
  progressStats,
  nextTopic,
  announcements,
  userCapstone,
  onOpenTopic,
  onOpenCapstone,
  onOpenCertificate,
}: DashboardOverviewProps) {
  const modulesMastered = progressStats.byModule.filter(
    (m) => m.total > 0 && m.completed === m.total,
  ).length;

  const handleDownloadSyllabus = () => {
    const lines: string[] = [
      '# Agentverse — 4-Day AI & Agentic Workflows Workshop Syllabus',
      'Dates: 16-12-2026 to 19-12-2026',
      `Cohort: ${cohortName}`,
      '',
    ];
    for (const day of WORKSHOP_DAYS) {
      lines.push(`## ${day.title}`);
      lines.push(day.focus);
      lines.push('');
      const dayTopics = CURRICULUM_TOPICS.filter((t) => t.day === day.day);
      for (const topic of dayTopics) {
        lines.push(`- **${String(topic.id).padStart(2, '0')}. ${topic.topic}** (${topic.moduleName})`);
        lines.push(`  Subtopics: ${topic.subtopics.join('; ')}`);
      }
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agentverse-4-day-workshop-syllabus.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">
      {/* Hero Progress Banner matching Screenshot 3 */}
      <section className="rounded-2xl bg-gradient-to-r from-[#F97316] via-[#F43F5E] to-[#EC4899] p-6 sm:p-8 text-white shadow-2xl shadow-orange-950/30">
        <div className="flex items-center gap-2 text-[15px] font-bold tracking-widest uppercase text-white/90">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Overall Workshop Progress</span>
        </div>

        <p className="mt-2 font-display text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight">
          {progressStats.percentage}%
        </p>

        <div className="mt-3.5 h-2.5 w-full max-w-2xl bg-black/25 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-300"
            style={{ width: `${progressStats.percentage}%` }}
          />
        </div>

        <p className="mt-3 text-xs sm:text-sm font-medium text-white/90">
          You have completed {progressStats.completedCount} out of {progressStats.totalTopics}{' '}
          topics. Keep up the momentum!
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenTopic(nextTopic.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#EA580C] hover:bg-orange-50 text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-colors max-w-full"
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="truncate">Continue: {nextTopic.topic}</span>
          </button>
        </div>
      </section>

      {/* Welcome Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back, {user.displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Your personal learning dashboard · {cohortName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCertificate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F1523] hover:bg-[#162036] border border-amber-500/40 rounded-xl transition-colors whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Certificate</span>
          </button>
          <button
            type="button"
            onClick={onOpenCapstone}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F1523] hover:bg-[#162036] border border-slate-700/80 rounded-xl transition-colors whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5 text-orange-400" />
            <span>Capstone Studio</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSyllabus}
            aria-label="Download workshop syllabus"
            title="Download 4-day syllabus"
            className="p-2.5 text-slate-300 hover:text-white bg-[#0F1523] hover:bg-[#162036] border border-slate-700/80 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4 KPI Cards (No Hours) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/20 flex items-center justify-center text-orange-400">
              <Award className="w-4 h-4" />
            </div>
            <span className="font-display text-2xl font-bold text-white tabular-nums">
              {progressStats.percentage}%
            </span>
          </div>
          <p className="text-xs font-medium text-slate-400">Completion</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-display text-2xl font-bold text-white tabular-nums">
              {progressStats.completedCount}/{progressStats.totalTopics}
            </span>
          </div>
          <p className="text-xs font-medium text-slate-400">Topics Finished</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <Layers className="w-4 h-4" />
            </div>
            <span className="font-display text-2xl font-bold text-white tabular-nums">
              {modulesMastered}/6
            </span>
          </div>
          <p className="text-xs font-medium text-slate-400">Modules Mastered</p>
        </div>

        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
            <span className="font-display text-2xl font-bold text-white tabular-nums">
              Day {activeWorkshopDay}/4
            </span>
          </div>
          <p className="text-xs font-medium text-slate-400">Status</p>
        </div>
      </section>

      {/* Two Analytics Cards matching Screenshot 3 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Progress Breakdown across Days 1-4 */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-white">Progress Breakdown</h2>
            <span className="text-xs text-slate-400">4-Day Workshop Pace</span>
          </div>

          <div className="space-y-4">
            {WORKSHOP_DAYS.map((day) => {
              const stat = progressStats.byDay[day.day];
              const firstDayTopic = CURRICULUM_TOPICS.find((t) => t.day === day.day);
              const isFocus = day.day === activeWorkshopDay;

              return (
                <div key={day.day} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => firstDayTopic && onOpenTopic(firstDayTopic.id)}
                      className="font-medium text-slate-200 hover:text-orange-400 transition-colors text-left truncate"
                    >
                      {day.title}
                      {isFocus && (
                        <span className="ml-2 text-[14px] font-semibold text-orange-400">
                          • Active
                        </span>
                      )}
                    </button>
                    <span className="font-mono tabular-nums text-slate-400 shrink-0">
                      {stat.completed}/{stat.total} ({stat.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 bg-[#161F33] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#F97316] to-[#EC4899] rounded-full transition-all duration-300"
                      style={{ width: `${stat.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completion by Module Horizontal Bar Chart */}
        <div className="bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-white">Completion by Module</h2>
            <span className="text-xs text-slate-400">Modules 1–6</span>
          </div>

          <div className="space-y-3.5">
            {progressStats.byModule.map((mod) => {
              const moduleMeta = WORKSHOP_MODULES.find((m) => m.moduleIndex === mod.moduleIndex);
              const firstModTopic = CURRICULUM_TOPICS.find(
                (t) => t.moduleIndex === mod.moduleIndex,
              );

              return (
                <div key={mod.moduleIndex} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => firstModTopic && onOpenTopic(firstModTopic.id)}
                    title={mod.moduleName}
                    className="col-span-4 sm:col-span-4 text-left text-slate-300 hover:text-orange-400 font-medium truncate transition-colors"
                  >
                    Module {mod.moduleIndex}: {mod.moduleName}
                  </button>
                  <div className="col-span-6 sm:col-span-6 h-3 bg-[#161F33] rounded-md overflow-hidden">
                    <div
                      className="h-full rounded-md transition-all duration-300"
                      style={{
                        width: `${mod.percentage}%`,
                        backgroundColor: moduleMeta?.accentColor ?? '#F97316',
                      }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono tabular-nums text-slate-300">
                    {mod.percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Updates & Capstone Readiness Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">
              Latest Cohort Updates & Tool Links
            </h2>
            <span className="text-xs text-slate-400">{announcements.length} updates</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {announcements.slice(0, 2).map((ann) => (
              <article
                key={ann.id}
                className="p-4 rounded-xl bg-[#0A0F1D] border border-slate-800/80 space-y-1.5"
              >
                <p className="text-[15px] font-semibold text-orange-400">
                  Day {ann.dayNumber} · {ann.authorName}
                </p>
                <h3 className="text-sm font-semibold text-white">{ann.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{ann.body}</p>
                {ann.resourceUrl && (
                  <a
                    href={ann.resourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400 hover:underline pt-1"
                  >
                    <span>Open Tool</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[15px] font-semibold uppercase tracking-wider text-orange-400">
              Day 4 Capstone Project
            </p>
            <h2 className="font-display text-lg font-bold text-white">
              {userCapstone ? userCapstone.projectTitle : '15-FAQ Chatbot & Logging Flow'}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {userCapstone
                ? `Status: ${userCapstone.status} · ${userCapstone.faqCount}/15 FAQs · ${userCapstone.testQuestionsPassed}/10 tests`
                : 'Choose a domain topic, write 15 FAQs in Sheets, run 10 test questions, and deliver a 5-minute demo.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCapstone}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-xl transition-colors"
          >
            {userCapstone ? 'Open Capstone Studio' : 'Start Capstone Plan'}
          </button>
        </div>
      </section>
    </div>
  );
}
