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
  onCreateEmployee: (employee: EmployeeAccount) => void;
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
  const [passcode, setPasscode] = useState('5120');
  const [customPerms, setCustomPerms] = useState<Permission[]>(
    ROLE_DEFAULT_PERMISSIONS.merchandiser
  );

  const inspectedEmployee =
    employees.find((e) => e.id === selectedEmpId) ?? employees[0];

  const handleRoleChange = (nextRole: RoleId) => {
    setRole(nextRole);
    setCustomPerms(ROLE_DEFAULT_PERMISSIONS[nextRole]);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageTeam || !name.trim() || !email.trim()) return;
    const now = new Date().toISOString();
    const created: EmployeeAccount = {
      id: `emp-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      title: title.trim() || ROLE_LABELS[role],
      role,
      passcode: passcode.trim() || '1234',
      active: true,
      permissions: role === 'owner' ? ALL_PERMISSIONS.map((p) => p.id) : customPerms,
      createdAt: now,
      lastActiveAt: now,
    };

    onCreateEmployee(created);
    setSelectedEmpId(created.id);
    setName('');
    setEmail('');
    setTitle('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            Employee Accounts &amp; Granular Access Control
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Provision individual employee credentials and define exact module permissions as your organization scales.
          </p>
        </div>

        <button
          type="button"
          disabled={!canManageTeam}
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 h-[40px] rounded-full bg-[#111111] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] disabled:cursor-not-allowed cursor-pointer"
        >
          {!canManageTeam ? (
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>New Employee Account</span>
        </button>
      </div>

      {showCreate && canManageTeam && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
            Create Employee Credentials
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label htmlFor="emp-name" className="block text-xs font-medium text-[#52525B] mb-1">
                Full Name
              </label>
              <input
                id="emp-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maya Kapoor"
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
              />
            </div>
            <div>
              <label htmlFor="emp-email" className="block text-xs font-medium text-[#52525B] mb-1">
                Work Email
              </label>
              <input
                id="emp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maya@apnaezeestore.com"
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
              />
            </div>
            <div>
              <label htmlFor="emp-title" className="block text-xs font-medium text-[#52525B] mb-1">
                Job Title
              </label>
              <input
                id="emp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Catalog Specialist"
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
              />
            </div>
            <div>
              <label htmlFor="emp-role" className="block text-xs font-medium text-[#52525B] mb-1">
                Role Template
              </label>
              <select
                id="emp-role"
                value={role}
                onChange={(e) => handleRoleChange(e.target.value as RoleId)}
                className="w-full h-[40px] px-3 rounded-xl border border-[#D4D2CA] text-xs bg-[#F8F7F4] text-[#111111]"
              >
                <option value="operations_lead">Operations Lead</option>
                <option value="merchandiser">Catalog Merchandiser</option>
                <option value="support_specialist">Support Specialist</option>
                <option value="owner">Founder / Owner</option>
              </select>
            </div>
            <div>
              <label htmlFor="emp-passcode" className="block text-xs font-medium text-[#52525B] mb-1">
                Login PIN
              </label>
              <input
                id="emp-passcode"
                type="text"
                required
                maxLength={8}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#111111] mb-2">
              Initial Module Permissions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {ALL_PERMISSIONS.map((perm) => {
                const checked = customPerms.includes(perm.id);
                return (
                  <label
                    key={perm.id}
                    className="flex items-start gap-2 p-2.5 rounded-xl border border-[#E6E4DD] bg-[#F8F7F4] text-xs cursor-pointer hover:border-[#C5C2B8]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCustomPerms((prev) =>
                          prev.includes(perm.id)
                            ? prev.filter((p) => p !== perm.id)
                            : [...prev, perm.id]
                        )
                      }
                      className="mt-0.5 accent-[#111111]"
                    />
                    <span>
                      <strong className="block text-[#111111]">{perm.label}</strong>
                      <span className="text-[11px] text-[#71717A]">{perm.id}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              className="px-5 h-[38px] rounded-full bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold cursor-pointer"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 h-[38px] rounded-full border border-[#D4D2CA] text-xs font-medium text-[#52525B] hover:text-[#111111] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E6E4DD] rounded-2xl divide-y divide-[#ECEAE3] overflow-hidden">
          {employees.map((emp) => {
            const isInspected = inspectedEmployee?.id === emp.id;
            const isCurrentUser = activeEmployee.id === emp.id;
            return (
              <div
                key={emp.id}
                className={`p-4 flex items-center justify-between gap-3 transition-colors ${
                  isInspected ? 'bg-[#F8F7F4]' : 'hover:bg-[#FBFBF9]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedEmpId(emp.id)}
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#111111] truncate">
                      {emp.name}
                    </span>
                    {isCurrentUser && (
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#1D4ED8]">
                        Active Session
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#71717A] truncate">
                    {ROLE_LABELS[emp.role]} · {emp.email}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#52525B]">
                    PIN: {emp.passcode} · {emp.permissions.length} permissions ·{' '}
                    {emp.active ? 'Enabled' : 'Suspended'}
                  </p>
                </button>

                <button
                  type="button"
                  disabled={!emp.active || isCurrentUser}
                  onClick={() => onSwitchOperator(emp.id)}
                  className="px-3 h-[34px] rounded-full border border-[#D4D2CA] bg-white text-[11px] font-semibold text-[#111111] hover:border-[#111111] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isCurrentUser ? 'Current' : 'Impersonate'}
                </button>
              </div>
            );
          })}
        </div>

        {inspectedEmployee && (
          <div className="lg:col-span-7 bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E6E4DD]">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-[#111111]">
                    {inspectedEmployee.name}
                  </h3>
                </div>
                <p className="text-xs text-[#52525B] mt-0.5">
                  {inspectedEmployee.title} · {inspectedEmployee.email} · Login PIN{' '}
                  <span className="font-mono text-[#B45309]">{inspectedEmployee.passcode}</span>
                </p>
              </div>

              {inspectedEmployee.role !== 'owner' && (
                <button
                  type="button"
                  disabled={!canManageTeam}
                  onClick={() => onToggleEmployeeActive(inspectedEmployee.id)}
                  className={`px-3.5 h-[36px] rounded-full text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                    inspectedEmployee.active
                      ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                      : 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                  }`}
                >
                  {inspectedEmployee.active ? 'Suspend Account' : 'Reactivate Account'}
                </button>
              )}
            </div>

            {inspectedEmployee.role === 'owner' ? (
              <div className="p-4 rounded-xl bg-[#F8F7F4] border border-[#E6E4DD] text-xs text-[#52525B] flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                <span>
                  Founder / Owner accounts carry irrevocable full platform permissions across all modules.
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
                          ? 'border-[#111111] bg-[#F8F7F4]'
                          : 'border-[#E6E4DD] bg-white'
                      } ${canManageTeam ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                    >
                      <input
                        type="checkbox"
                        disabled={!canManageTeam}
                        checked={enabled}
                        onChange={() =>
                          onToggleEmployeePermission(inspectedEmployee.id, perm.id)
                        }
                        className="mt-0.5 accent-[#111111]"
                      />
                      <div>
                        <p className="font-semibold text-[#111111]">{perm.label}</p>
                        <p className="text-[11px] text-[#71717A] mt-0.5">
                          {perm.description}
                        </p>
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
