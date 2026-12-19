'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthContext';
import { ShieldCheck, Lock, AlertTriangle, CheckCircle2, UserX, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import MemberPasswordCard from '@/components/MemberPasswordCard';

export default function PrivacySettingsPage() {
  const { user } = useAuth();
  const [consent, setConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Deletion request
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('Found match through RK Marriage Bureau');
  const [deleting, setDeleting] = useState(false);
  const [deletionSuccess, setDeletionSuccess] = useState(false);

  useEffect(() => {
    if (user?.profile) {
      setConsent(user.profile.contactSharingConsent);
    }
  }, [user]);

  const handleToggleConsent = async (newValue: boolean) => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/profile/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactSharingConsent: newValue }),
      });
      const data = await res.json();
      if (data.success) {
        setConsent(data.contactSharingConsent);
        setMessage(data.message);
        setTimeout(() => setMessage(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleting(true);
    try {
      const res = await fetch('/api/profile/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: deleteReason }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDeletionSuccess(true);
        setDeleteModalOpen(false);
        setMessage(data.message);
      } else {
        setMessage(data.message || 'Unable to process deletion request.');
      }
    } catch (err) {
      setMessage('Network error while submitting account deletion request.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon-800 hover:text-maroon-600 mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
          Privacy & Account Settings
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Control how your contact details are shared and manage your account status.
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-700" />
          <span>{message}</span>
        </div>
      )}

      {/* 1. Password Only Change & Side-by-Side Locked Phone Numbers */}
      <MemberPasswordCard phoneNumber={user?.phoneNumber || ''} />

      {/* 2. Contact Sharing Consent Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold font-serif text-maroon-950 flex items-center gap-2">
              <Lock className="w-5 h-5 text-maroon-800" />
              <span>Contact Sharing Consent</span>
            </h2>
            <p className="text-xs text-gray-600 max-w-xl leading-relaxed">
              When enabled, authorized registered members can view your registered mobile number. If paused, no members can view your phone number.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={consent}
              disabled={loading}
              onChange={(e) => handleToggleConsent(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-maroon-800" />
          </label>
        </div>

        <div className="p-3.5 rounded-xl bg-cream-50 border border-gold-200 text-xs text-gray-700">
          <strong>Current Status: </strong>
          {consent ? (
            <span className="text-green-800 font-bold">
              Active — Authorized registered members can view your phone number.
            </span>
          ) : (
            <span className="text-amber-800 font-bold">
              Paused — Your phone number will NOT be shared with new requesters.
            </span>
          )}
        </div>
      </div>

      {/* 2. Registered Phone & Account Reference */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-sm space-y-4">
        <h2 className="text-base font-bold font-serif text-maroon-950">
          Account Identification
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-cream-50 border border-gold-200">
            <span className="text-gray-500 block text-[11px]">Permanent Matrimony ID</span>
            <span className="text-base font-mono font-bold text-maroon-950">
              {user?.profile?.matrimonyId || 'Pending'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-cream-50 border border-gold-200">
            <span className="text-gray-500 block text-[11px]">Registered Mobile Number</span>
            <span className="text-base font-mono font-bold text-maroon-950">
              {user?.phoneNumber}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Account Deletion Request Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-red-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-red-700">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="text-base font-bold font-serif">
            Request Account Deletion
          </h2>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          If you have found your life partner or wish to permanently close your profile, you can submit an account deletion request. Your profile will be removed from all searches and unlisted immediately.
        </p>

        {deletionSuccess ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
            Your account deletion request has been logged. Our privacy officer will process and anonymize your data in accordance with our data retention policy.
          </div>
        ) : (
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="px-4 py-2.5 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
          >
            <UserX className="w-4 h-4" />
            <span>Submit Account Deletion Request</span>
          </button>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-red-200 shadow-2xl">
            <h3 className="text-base font-bold font-serif text-maroon-950">
              Confirm Account Deletion Request
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Are you sure? Once submitted, your Matrimony ID ({user?.profile?.matrimonyId}) and public profile will be unlisted immediately.
            </p>

            <form onSubmit={handleDeleteRequest} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Reason for leaving</label>
                <select
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50"
                >
                  <option value="Found match through RK Marriage Bureau">Found match through RK Marriage Bureau</option>
                  <option value="Found match elsewhere">Found match elsewhere</option>
                  <option value="Taking a break from matrimony">Taking a break from matrimony</option>
                  <option value="Privacy concerns">Privacy concerns</option>
                  <option value="Other">Other reason</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleting}
                  className="px-5 py-2 bg-red-700 hover:bg-red-800 text-white font-bold rounded-xl shadow disabled:opacity-50"
                >
                  {deleting ? 'Processing...' : 'Confirm Deletion Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
