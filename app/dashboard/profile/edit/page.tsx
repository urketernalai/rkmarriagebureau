'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { User, Briefcase, Users, Sparkles, Camera, Check, ArrowLeft, Save, ShieldCheck } from 'lucide-react';
import TwoPhotoUploader from '@/components/TwoPhotoUploader';
import MemberPasswordCard from '@/components/MemberPasswordCard';

export default function EditProfilePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registrationDate, setRegistrationDate] = useState<string | null>(null);
  const [expiryDate, setExpiryDate] = useState<string | null>(null);
  const [membershipName, setMembershipName] = useState<string | null>(null);
  const [memberPhone, setMemberPhone] = useState<string>('');

  const [formData, setFormData] = useState<any>({
    fullName: '',
    profileCreatedBy: 'Self',
    dateOfBirth: '1996-01-01',
    gender: 'Female',
    maritalStatus: 'Never Married',
    height: "5'5\" (165 cm)",
    weight: '55 kg',
    motherTongue: 'Hindi',
    religion: 'Hindu',
    caste: '',
    subCaste: '',
    state: 'Maharashtra',
    city: 'Mumbai',
    residentialLocation: 'Andheri West',
    highestQualification: 'Master of Technology (M.Tech)',
    degreeDetails: 'Computer Science',
    college: 'Reputed University',
    profession: 'Software Architect',
    jobTitle: 'Principal Engineer',
    employer: 'Tech Corp',
    annualIncomeRange: '25 - 35 Lakhs',
    workLocation: 'Mumbai',
    familyType: 'Nuclear',
    familyValues: 'Moderate',
    familyBackground: 'Cultured and respected family.',
    dietaryPreference: 'Vegetarian',
    languagesKnown: 'Hindi, English',
    hobbies: 'Music, hiking, reading',
    bio: 'Dedicated professional seeking an educated, cultured life companion.',
    contactSharingConsent: true,
    primaryPhoto: '',
    optionalPhoto: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile/me');
      const data = await res.json();
      if (data.success && data.profile) {
        const p = data.profile;
        setMemberPhone(data.phoneNumber || user?.phoneNumber || '');
        setRegistrationDate(data.registrationDate || p.createdAt || null);
        const mem = data.activeMembership || data.latestMembership || null;
        setExpiryDate(mem?.endDate || null);
        setMembershipName(mem?.plan?.name || null);
        setFormData({
          fullName: p.fullName || '',
          profileCreatedBy: p.profileCreatedBy || 'Self',
          dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '1996-01-01',
          gender: p.gender || 'Female',
          maritalStatus: p.maritalStatus || 'Never Married',
          height: p.height || "5'5\" (165 cm)",
          weight: p.weight || '55 kg',
          motherTongue: p.motherTongue || 'Hindi',
          religion: p.religion || 'Hindu',
          caste: p.caste || '',
          subCaste: p.subCaste || '',
          state: p.state || 'Maharashtra',
          city: p.city || 'Mumbai',
          residentialLocation: p.residentialLocation || '',
          highestQualification: p.highestQualification || '',
          degreeDetails: p.degreeDetails || '',
          college: p.college || '',
          profession: p.profession || '',
          jobTitle: p.jobTitle || '',
          employer: p.employer || '',
          annualIncomeRange: p.annualIncomeRange || '15 - 25 Lakhs',
          workLocation: p.workLocation || '',
          familyType: p.familyType || 'Nuclear',
          familyValues: p.familyValues || 'Moderate',
          familyBackground: p.familyBackground || '',
          dietaryPreference: p.dietaryPreference || 'Vegetarian',
          languagesKnown: p.languagesKnown || 'Hindi, English',
          hobbies: p.hobbies || '',
          bio: p.bio || '',
          contactSharingConsent: p.contactSharingConsent ?? true,
          primaryPhoto: p.photos?.[0]?.photoUrl || '',
          optionalPhoto: p.photos?.[1]?.photoUrl || '',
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
    if (!formData.primaryPhoto) {
      setErrorMsg('Photo 1 (Primary Photograph) is compulsory.');
      return;
    }
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/profile/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          photos: [formData.primaryPhoto, formData.optionalPhoto].filter(Boolean),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Error updating profile.');
      } else {
        setSuccessMsg('Profile updated successfully!');
        await refreshUser();
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setErrorMsg('Network error. Please try again.');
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
            Edit Matrimonial Profile
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Matrimony ID: <span className="font-mono font-bold text-maroon-900">{user?.profile?.matrimonyId}</span> (Permanent)
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
            {registrationDate && (
              <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-900 border border-pink-200 font-semibold">
                Registration Date:{' '}
                {new Date(registrationDate).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-lg bg-cream-100 text-maroon-900 border border-gold-300 font-semibold">
              Expiry Date:{' '}
              {expiryDate
                ? `${new Date(expiryDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}${membershipName ? ` (${membershipName})` : ''}`
                : 'No Active Plan'}
            </span>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-900 text-xs font-semibold">
          ✓ {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading profile...
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-6 text-xs">
          {/* Section 1 */}
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2">
              Personal Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-2xl bg-purple-50 border border-pink-200 space-y-1">
                <label className="block font-bold text-purple-900">Login Phone Number (Locked)</label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={memberPhone || user?.phoneNumber || 'Not set'}
                  className="w-full p-2.5 rounded-xl border border-pink-200 bg-white font-mono font-bold text-purple-950 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-500">Locked — phone number cannot be changed</p>
              </div>

              <div className="p-3 rounded-2xl bg-cream-50 border border-gold-200 space-y-1">
                <label className="block font-bold text-maroon-900">Profile Phone Number (Synced)</label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={memberPhone || user?.phoneNumber || 'Not set'}
                  className="w-full p-2.5 rounded-xl border border-gold-200 bg-white font-mono font-bold text-maroon-950 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-500">Displayed side by side with your login mobile number</p>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Marital Status</label>
                <select
                  value={formData.maritalStatus}
                  onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Never Married">Never Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Height</label>
                <input
                  type="text"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mother Tongue</label>
                <input
                  type="text"
                  value={formData.motherTongue}
                  onChange={(e) => setFormData({ ...formData, motherTongue: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Career */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2">
              Education & Career
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Qualification</label>
                <input
                  type="text"
                  value={formData.highestQualification}
                  onChange={(e) => setFormData({ ...formData, highestQualification: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Profession</label>
                <input
                  type="text"
                  value={formData.profession}
                  onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Annual Income</label>
                <input
                  type="text"
                  value={formData.annualIncomeRange}
                  onChange={(e) => setFormData({ ...formData, annualIncomeRange: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Work Location</label>
                <input
                  type="text"
                  value={formData.workLocation}
                  onChange={(e) => setFormData({ ...formData, workLocation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Biography */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2">
              Biography & Lifestyle
            </h3>
            <div>
              <label className="block font-bold text-gray-700 mb-1">Short Biography</label>
              <textarea
                rows={4}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
              />
            </div>
          </div>

          {/* Section 4: Profile Photos (1 Compulsory, 1 Optional) */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2">
              Profile Photographs (Photo 1 Compulsory, Photo 2 Optional)
            </h3>
            <TwoPhotoUploader
              primaryPhoto={formData.primaryPhoto}
              optionalPhoto={formData.optionalPhoto}
              onChange={(primary, optional) =>
                setFormData((prev: any) => ({
                  ...prev,
                  primaryPhoto: primary,
                  optionalPhoto: optional,
                }))
              }
              onError={(msg) => setErrorMsg(msg)}
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <Link
              href="/dashboard"
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl font-bold shadow flex items-center gap-2"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {!loading && <MemberPasswordCard phoneNumber={memberPhone || user?.phoneNumber || ''} />}
    </div>
  );
}
