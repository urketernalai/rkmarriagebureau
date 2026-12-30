'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import {
  User,
  Briefcase,
  Users,
  Sparkles,
  Camera,
  Heart,
  ArrowLeft,
  Save,
  ShieldCheck,
} from 'lucide-react';
import TwoPhotoUploader from '@/components/TwoPhotoUploader';
import MemberPasswordCard from '@/components/MemberPasswordCard';
import { ALL_INDIAN_STATES_AND_UTS } from '@/lib/indianStates';

function calculateAgeFromDob(dobStr: string): number | null {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export default function EditProfilePage() {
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
    // 1. Personal & Address Details
    fullName: '',
    profileCreatedBy: 'Self',
    dateOfBirth: '1996-01-01',
    gender: 'Female',
    maritalStatus: 'Never Married',
    height: "5'5\" (165 cm)",
    weight: '',
    motherTongue: 'Telugu',
    religion: 'Hindu',
    caste: '',
    subCaste: '',
    nationality: 'Indian',
    country: 'India',
    state: 'Telangana',
    district: '',
    city: '',
    residentialLocation: '',

    // 2. Education & Profession
    highestQualification: '',
    degreeDetails: '',
    college: '',
    profession: '',
    jobTitle: '',
    employer: '',
    employmentType: 'Full Time',
    workLocation: '',
    annualIncomeRange: '10 - 15 Lakhs',
    workExperience: '',

    // 3. Family Details
    fatherName: '',
    fatherOccupation: '',
    motherName: '',
    motherOccupation: '',
    brothersCount: 0,
    sistersCount: 0,
    familyType: 'Nuclear',
    familyValues: 'Moderate',
    familyBackground: '',
    familyLocation: '',
    additionalFamilyInfo: '',

    // 4. Lifestyle & Biography
    languagesKnown: '',
    hobbies: '',
    dietaryPreference: 'Vegetarian',
    bio: '',
    personality: '',
    additionalInfo: '',
    contactSharingConsent: true,

    // 5. Partner Preferences
    preferredGender: 'Male',
    prefMinAge: 21,
    prefMaxAge: 35,
    prefMaritalStatus: 'Never Married',
    prefMinHeight: '',
    prefMaxHeight: '',
    prefEducation: '',
    prefProfession: '',
    prefIncomeRange: '',
    prefReligion: '',
    prefMotherTongue: '',
    prefCountry: 'India',
    prefState: '',
    prefDistrict: '',
    prefCity: '',
    additionalExpectations: '',

    // 6. Photos (1 Compulsory, 1 Optional)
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
        const pref = p.partnerPreferences || {};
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
          weight: p.weight || '',
          motherTongue: p.motherTongue || 'Telugu',
          religion: p.religion || 'Hindu',
          caste: p.caste || '',
          subCaste: p.subCaste || '',
          nationality: p.nationality || 'Indian',
          country: p.country || 'India',
          state: p.state || 'Telangana',
          district: p.district || '',
          city: p.city || '',
          residentialLocation: p.residentialLocation || '',

          highestQualification: p.highestQualification || '',
          degreeDetails: p.degreeDetails || '',
          college: p.college || '',
          profession: p.profession || '',
          jobTitle: p.jobTitle || '',
          employer: p.employer || '',
          employmentType: p.employmentType || 'Full Time',
          workLocation: p.workLocation || '',
          annualIncomeRange: p.annualIncomeRange || '10 - 15 Lakhs',
          workExperience: p.workExperience || '',

          fatherName: p.fatherName || '',
          fatherOccupation: p.fatherOccupation || '',
          motherName: p.motherName || '',
          motherOccupation: p.motherOccupation || '',
          brothersCount: p.brothersCount ?? 0,
          sistersCount: p.sistersCount ?? 0,
          familyType: p.familyType || 'Nuclear',
          familyValues: p.familyValues || 'Moderate',
          familyBackground: p.familyBackground || '',
          familyLocation: p.familyLocation || '',
          additionalFamilyInfo: p.additionalFamilyInfo || '',

          languagesKnown: p.languagesKnown || '',
          hobbies: p.hobbies || '',
          dietaryPreference: p.dietaryPreference || 'Vegetarian',
          bio: p.bio || '',
          personality: p.personality || '',
          additionalInfo: p.additionalInfo || '',
          contactSharingConsent: p.contactSharingConsent ?? true,

          preferredGender:
            pref.preferredGender || (p.gender === 'Male' ? 'Female' : 'Male'),
          prefMinAge: pref.minAge ?? 21,
          prefMaxAge: pref.maxAge ?? 35,
          prefMaritalStatus: pref.maritalStatus || 'Any',
          prefMinHeight: pref.minHeight || '',
          prefMaxHeight: pref.maxHeight || '',
          prefEducation: pref.education || '',
          prefProfession: pref.profession || '',
          prefIncomeRange: pref.incomeRange || '',
          prefReligion: pref.religion || '',
          prefMotherTongue: pref.motherTongue || '',
          prefCountry: pref.preferredCountry || 'India',
          prefState: pref.preferredState || '',
          prefDistrict: pref.preferredDistrict || '',
          prefCity: pref.preferredCity || '',
          additionalExpectations: pref.additionalExpectations || '',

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

  const calculatedAge = calculateAgeFromDob(formData.dateOfBirth);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (calculatedAge === null || calculatedAge < 18) {
      setErrorMsg('Only eligible adults aged 18 or older are allowed. Please verify Date of Birth.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.primaryPhoto) {
      setErrorMsg('Photo 1 (Primary Photograph) is compulsory.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
          fullName: formData.fullName,
          profileCreatedBy: formData.profileCreatedBy,
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          maritalStatus: formData.maritalStatus,
          height: formData.height,
          weight: formData.weight,
          motherTongue: formData.motherTongue,
          religion: formData.religion,
          caste: formData.caste,
          subCaste: formData.subCaste,
          nationality: formData.nationality,
          country: formData.country,
          state: formData.state,
          district: formData.district,
          city: formData.city,
          residentialLocation: formData.residentialLocation,

          highestQualification: formData.highestQualification,
          degreeDetails: formData.degreeDetails,
          college: formData.college,
          profession: formData.profession,
          jobTitle: formData.jobTitle,
          employer: formData.employer,
          employmentType: formData.employmentType,
          workLocation: formData.workLocation,
          annualIncomeRange: formData.annualIncomeRange,
          workExperience: formData.workExperience,

          fatherName: formData.fatherName,
          fatherOccupation: formData.fatherOccupation,
          motherName: formData.motherName,
          motherOccupation: formData.motherOccupation,
          brothersCount: Number(formData.brothersCount) || 0,
          sistersCount: Number(formData.sistersCount) || 0,
          familyType: formData.familyType,
          familyValues: formData.familyValues,
          familyBackground: formData.familyBackground,
          familyLocation: formData.familyLocation,
          additionalFamilyInfo: formData.additionalFamilyInfo,

          languagesKnown: formData.languagesKnown,
          hobbies: formData.hobbies,
          dietaryPreference: formData.dietaryPreference,
          bio: formData.bio,
          personality: formData.personality,
          additionalInfo: formData.additionalInfo,
          contactSharingConsent: Boolean(formData.contactSharingConsent),

          partnerPreferences: {
            preferredGender: formData.preferredGender,
            minAge: Number(formData.prefMinAge) || 21,
            maxAge: Number(formData.prefMaxAge) || 35,
            maritalStatus: formData.prefMaritalStatus || 'Any',
            minHeight: formData.prefMinHeight || null,
            maxHeight: formData.prefMaxHeight || null,
            education: formData.prefEducation || null,
            profession: formData.prefProfession || null,
            incomeRange: formData.prefIncomeRange || null,
            religion: formData.prefReligion || null,
            motherTongue: formData.prefMotherTongue || null,
            preferredCountry: formData.prefCountry || 'India',
            preferredState: formData.prefState || null,
            preferredDistrict: formData.prefDistrict || null,
            preferredCity: formData.prefCity || null,
            additionalExpectations: formData.additionalExpectations || null,
          },

          photos: [formData.primaryPhoto, formData.optionalPhoto].filter(Boolean),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Error updating profile.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSuccessMsg('All profile details updated successfully!');
        await refreshUser();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
            Matrimony ID:{' '}
            <span className="font-mono font-bold text-maroon-900">
              {user?.profile?.matrimonyId}
            </span>{' '}
            (Permanent) • All profile details are editable below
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

      <datalist id="indian-states-list">
        {ALL_INDIAN_STATES_AND_UTS.map((s) => (
          <option key={s.value} value={s.value} />
        ))}
      </datalist>

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading profile...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-8 text-xs"
        >
          {/* Section 1: Personal Details & Address */}
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-maroon-800" />
              <span>1. Personal Details &amp; Address</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-2xl bg-purple-50 border border-pink-200 space-y-1">
                <label className="block font-bold text-purple-900">
                  Login Phone Number (Locked)
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={memberPhone || user?.phoneNumber || 'Not set'}
                  className="w-full p-2.5 rounded-xl border border-pink-200 bg-white font-mono font-bold text-purple-950 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-500">
                  Locked — phone number cannot be changed
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-cream-50 border border-gold-200 space-y-1">
                <label className="block font-bold text-maroon-900">
                  Profile Phone Number (Synced)
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={memberPhone || user?.phoneNumber || 'Not set'}
                  className="w-full p-2.5 rounded-xl border border-gold-200 bg-white font-mono font-bold text-maroon-950 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-500">
                  Displayed side by side with your login mobile number
                </p>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Profile Created By</label>
                <select
                  value={formData.profileCreatedBy}
                  onChange={(e) => setFormData({ ...formData, profileCreatedBy: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Self">Self</option>
                  <option value="Parent">Parent</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Relative">Relative</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Gender *</label>
                <select
                  required
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Date of Birth *{' '}
                  {calculatedAge !== null && (
                    <span
                      className={`ml-1 font-mono text-[11px] ${
                        calculatedAge >= 18 ? 'text-green-700' : 'text-red-700'
                      }`}
                    >
                      (Age: {calculatedAge} yrs)
                    </span>
                  )}
                </label>
                <input
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Marital Status *</label>
                <select
                  required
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
                <label className="block font-bold text-gray-700 mb-1">Height *</label>
                <input
                  type="text"
                  required
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  placeholder={`e.g. 5'7" (170 cm)`}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Weight (Optional)</label>
                <input
                  type="text"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  placeholder="e.g. 64 kg"
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mother Tongue *</label>
                <input
                  type="text"
                  required
                  value={formData.motherTongue}
                  onChange={(e) => setFormData({ ...formData, motherTongue: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Religion *</label>
                <select
                  required
                  value={formData.religion}
                  onChange={(e) => setFormData({ ...formData, religion: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Hindu">Hindu</option>
                  <option value="Muslim">Muslim</option>
                  <option value="Christian">Christian</option>
                  <option value="Sikh">Sikh</option>
                  <option value="Jain">Jain</option>
                  <option value="Buddhist">Buddhist</option>
                  <option value="Parsi">Parsi</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Caste / Community</label>
                <input
                  type="text"
                  value={formData.caste}
                  onChange={(e) => setFormData({ ...formData, caste: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Sub-Caste (Optional)</label>
                <input
                  type="text"
                  value={formData.subCaste}
                  onChange={(e) => setFormData({ ...formData, subCaste: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Nationality</label>
                <input
                  type="text"
                  value={formData.nationality}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Country</label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">State *</label>
                <input
                  type="text"
                  required
                  list="indian-states-list"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="Select or enter state"
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">District</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Residential Address / Area</label>
                <input
                  type="text"
                  value={formData.residentialLocation}
                  onChange={(e) => setFormData({ ...formData, residentialLocation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Education & Career */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-maroon-800" />
              <span>2. Education &amp; Career</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Highest Qualification *</label>
                <input
                  type="text"
                  required
                  value={formData.highestQualification}
                  onChange={(e) =>
                    setFormData({ ...formData, highestQualification: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Degree / Specialization</label>
                <input
                  type="text"
                  value={formData.degreeDetails}
                  onChange={(e) => setFormData({ ...formData, degreeDetails: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">College / University</label>
                <input
                  type="text"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Profession / Occupation *</label>
                <input
                  type="text"
                  required
                  value={formData.profession}
                  onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Job Title / Role</label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Employer / Company</label>
                <input
                  type="text"
                  value={formData.employer}
                  onChange={(e) => setFormData({ ...formData, employer: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Employment Type</label>
                <select
                  value={formData.employmentType}
                  onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Full Time">Full Time</option>
                  <option value="Government / PSU">Government / PSU</option>
                  <option value="Business / Self-Employed">Business / Self-Employed</option>
                  <option value="Private Sector">Private Sector</option>
                  <option value="Part Time">Part Time</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Not Working">Not Working</option>
                </select>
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

              <div>
                <label className="block font-bold text-gray-700 mb-1">Annual Income *</label>
                <input
                  type="text"
                  required
                  value={formData.annualIncomeRange}
                  onChange={(e) =>
                    setFormData({ ...formData, annualIncomeRange: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Work Experience</label>
                <input
                  type="text"
                  value={formData.workExperience}
                  onChange={(e) => setFormData({ ...formData, workExperience: e.target.value })}
                  placeholder="e.g. 4 Years"
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Family Details */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-maroon-800" />
              <span>3. Family Details</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Father&apos;s Name</label>
                <input
                  type="text"
                  value={formData.fatherName}
                  onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Father&apos;s Occupation</label>
                <input
                  type="text"
                  value={formData.fatherOccupation}
                  onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mother&apos;s Name</label>
                <input
                  type="text"
                  value={formData.motherName}
                  onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mother&apos;s Occupation</label>
                <input
                  type="text"
                  value={formData.motherOccupation}
                  onChange={(e) => setFormData({ ...formData, motherOccupation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Number of Brothers</label>
                <input
                  type="number"
                  min={0}
                  value={formData.brothersCount}
                  onChange={(e) =>
                    setFormData({ ...formData, brothersCount: Number(e.target.value) })
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Number of Sisters</label>
                <input
                  type="number"
                  min={0}
                  value={formData.sistersCount}
                  onChange={(e) =>
                    setFormData({ ...formData, sistersCount: Number(e.target.value) })
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Family Type</label>
                <select
                  value={formData.familyType}
                  onChange={(e) => setFormData({ ...formData, familyType: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Nuclear">Nuclear</option>
                  <option value="Joint">Joint</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Family Values</label>
                <select
                  value={formData.familyValues}
                  onChange={(e) => setFormData({ ...formData, familyValues: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Moderate">Moderate</option>
                  <option value="Traditional">Traditional</option>
                  <option value="Liberal">Liberal</option>
                  <option value="Orthodox">Orthodox</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Family Native / Location</label>
                <input
                  type="text"
                  value={formData.familyLocation}
                  onChange={(e) => setFormData({ ...formData, familyLocation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Family Background</label>
                <textarea
                  rows={2}
                  value={formData.familyBackground}
                  onChange={(e) => setFormData({ ...formData, familyBackground: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Additional Family Info</label>
                <textarea
                  rows={2}
                  value={formData.additionalFamilyInfo}
                  onChange={(e) =>
                    setFormData({ ...formData, additionalFamilyInfo: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Lifestyle & Biography */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-maroon-800" />
              <span>4. Lifestyle, Biography &amp; Privacy</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Dietary Preference</label>
                <select
                  value={formData.dietaryPreference}
                  onChange={(e) => setFormData({ ...formData, dietaryPreference: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Jain">Jain</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Languages Known</label>
                <input
                  type="text"
                  value={formData.languagesKnown}
                  onChange={(e) => setFormData({ ...formData, languagesKnown: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Hobbies &amp; Interests</label>
                <input
                  type="text"
                  value={formData.hobbies}
                  onChange={(e) => setFormData({ ...formData, hobbies: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Personality</label>
                <input
                  type="text"
                  value={formData.personality}
                  onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Short Biography</label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">
                  Additional Matrimony Information
                </label>
                <textarea
                  rows={2}
                  value={formData.additionalInfo}
                  onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-purple-50 border border-pink-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(formData.contactSharingConsent)}
                onChange={(e) =>
                  setFormData({ ...formData, contactSharingConsent: e.target.checked })
                }
                className="w-4 h-4 accent-maroon-800"
              />
              <span className="font-semibold text-purple-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0" />
                <span>
                  Allow authorized registered members to view my contact number upon consent
                </span>
              </span>
            </label>
          </div>

          {/* Section 5: Partner Preferences */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2 flex items-center gap-2">
              <Heart className="w-4 h-4 text-maroon-800" />
              <span>5. Partner Preferences</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Gender</label>
                <select
                  value={formData.preferredGender}
                  onChange={(e) => setFormData({ ...formData, preferredGender: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Any">Any</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Marital Status</label>
                <select
                  value={formData.prefMaritalStatus}
                  onChange={(e) => setFormData({ ...formData, prefMaritalStatus: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Any">Any</option>
                  <option value="Never Married">Never Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Minimum Partner Age</label>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={formData.prefMinAge}
                  onChange={(e) => setFormData({ ...formData, prefMinAge: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Maximum Partner Age</label>
                <input
                  type="number"
                  min={18}
                  max={80}
                  value={formData.prefMaxAge}
                  onChange={(e) => setFormData({ ...formData, prefMaxAge: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Education</label>
                <input
                  type="text"
                  value={formData.prefEducation}
                  onChange={(e) => setFormData({ ...formData, prefEducation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Profession</label>
                <input
                  type="text"
                  value={formData.prefProfession}
                  onChange={(e) => setFormData({ ...formData, prefProfession: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Income</label>
                <input
                  type="text"
                  value={formData.prefIncomeRange}
                  onChange={(e) => setFormData({ ...formData, prefIncomeRange: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Religion / Community</label>
                <input
                  type="text"
                  value={formData.prefReligion}
                  onChange={(e) => setFormData({ ...formData, prefReligion: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Mother Tongue</label>
                <input
                  type="text"
                  value={formData.prefMotherTongue}
                  onChange={(e) => setFormData({ ...formData, prefMotherTongue: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred State</label>
                <input
                  type="text"
                  list="indian-states-list"
                  value={formData.prefState}
                  onChange={(e) => setFormData({ ...formData, prefState: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred City</label>
                <input
                  type="text"
                  value={formData.prefCity}
                  onChange={(e) => setFormData({ ...formData, prefCity: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Preferred Country</label>
                <input
                  type="text"
                  value={formData.prefCountry}
                  onChange={(e) => setFormData({ ...formData, prefCountry: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">
                  Additional Partner Expectations
                </label>
                <textarea
                  rows={2}
                  value={formData.additionalExpectations}
                  onChange={(e) =>
                    setFormData({ ...formData, additionalExpectations: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 6: Profile Photos (1 Compulsory, 1 Optional) */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 border-b border-gray-100 pb-2 flex items-center gap-2">
              <Camera className="w-4 h-4 text-maroon-800" />
              <span>6. Profile Photographs (Photo 1 Compulsory, Photo 2 Optional)</span>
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
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {!loading && <MemberPasswordCard phoneNumber={memberPhone || user?.phoneNumber || ''} />}
    </div>
  );
}
