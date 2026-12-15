'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { Heart, ArrowLeft, Save, CheckCircle2 } from 'lucide-react';

export default function PartnerPreferencesPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [pref, setPref] = useState({
    preferredGender: 'Male',
    minAge: 25,
    maxAge: 35,
    maritalStatus: 'Never Married',
    education: 'Graduate / Post Graduate',
    profession: 'Corporate, Tech, Healthcare, Finance',
    incomeRange: '15 Lakhs & above',
    religion: 'Hindu',
    motherTongue: 'Any',
    preferredState: 'Maharashtra',
    preferredCity: '',
    additionalExpectations: 'Looking for a compatible partner who respects family values and individual aspirations.',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile/me');
      const data = await res.json();
      if (data.success && data.profile?.partnerPreferences) {
        const p = data.profile.partnerPreferences;
        setPref({
          preferredGender: p.preferredGender || 'Male',
          minAge: p.minAge || 25,
          maxAge: p.maxAge || 35,
          maritalStatus: p.maritalStatus || 'Never Married',
          education: p.education || '',
          profession: p.profession || '',
          incomeRange: p.incomeRange || '',
          religion: p.religion || '',
          motherTongue: p.motherTongue || '',
          preferredState: p.preferredState || '',
          preferredCity: p.preferredCity || '',
          additionalExpectations: p.additionalExpectations || '',
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/profile/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...user?.profile,
          partnerPreferences: pref,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg('Partner preferences updated successfully!');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon-800 hover:text-maroon-600 mb-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
            Partner Expectations & Preferences
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            These criteria guide our algorithmic recommendations and match prioritisation.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-900 text-xs font-semibold rounded-xl">
          ✓ {successMsg}
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading preferences...
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Preferred Gender</label>
              <select
                value={pref.preferredGender}
                onChange={(e) => setPref({ ...pref, preferredGender: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Age Range ({pref.minAge} to {pref.maxAge} yrs)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={18}
                  max={70}
                  value={pref.minAge}
                  onChange={(e) => setPref({ ...pref, minAge: Number(e.target.value) })}
                  className="w-1/2 p-2.5 rounded-xl border border-gray-300 bg-cream-50 text-center font-bold"
                />
                <span>to</span>
                <input
                  type="number"
                  min={18}
                  max={70}
                  value={pref.maxAge}
                  onChange={(e) => setPref({ ...pref, maxAge: Number(e.target.value) })}
                  className="w-1/2 p-2.5 rounded-xl border border-gray-300 bg-cream-50 text-center font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Marital Status</label>
              <select
                value={pref.maritalStatus}
                onChange={(e) => setPref({ ...pref, maritalStatus: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              >
                <option value="Never Married">Never Married</option>
                <option value="Any">Any</option>
                <option value="Divorced">Divorced</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Preferred Education</label>
              <input
                type="text"
                value={pref.education}
                onChange={(e) => setPref({ ...pref, education: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Preferred Profession</label>
              <input
                type="text"
                value={pref.profession}
                onChange={(e) => setPref({ ...pref, profession: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Preferred Location / State</label>
              <input
                type="text"
                value={pref.preferredState}
                onChange={(e) => setPref({ ...pref, preferredState: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Additional Expectations</label>
              <textarea
                rows={3}
                value={pref.additionalExpectations}
                onChange={(e) => setPref({ ...pref, additionalExpectations: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl font-bold shadow transition"
            >
              {saving ? 'Saving...' : 'Update Preferences'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
