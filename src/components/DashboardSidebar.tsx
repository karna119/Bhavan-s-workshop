import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FileEdit,
  LayoutGrid,
  LogOut,
  Menu,
  RotateCw,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CURRICULUM_TOPICS, WORKSHOP_MODULES } from '../data/curriculum';
import type { NavSection, UserProfile } from '../types/lms';
import type { ProgressStats } from '../utils/lmsLogic';
import { PWAInstallButton } from './PWAStatusControls';

interface DashboardSidebarProps {
  activeSection: NavSection;
  selectedTopicId: number | null;
  completedTopicIds: number[];
  user: UserProfile;
  progressStats: ProgressStats;
  canGoBack: boolean;
  canGoForward: boolean;
  onGoBack: () => void;
  onRefreshView: () => void;
  onGoForward: () => void;
  onSelectSection: (section: NavSection) => void;
  onOpenAllCourses: () => void;
  onOpenTopic: (topicId: number) => void;
  onSignOut: () => void;
  expandedModuleIndex: number | null;
  onToggleModule: (moduleIndex: number) => void;
}

export function DashboardSidebar({
  activeSection,
  selectedTopicId,
  completedTopicIds,
  user,
  progressStats,
  canGoBack,
  canGoForward,
  onGoBack,
  onRefreshView,
  onGoForward,
  onSelectSection,
  onOpenAllCourses,
  onOpenTopic,
  onSignOut,
  expandedModuleIndex,
  onToggleModule,
}: DashboardSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const completedSet = new Set(completedTopicIds);

  useEffect(() => {
    setMobileOpen(false);
  }, [activeSection, selectedTopicId]);

  const roleBadgeLabel =
    user.role === 'trainer'
      ? 'Trainer'
      : user.role === 'writer'
        ? 'Writer'
        : user.role === 'admin'
          ? 'Admin'
          : 'Student';

  const sidebarContent = (
    <div className="h-full flex flex-col bg-[#0A0F1D] border-r border-slate-800/80 text-slate-200 select-none">
      {/* Brand + Sign Out */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectSection('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center shrink-0">
            <span className="font-display text-xs font-extrabold text-white">NB</span>
          </div>
          <span className="font-display text-base font-bold text-white tracking-tight">
            NeuralBro
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation drawer"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* History Navigation Capsule (<  ↻  >) */}
      <div className="px-4 pb-3">
        <div className="grid grid-cols-3 items-center bg-[#0D1322] border border-slate-800 rounded-lg p-0.5">
          <button
            type="button"
            disabled={!canGoBack}
            onClick={onGoBack}
            aria-label="Navigate back"
            className="py-1.5 flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-md hover:bg-slate-800/60 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRefreshView}
            aria-label="Refresh current view"
            className="py-1.5 flex items-center justify-center text-slate-400 hover:text-white rounded-md hover:bg-slate-800/60 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canGoForward}
            onClick={onGoForward}
            aria-label="Navigate forward"
            className="py-1.5 flex items-center justify-center text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed rounded-md hover:bg-slate-800/60 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Primary Sidebar Links */}
      <nav aria-label="Workshop navigation" className="px-3 space-y-1">
        <button
          type="button"
          onClick={() => onSelectSection('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            activeSection === 'dashboard' && selectedTopicId === null
              ? 'bg-[#F97316] text-white shadow-lg shadow-orange-600/20'
              : 'text-slate-300 hover:bg-[#131B2E] hover:text-white'
          }`}
        >
          <LayoutGrid className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          onClick={onOpenAllCourses}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-[#131B2E] hover:text-white transition-colors whitespace-nowrap"
        >
          <BookOpen className="w-4 h-4 shrink-0 text-slate-400" />
          <span>All Courses</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('capstone')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
            activeSection === 'capstone' && selectedTopicId === null
              ? 'bg-[#F97316] text-white'
              : 'text-slate-300 hover:bg-[#131B2E] hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4 shrink-0 opacity-85" />
          <span>Capstone Studio</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('certificate')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
            activeSection === 'certificate' && selectedTopicId === null
              ? 'bg-[#F97316] text-white'
              : 'text-slate-300 hover:bg-[#131B2E] hover:text-white'
          }`}
        >
          <Award className="w-4 h-4 shrink-0 opacity-85" />
          <span>Certificate</span>
        </button>

        {(user.role === 'trainer' || user.role === 'admin') && (
          <button
            type="button"
            onClick={() => onSelectSection('trainer')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === 'trainer' && selectedTopicId === null
                ? 'bg-[#F97316] text-white'
                : 'text-slate-300 hover:bg-[#131B2E] hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 shrink-0 opacity-85" />
            <span>Trainer Hub</span>
          </button>
        )}

        {(user.role === 'writer' || user.role === 'admin') && (
          <button
            type="button"
            onClick={() => onSelectSection('writer')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === 'writer' && selectedTopicId === null
                ? 'bg-[#F97316] text-white'
                : 'text-slate-300 hover:bg-[#131B2E] hover:text-white'
            }`}
          >
            <FileEdit className="w-4 h-4 shrink-0 opacity-85" />
            <span>Writer Studio</span>
          </button>
        )}

        {user.role === 'admin' && (
          <button
            type="button"
            onClick={() => onSelectSection('admin')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === 'admin' && selectedTopicId === null
                ? 'bg-[#F97316] text-white'
                : 'text-slate-300 hover:bg-[#131B2E] hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 opacity-85" />
            <span>Admin Console</span>
          </button>
        )}
      </nav>

      {/* Curriculum Accordions */}
      <div className="mt-5 px-3 flex-1 overflow-y-auto space-y-2 pb-4">
        <p className="px-2 text-[14px] font-bold tracking-widest text-slate-500 uppercase">
          Curriculum
        </p>

        <div className="space-y-1">
          {WORKSHOP_MODULES.map((mod) => {
            const isExpanded = expandedModuleIndex === mod.moduleIndex;
            const modTopics = CURRICULUM_TOPICS.filter((t) => t.moduleIndex === mod.moduleIndex);
            const hasActiveTopic = modTopics.some((t) => t.id === selectedTopicId);

            return (
              <div
                key={mod.moduleIndex}
                className={`rounded-xl transition-colors ${
                  isExpanded || hasActiveTopic ? 'bg-[#0F1629]/80' : ''
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => onToggleModule(mod.moduleIndex)}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs font-semibold text-slate-200 hover:text-white rounded-xl transition-colors"
                >
                  <span className="truncate">
                    Module {mod.moduleIndex}: {mod.moduleName}
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                  )}
                </button>

                {isExpanded && (
                  <ul className="px-2 pb-2 space-y-0.5">
                    {modTopics.map((topic) => {
                      const done = completedSet.has(topic.id);
                      const isCurrent = selectedTopicId === topic.id;
                      return (
                        <li key={topic.id}>
                          <button
                            type="button"
                            onClick={() => onOpenTopic(topic.id)}
                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[15px] transition-colors ${
                              isCurrent
                                ? 'bg-[#F97316]/15 text-[#FB923C] font-semibold'
                                : done
                                  ? 'text-slate-300 hover:bg-slate-800/60'
                                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                            )}
                            <span className="truncate">
                              {String(topic.id).padStart(2, '0')}. {topic.topic}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Progress & Identity Card */}
      <div className="p-3 border-t border-slate-800/80 space-y-2.5">
        <div className="bg-[#0F1523] border border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Course Progress</span>
            <span className="font-mono font-bold text-white tabular-nums">
              {progressStats.percentage}%
            </span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#F97316] rounded-full transition-all duration-300"
              style={{ width: `${progressStats.percentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[15px] text-slate-400 pt-0.5">
            <span className="truncate">{user.displayName}</span>
            <span className="font-semibold text-orange-400 shrink-0">{roleBadgeLabel}</span>
          </div>
        </div>
        <PWAInstallButton compact />
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Strip */}
      <div className="print:hidden lg:hidden fixed top-0 left-0 right-0 z-30 h-14 bg-[#0A0F1D]/95 backdrop-blur-xs border-b border-slate-800 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center">
            <span className="font-display text-[15px] font-extrabold text-white">NB</span>
          </div>
          <span className="font-display text-sm font-bold text-white">NeuralBro</span>
        </div>

        <button
          type="button"
          onClick={onOpenAllCourses}
          className="px-2.5 py-1 text-xs font-semibold text-slate-200 bg-[#0F1523] border border-slate-700 rounded-lg"
        >
          All Courses
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/70"
          />
          <aside className="relative z-50 w-[264px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Rail */}
      <aside className="print:hidden hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>
    </>
  );
}
