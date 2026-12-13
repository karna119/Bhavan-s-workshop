import { Save, Shield } from 'lucide-react';
import { useState } from 'react';
import { CURRICULUM_TOPICS } from '../data/curriculum';
import type { CohortSettings, UserProfile, UserRole, WorkshopDay } from '../types/lms';

interface AdminConsoleProps {
  users: UserProfile[];
  currentUserUid: string;
  cohortSettings: CohortSettings;
  onUpdateCohortSettings: (name: string, currentDay: WorkshopDay) => void;
  onUpdateUserRole: (targetUid: string, newRole: UserRole) => void;
}

export function AdminConsole({
  users,
  currentUserUid,
  cohortSettings,
  onUpdateCohortSettings,
  onUpdateUserRole,
}: AdminConsoleProps) {
  const [cohortName, setCohortName] = useState(cohortSettings.name);
  const [cohortDay, setCohortDay] = useState<WorkshopDay>(cohortSettings.currentDay);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveCohort = () => {
    if (cohortName.trim().length < 2) return;
    onUpdateCohortSettings(cohortName.trim(), cohortDay);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider">
          Program Governance
        </p>
        <h1 className="font-display text-2xl font-bold text-white mt-1">
          Admin Console & Cohort Controls
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cohort Configuration */}
        <section className="lg:col-span-5 bg-[#0F1523] border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Cohort Settings</h2>
            {savedNotice && (
              <span className="text-xs font-semibold text-emerald-400">Saved</span>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-cohort-name"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              Workshop Cohort Name
            </label>
            <input
              id="admin-cohort-name"
              type="text"
              value={cohortName}
              onChange={(e) => setCohortName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white"
            />
          </div>

          <div>
            <label
              htmlFor="admin-cohort-day"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              Active Workshop Day
            </label>
            <select
              id="admin-cohort-day"
              value={cohortDay}
              onChange={(e) => setCohortDay(Number(e.target.value) as WorkshopDay)}
              className="w-full px-3 py-2 text-sm bg-[#0A0F1C] border border-slate-800 rounded-xl text-white"
            >
              <option value={1}>Day 1 — Foundations & Prompt Craft</option>
              <option value={2}>Day 2 — Teachable Machine & Automation</option>
              <option value={3}>Day 3 — AI Agents with n8n</option>
              <option value={4}>Day 4 — Capstone Build & Demo</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleSaveCohort}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#F97316] rounded-xl hover:bg-[#EA580C]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Cohort Settings</span>
          </button>
        </section>

        {/* User Roles & RBAC Table */}
        <section className="lg:col-span-7 bg-[#0F1523] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">User Role Management</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Assign Student, Trainer, Writer, or Admin access across workshop accounts
              </p>
            </div>
            <Shield className="w-4 h-4 text-orange-400" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0A0F1C] text-xs font-semibold text-slate-400">
                  <th className="py-3 px-5">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-5 text-right">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                {users.map((u) => (
                  <tr key={u.uid} className="hover:bg-[#141C2F]/60">
                    <td className="py-3 px-5 font-medium text-white">
                      {u.displayName}
                      {u.uid === currentUserUid && (
                        <span className="ml-2 text-xs text-orange-400">(You)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-300">{u.email}</td>
                    <td className="py-3 px-5 text-right">
                      <label htmlFor={`role-select-${u.uid}`} className="sr-only">
                        Role for {u.displayName}
                      </label>
                      <select
                        id={`role-select-${u.uid}`}
                        value={u.role}
                        onChange={(e) => onUpdateUserRole(u.uid, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 text-xs font-medium bg-[#0A0F1C] border border-slate-700 rounded-lg text-white"
                      >
                        <option value="student">Student</option>
                        <option value="trainer">Trainer</option>
                        <option value="writer">Writer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Curriculum Matrix Verification Table (No Hours) */}
      <section className="bg-[#0F1523] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="font-display text-base font-bold text-white">
            Workshop Curriculum Blueprint (4 Days · 6 Modules · 17 Topics)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0A0F1C] text-xs font-semibold text-slate-400">
                <th className="py-3 px-4">S. No.</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Module Name</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4">Subtopics Covered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-xs">
              {CURRICULUM_TOPICS.map((t) => (
                <tr key={t.id} className="hover:bg-[#141C2F]/60">
                  <td className="py-2.5 px-4 font-mono tabular-nums text-orange-400">
                    {String(t.id).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    Day {t.day}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-white whitespace-nowrap">
                    {t.moduleName}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-200 whitespace-nowrap">
                    {t.topic}
                  </td>
                  <td className="py-2.5 px-4 text-slate-400">{t.subtopics.join('; ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
