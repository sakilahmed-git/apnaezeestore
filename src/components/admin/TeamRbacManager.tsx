'use client';

import React, { useState } from 'react';
import { Lock, Plus, ShieldCheck, UserCheck } from 'lucide-react';
import type { EmployeeAccount, Permission, RoleId } from '../../types/store';
import {
  ALL_PERMISSIONS,
  hasPermission,
  ROLE_DEFAULT_PERMISSIONS,
  ROLE_LABELS,
} from '../../lib/permissions';

interface TeamRbacManagerProps {
  employees: EmployeeAccount[];
  activeEmployee: EmployeeAccount;
  onCreateEmployee: (employee: {
    name: string;
    email: string;
    title: string;
    role: RoleId;
  }) => void;
  onToggleEmployeeActive: (employeeId: string) => void;
  onToggleEmployeePermission: (employeeId: string, permission: Permission) => void;
  onSwitchOperator: (employeeId: string) => void;
}

export function TeamRbacManager({
  employees,
  activeEmployee,
  onCreateEmployee,
  onToggleEmployeeActive,
  onToggleEmployeePermission,
  onSwitchOperator,
}: TeamRbacManagerProps) {
  const canManageTeam = hasPermission(activeEmployee, 'team:manage');

  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id ?? '');
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<RoleId>('merchandiser');

  const inspectedEmployee =
    employees.find((e) => e.id === selectedEmpId) ?? employees[0];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageTeam || !name.trim() || !email.trim()) return;
    onCreateEmployee({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      title: title.trim() || ROLE_LABELS[role],
      role,
    });
    setName('');
    setEmail('');
    setTitle('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#111113]">
            Employee Accounts &amp; Role Permissions
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Provision staff roles and customize granular RBAC permissions enforced on every
            server mutation.
          </p>
        </div>

        <button
          type="button"
          disabled={!canManageTeam}
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#111113] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] cursor-pointer"
        >
          {!canManageTeam ? (
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>New Staff Member</span>
        </button>
      </div>

      {showCreate && canManageTeam && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C2410C]">
            Create Staff Profile
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name (e.g. Maya Kapoor)"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@apnaezeestore.in"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
            />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job Title"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleId)}
              className="h-10 px-3 rounded-lg border border-[#E5E1D8] text-xs bg-[#FAF9F6]"
            >
              <option value="operations_lead">Operations Lead ({ROLE_DEFAULT_PERMISSIONS.operations_lead.length} perms)</option>
              <option value="merchandiser">Catalog Merchandiser ({ROLE_DEFAULT_PERMISSIONS.merchandiser.length} perms)</option>
              <option value="support_specialist">Support Specialist ({ROLE_DEFAULT_PERMISSIONS.support_specialist.length} perms)</option>
              <option value="owner">Founder / Owner</option>
            </select>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 h-9 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 h-9 rounded-full border border-[#E5E1D8] text-xs font-medium text-[#52525B] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-2xl divide-y divide-[#F3F1EC] overflow-hidden">
          {employees.map((emp) => {
            const isInspected = inspectedEmployee?.id === emp.id;
            const isCurrentUser = activeEmployee.id === emp.id;
            return (
              <div
                key={emp.id}
                className={`p-4 flex items-center justify-between gap-3 transition-colors ${
                  isInspected ? 'bg-[#FAF9F6]' : 'hover:bg-[#FAF9F6]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedEmpId(emp.id)}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#111113] truncate">
                      {emp.name}
                    </span>
                    {isCurrentUser && (
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#1D4ED8]">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#52525B] truncate">
                    {ROLE_LABELS[emp.role]} · {emp.email}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                    {emp.permissions.length} permissions · {emp.active ? 'Enabled' : 'Suspended'}
                  </p>
                </button>

                {canManageTeam && (
                  <button
                    type="button"
                    disabled={!emp.active || isCurrentUser}
                    onClick={() => onSwitchOperator(emp.id)}
                    className="px-3 h-8 rounded-full border border-[#E5E1D8] bg-white text-[11px] font-semibold text-[#111113] hover:border-[#111113] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCurrentUser ? 'Current' : 'Switch Role'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {inspectedEmployee && (
          <div className="lg:col-span-7 bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F3F1EC]">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-semibold text-[#111113]">
                    {inspectedEmployee.name}
                  </h3>
                </div>
                <p className="text-xs text-[#52525B] mt-0.5">
                  {inspectedEmployee.title} · {inspectedEmployee.email}
                </p>
              </div>

              {inspectedEmployee.role !== 'owner' && (
                <button
                  type="button"
                  disabled={!canManageTeam}
                  onClick={() => onToggleEmployeeActive(inspectedEmployee.id)}
                  className={`px-3.5 h-9 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                    inspectedEmployee.active
                      ? 'bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]'
                      : 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                  }`}
                >
                  {inspectedEmployee.active ? 'Suspend Account' : 'Reactivate Account'}
                </button>
              )}
            </div>

            {inspectedEmployee.role === 'owner' ? (
              <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-xs text-[#52525B] flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                <span>
                  Founder / Owner accounts carry irrevocable permissions across all 17 RBAC
                  capabilities.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ALL_PERMISSIONS.map((perm) => {
                  const enabled = inspectedEmployee.permissions.includes(perm.id);
                  return (
                    <label
                      key={perm.id}
                      className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs transition-colors ${
                        enabled
                          ? 'border-[#111113] bg-[#FAF9F6]'
                          : 'border-[#E5E1D8] bg-white'
                      } ${canManageTeam ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                    >
                      <input
                        type="checkbox"
                        disabled={!canManageTeam}
                        checked={enabled}
                        onChange={() =>
                          onToggleEmployeePermission(inspectedEmployee.id, perm.id)
                        }
                        className="mt-0.5 accent-[#111113]"
                      />
                      <div>
                        <p className="font-semibold text-[#111113]">{perm.label}</p>
                        <p className="text-[11px] text-[#71717A] mt-0.5">{perm.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
