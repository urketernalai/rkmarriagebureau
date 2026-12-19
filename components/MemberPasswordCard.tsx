'use client';

import React, { useState } from 'react';
import { KeyRound, Lock, Phone, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

interface MemberPasswordCardProps {
  phoneNumber: string;
}

export default function MemberPasswordCard({ phoneNumber }: MemberPasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (newPassword.length < 6) {
      setStatusMsg({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setStatusMsg({ type: 'error', text: 'New password and Confirm New Password do not match.' });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusMsg({ type: 'error', text: data.message || 'Unable to change password.' });
      } else {
        setStatusMsg({ type: 'success', text: data.message });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error while updating password.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-purple-200 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-purple-800" />
          <div>
            <h2 className="text-lg font-bold font-serif text-maroon-950">
              Account Password &amp; Phone Numbers
            </h2>
            <p className="text-xs text-gray-500">
              You can change only your login password here. Your registered phone number is locked and cannot be changed.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-900 border border-pink-200 text-[11px] font-bold shrink-0">
          <Lock className="w-3 h-3" />
          <span>Phone Number Locked</span>
        </span>
      </div>

      {/* Side-by-side Login Phone Number & Profile Phone Number (Read-Only) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-pink-200 space-y-1">
          <label className="font-bold text-purple-900 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-pink-600" />
            <span>Login Phone Number (Locked)</span>
          </label>
          <input
            type="text"
            readOnly
            disabled
            value={phoneNumber || 'Not set'}
            className="w-full p-2.5 rounded-xl border border-pink-200 bg-white/80 font-mono font-bold text-purple-950 cursor-not-allowed"
          />
          <p className="text-[10px] text-gray-500">Cannot be modified by member</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-cream-50 border border-gold-200 space-y-1">
          <label className="font-bold text-maroon-900 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-maroon-800" />
            <span>Profile Phone Number (Synced)</span>
          </label>
          <input
            type="text"
            readOnly
            disabled
            value={phoneNumber || 'Not set'}
            className="w-full p-2.5 rounded-xl border border-gold-200 bg-white/80 font-mono font-bold text-maroon-950 cursor-not-allowed"
          />
          <p className="text-[10px] text-gray-500">Auto-linked to your profile contact place</p>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-900'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          {statusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Password-Only Update Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs items-end">
        <div>
          <label className="block font-bold text-gray-700 mb-1">Current Password *</label>
          <div className="relative">
            <input
              type={showCurrent ? 'text' : 'password'}
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full p-2.5 pr-9 rounded-xl border border-gray-300 bg-cream-50 font-medium focus:ring-2 focus:ring-purple-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              {showCurrent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">New Password (min 6 chars) *</label>
          <div className="relative">
            <input
              type={showNew ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2.5 pr-9 rounded-xl border border-gray-300 bg-cream-50 font-medium focus:ring-2 focus:ring-purple-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              {showNew ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block font-bold text-gray-700 mb-1">Confirm New Password *</label>
          <input
            type="password"
            required
            minLength={6}
            placeholder="Confirm new password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium focus:ring-2 focus:ring-purple-700 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6B21A8] to-[#DB2777] text-white font-bold text-xs shadow hover:brightness-110 transition disabled:opacity-50"
          >
            {saving ? 'Updating Password...' : 'Change Password Only'}
          </button>
        </div>
      </form>
    </div>
  );
}
