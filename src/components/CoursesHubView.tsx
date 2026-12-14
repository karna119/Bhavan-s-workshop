import {
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Layers,
  LogOut,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';
import { CURRICULUM_TOPICS, WORKSHOP_DAYS, WORKSHOP_MODULES } from '../data/curriculum';
import { FREE_WORKSHOP_SOURCES } from '../data/freeResources';
import { PWAInstallButton } from './PWAStatusControls';
import type {
  AnnouncementItem,
  CapstoneSubmission,
  HubTab,
  TopicItem,
  UserProfile,
  WorkshopDay,
} from '../types/lms';
import type { ProgressStats } from '../utils/lmsLogic';

interface CoursesHubViewProps {
  user: UserProfile;
  cohortName: string;
  activeTab: HubTab;
  onSelectTab: (tab: HubTab) => void;
  progressStats: ProgressStats;
  completedTopicIds: number[];
  announcements: AnnouncementItem[];
  userCapstone: CapstoneSubmission | undefined;
  onEnterModuleLearning: (moduleIndex: number) => void;
  onOpenTopic: (topic: TopicItem) => void;
  onOpenRoleWorkspace: () => void;
  onOpenCertificate: () => void;
  onSignOut: () => void;
}

const MODULE_ICONS = [Sparkles, BookOpen, Cpu, Workflow, Bot, Trophy];

export function CoursesHubView({
  user,
  cohortName,
  activeTab,
  onSelectTab,
  progressStats,
  completedTopicIds,
  announcements,
  userCapstone,
  onEnterModuleLearning,
  onOpenTopic,
  onOpenRoleWorkspace,
  onOpenCertificate,
  onSignOut,
}: CoursesHubViewProps) {
  const completedSet = new Set(completedTopicIds);

  const hubNavItems: Array<{ id: HubTab; label: string; icon: typeof User }> = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'mentor', label: 'Mentor', icon: Users },
    { id: 'active', label: 'Active', icon: Zap },
    { id: 'finished', label: 'Finished', icon: CheckCircle2 },
  ];

  const moduleCards = WORKSHOP_MODULES.map((mod) => {
    const stat = progressStats.byModule.find((m) => m.moduleIndex === mod.moduleIndex);
    const pct = stat?.percentage ?? 0;
    const completed = stat?.completed ?? 0;
    const total = stat?.total ?? 0;
    const isFinished = total > 0 && completed === total;
    const isActive = completed > 0 && completed < total;
    return {
      ...mod,
      pct,
      completed,
      total,
      isFinished,
      isActive,
    };
  });

  const visibleModules =
    activeTab === 'active'
      ? moduleCards.filter((m) => !m.isFinished)
      : activeTab === 'finished'
        ? moduleCards.filter((m) => m.isFinished)
        : moduleCards;

  const roleActionLabel =
    user.role === 'trainer'
      ? 'Trainer Hub'
      : user.role === 'writer'
        ? 'Writer Studio'
        : user.role === 'admin'
          ? 'Admin Console'
          : 'Dashboard';

  return (
    <div className="min-h-screen bg-[#080C18] text-slate-100">
      {/* Top Navigation Bar matching Screenshot 2 */}
      <header className="sticky top-0 z-30 bg-[#080C18]/95 backdrop-blur-xs border-b border-slate-800/80 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center">
            <span className="font-display text-xs font-extrabold text-white">NB</span>
          </div>
          <span className="font-display text-lg font-bold text-white tracking-tight whitespace-nowrap">
            NeuralBro
          </span>
        </div>

        {/* Center Segmented Navigation */}
        <nav
          aria-label="Academy hub sections"
          className="hidden md:flex items-center gap-1 p-1 bg-[#0F1523] border border-slate-800 rounded-xl"
        >
          {hubNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#F97316] text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onOpenRoleWorkspace}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-[#F97316] to-[#EC4899] rounded-lg hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{roleActionLabel}</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Tab Strip */}
      <div className="md:hidden px-4 pt-3 flex items-center gap-1 overflow-x-auto">
        {hubNavItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap ${
              activeTab === item.id
                ? 'bg-[#F97316] text-white'
                : 'bg-[#0F1523] text-slate-400 border border-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <main className="max-w-[1220px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        {activeTab === 'profile' ? (
          <section className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
                <User className="w-6 h-6 text-[#F97316]" />
                <span>Workshop Profile</span>
              </h1>
              <p className="text-sm text-slate-400 mt-1">{cohortName}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-6 space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Account Details
                </p>
                <p className="font-display text-xl font-bold text-white">{user.displayName}</p>
                <p className="text-sm font-mono text-slate-300">{user.email}</p>
                <p className="text-xs text-orange-400 font-semibold capitalize">
                  Role: {user.role}
                </p>
              </div>

              <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-6 space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Workshop Completion
                </p>
                <p className="font-display text-3xl font-bold text-white tabular-nums">
                  {progressStats.completedCount} / {progressStats.totalTopics}
                </p>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#F97316] rounded-full"
                    style={{ width: `${progressStats.percentage}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 tabular-nums">
                  {progressStats.percentage}% completed across 4 days & 6 modules
                </p>
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#162036] hover:bg-[#1E2B47] border border-amber-500/40 rounded-lg transition-colors"
                >
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>View & Download Certificate</span>
                </button>
              </div>

              <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-6 space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Capstone Readiness
                </p>
                <p className="font-display text-xl font-bold text-white">
                  {userCapstone ? userCapstone.projectTitle : 'Ready to Plan'}
                </p>
                <p className="text-xs text-slate-400">
                  {userCapstone
                    ? `Status: ${userCapstone.status} · ${userCapstone.faqCount} FAQs · ${userCapstone.testQuestionsPassed}/10 tests`
                    : '15 FAQs + n8n logging workflow + 10 test questions'}
                </p>
                <button
                  type="button"
                  onClick={onOpenRoleWorkspace}
                  className="mt-1 px-4 py-2 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg"
                >
                  Open {roleActionLabel}
                </button>
              </div>
            </div>
          </section>
        ) : activeTab === 'mentor' ? (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
                  <Users className="w-6 h-6 text-[#F97316]" />
                  <span>Mentor Guidance & Cohort Updates</span>
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Day-by-day workshop checkpoints, lab tools, and trainer announcements
                </p>
              </div>
              {(user.role === 'trainer' || user.role === 'admin') && (
                <button
                  type="button"
                  onClick={onOpenRoleWorkspace}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg whitespace-nowrap"
                >
                  Manage Cohort & Reviews
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="bg-[#0F1523] border border-slate-800 rounded-xl p-6 space-y-2.5"
                >
                  <p className="text-xs font-medium text-orange-400">
                    Day {ann.dayNumber} · {ann.authorName}
                  </p>
                  <h2 className="font-display text-lg font-bold text-white">{ann.title}</h2>
                  <p className="text-sm text-slate-300 leading-relaxed">{ann.body}</p>
                  {ann.resourceUrl && (
                    <a
                      href={ann.resourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400 hover:underline pt-1"
                    >
                      <span>Open Workshop Tool</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </article>
              ))}
            </div>

            {/* Free & Open-Source Workshop Sources */}
            <div className="pt-6 border-t border-slate-800/80 space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  <span>Free &amp; Open-Source Workshop Sources</span>
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Every lab, workflow, model, and database in Agentverse runs on 100% free-tier or open-source software with zero paid subscriptions.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {FREE_WORKSHOP_SOURCES.map((source) => (
                  <article
                    key={source.id}
                    className="bg-[#0F1523] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-emerald-400">{source.licenseOrTier}</span>
                        <span className="text-slate-400">{source.category}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-white">{source.name}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{source.description}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-orange-400 hover:underline"
                      >
                        <span>Open Free Tool</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {source.worksOffline && (
                        <span className="text-[14px] font-medium text-emerald-300">
                          Works Offline
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
                  <BookOpen className="w-6 h-6 text-blue-400" />
                  <span>
                    {activeTab === 'active'
                      ? 'Active Workshop Modules'
                      : activeTab === 'finished'
                        ? 'Finished Modules'
                        : 'All Workshop Modules'}
                  </span>
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Agentverse · 16-12-2026 to 19-12-2026 · 6 Modules · 17 Hands-on Topics
                </p>
              </div>
            </div>

            {visibleModules.length === 0 ? (
              <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-10 text-center space-y-3">
                <p className="text-base font-semibold text-white">
                  {activeTab === 'finished'
                    ? 'No modules completed yet'
                    : 'All workshop modules are finished!'}
                </p>
                <p className="text-sm text-slate-400">
                  Open any module from All Courses to complete topics and labs.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectTab('courses')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#F97316] rounded-lg hover:bg-[#EA580C]"
                >
                  Browse All Modules
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleModules.map((mod) => {
                  const Icon = MODULE_ICONS[(mod.moduleIndex - 1) % MODULE_ICONS.length];
                  const modTopics = CURRICULUM_TOPICS.filter(
                    (t) => t.moduleIndex === mod.moduleIndex,
                  );

                  return (
                    <article
                      key={mod.moduleIndex}
                      className="bg-[#0F1523] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-slate-700 transition-colors"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#161F33] border border-slate-700/70 flex items-center justify-center">
                            <Icon className="w-5 h-5" style={{ color: mod.accentColor }} />
                          </div>
                          <span className="text-[15px] font-semibold tracking-wide text-slate-400 uppercase">
                            Day {mod.day} · {modTopics.length} Topics
                          </span>
                        </div>

                        <div>
                          <h2 className="font-display text-lg font-bold text-white leading-snug">
                            {mod.moduleName}
                          </h2>
                          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                            {mod.description}
                          </p>
                        </div>

                        <ul className="space-y-1.5 pt-1">
                          {modTopics.map((t) => {
                            const done = completedSet.has(t.id);
                            return (
                              <li key={t.id}>
                                <button
                                  type="button"
                                  onClick={() => onOpenTopic(t)}
                                  className="w-full text-left flex items-center gap-2 text-xs text-slate-300 hover:text-orange-400 transition-colors py-0.5"
                                >
                                  <span
                                    className={`font-mono tabular-nums ${
                                      done ? 'text-emerald-400' : 'text-slate-500'
                                    }`}
                                  >
                                    {String(t.id).padStart(2, '0')}
                                  </span>
                                  <span className="truncate">{t.topic}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-slate-800/80">
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#F97316] rounded-full transition-all duration-200"
                            style={{ width: `${mod.pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 tabular-nums">
                            {mod.pct}% Complete ({mod.completed}/{mod.total})
                          </span>
                          <button
                            type="button"
                            onClick={() => onEnterModuleLearning(mod.moduleIndex)}
                            className="font-semibold text-white hover:text-orange-400 transition-colors"
                          >
                            {mod.pct === 100 ? 'Review' : mod.pct > 0 ? 'Continue' : 'Start'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* 4-Day Schedule Strip */}
            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORKSHOP_DAYS.map((d) => {
                const stat = progressStats.byDay[d.day as WorkshopDay];
                return (
                  <div
                    key={d.day}
                    className="bg-[#0F1523] border border-slate-800 rounded-xl p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-orange-400">Day {d.day}</span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {stat.completed}/{stat.total} topics
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-white">
                      {d.title.replace(/^Day \d+:\s*/, '')}
                    </p>
                    <p className="text-[15px] text-slate-400 line-clamp-2">
                      {d.moduleNames.join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
