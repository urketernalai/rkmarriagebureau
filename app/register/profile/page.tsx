'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import TwoPhotoUploader from '@/components/TwoPhotoUploader';
import ProfilePhotoSlider from '@/components/ProfilePhotoSlider';
import {
  Heart,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  User,
  GraduationCap,
  Briefcase,
  Users,
  Sparkles,
  Camera,
  Check,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export default function RegistrationFormPage() {
  const router = useRouter();
  const { user, loading: authLoading, openLoginModal, refreshUser } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 7;
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [freePromo, setFreePromo] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/membership/plans')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.freeRegistration?.isActiveNow) {
          setFreePromo(d.freeRegistration);
        }
      })
      .catch(() => {});
  }, []);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Personal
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
    nationality: 'Indian',
    country: 'India',
    state: 'Maharashtra',
    district: '',
    city: 'Mumbai',
    residentialLocation: 'Andheri West',

    // Step 2: Education & Profession
    highestQualification: "Master's Degree (M.Tech / MBA / MS)",
    degreeDetails: 'Computer Science & Engineering',
    college: 'Reputed University',
    profession: 'Software Engineer',
    jobTitle: 'Senior Software Engineer',
    employer: 'Technology Solutions Corp',
    employmentType: 'Full Time',
    workLocation: 'Mumbai',
    annualIncomeRange: '15 - 25 Lakhs',
    workExperience: '5 Years',

    // Step 3: Family Details
    fatherName: '',
    fatherOccupation: 'Government Service (Retd)',
    motherName: '',
    motherOccupation: 'Homemaker',
    brothersCount: 0,
    sistersCount: 1,
    familyType: 'Nuclear',
    familyValues: 'Moderate',
    familyBackground: 'Cultured, educated middle-class family with traditional moral values.',
    familyLocation: 'Mumbai',
    additionalFamilyInfo: '',

    // Step 4: Lifestyle
    languagesKnown: 'Hindi, English',
    hobbies: 'Reading, music, travelling, cooking',
    dietaryPreference: 'Vegetarian',
    bio: 'Simple, cheerful, and ambitious professional who values both career dedication and family harmony. Looking for an educated, respectful life companion.',
    personality: 'Friendly, warm, humorous, and dependable.',
    additionalInfo: '',

    // Step 5: Partner Preferences
    preferredGender: 'Male',
    prefMinAge: 26,
    prefMaxAge: 34,
    prefMaritalStatus: 'Never Married',
    prefEducation: 'Graduate / Post Graduate',
    prefProfession: 'IT, Healthcare, Finance, or Corporate',
    prefIncomeRange: '15 Lakhs & above',
    prefReligion: 'Hindu',
    prefMotherTongue: 'Hindi, Marathi',
    prefState: 'Maharashtra',
    prefCity: '',
    additionalExpectations: 'Looking for a well-educated partner with good family values and mutual respect.',

    // Step 6: Photos (Slot 1 Compulsory, Slot 2 Optional)
    primaryPhoto: '',
    optionalPhoto: '',

    // Step 7: Consent
    consentAccuracy: false,
    consentPrivacy: false,
    contactSharingConsent: true,
  });

  // Calculate age automatically from DOB
  const calculateAge = (dobString: string): number => {
    if (!dobString) return 0;
    const dob = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return Math.max(0, age);
  };

  const calculatedAge = calculateAge(formData.dateOfBirth);

  useEffect(() => {
    if (!authLoading && !user) {
      openLoginModal('/register/profile');
    }
  }, [authLoading, user]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    setErrorMsg(null);
    if (step === 1) {
      if (!formData.fullName.trim()) {
        setErrorMsg('Please enter your full legal name.');
        return false;
      }
      if (calculatedAge < 18) {
        setErrorMsg('Only eligible adults aged 18 or older can register on Marriage Bureau.');
        return false;
      }
      if (!formData.state || !formData.city) {
        setErrorMsg('Please select your state and city.');
        return false;
      }
    }
    if (step === 2) {
      if (!formData.highestQualification || !formData.profession || !formData.annualIncomeRange) {
        setErrorMsg('Please fill in your qualification, profession, and income range.');
        return false;
      }
    }
    if (step === 6) {
      if (!formData.primaryPhoto) {
        setErrorMsg('Please upload Photo 1 (compulsory primary photograph) before continuing.');
        return false;
      }
    }
    if (step === 7) {
      if (!formData.consentAccuracy || !formData.consentPrivacy) {
        setErrorMsg('Please confirm that the details are accurate and accept the terms to proceed.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setErrorMsg(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitProfile = async () => {
    if (!validateStep(7)) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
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
        brothersCount: formData.brothersCount,
        sistersCount: formData.sistersCount,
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
        contactSharingConsent: formData.contactSharingConsent,
        partnerPreferences: {
          preferredGender: formData.preferredGender,
          minAge: formData.prefMinAge,
          maxAge: formData.prefMaxAge,
          maritalStatus: formData.prefMaritalStatus,
          education: formData.prefEducation,
          profession: formData.prefProfession,
          incomeRange: formData.prefIncomeRange,
          religion: formData.prefReligion,
          motherTongue: formData.prefMotherTongue,
          preferredState: formData.prefState,
          preferredCity: formData.prefCity,
          additionalExpectations: formData.additionalExpectations,
        },
        photos: [formData.primaryPhoto, formData.optionalPhoto].filter(Boolean),
      };

      const res = await fetch('/api/profile/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Failed to save profile. Please verify your details.');
      } else {
        await refreshUser();
        const promoParams = data.freeMembershipActivated
          ? `&freePromo=1&promoPlan=${encodeURIComponent(data.freePromoPlanName || 'Basic Registration')}`
          : '';
        // Redirect to registration success page showing the unique permanent Matrimony ID + WhatsApp ID send process
        router.push(
          `/register/success?matrimonyId=${encodeURIComponent(data.matrimonyId)}&name=${encodeURIComponent(formData.fullName)}&city=${encodeURIComponent(formData.city)}${promoParams}`
        );
      }
    } catch (err) {
      setErrorMsg('Network error while saving profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, title: 'Personal', icon: User },
    { num: 2, title: 'Education & Career', icon: Briefcase },
    { num: 3, title: 'Family Details', icon: Users },
    { num: 4, title: 'Lifestyle & Bio', icon: Sparkles },
    { num: 5, title: 'Partner Preferences', icon: Heart },
    { num: 6, title: 'Photo Upload', icon: Camera },
    { num: 7, title: 'Review & Submit', icon: CheckCircle2 },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header Banner */}
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-gold-700 font-mono">
          MATRIMONIAL REGISTRATION
        </span>
        <h1 className="text-3xl font-serif font-black text-maroon-950">
          Complete Your Matrimony Profile
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto">
          Please fill in authentic details. A permanent unique Matrimony ID will be automatically generated upon submission.
        </p>
      </div>

      {freePromo?.isActiveNow && (
        <div className="bg-gradient-to-r from-purple-800 via-pink-600 to-orange-500 text-white rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-left">
            <Sparkles className="w-6 h-6 text-orange-100 shrink-0" />
            <div>
              <div className="text-sm font-serif font-bold">
                {freePromo.title} — Register FREE Today (₹0 Plan Fee)
              </div>
              <p className="text-xs text-white/90">
                Submit your profile to activate {freePromo.planName} search access free of cost (₹0)!
              </p>
            </div>
          </div>
          {freePromo.endDate && (
            <span className="px-3 py-1 rounded-full bg-white/20 text-[11px] font-mono font-bold shrink-0">
              Ends {new Date(freePromo.endDate).toLocaleDateString('en-IN')}
            </span>
          )}
        </div>
      )}

      {/* Progress Indicators Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gold-200 shadow-sm">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-4 right-4 h-1 bg-cream-200 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-4 h-1 bg-gradient-to-r from-maroon-800 to-gold-500 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 95}%` }}
          />

          {stepsList.map((s) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;
            const Icon = s.icon;

            return (
              <div key={s.num} className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    if (s.num < currentStep) setCurrentStep(s.num);
                  }}
                  disabled={s.num > currentStep}
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition shadow-sm ${
                    isCompleted
                      ? 'bg-maroon-800 text-gold-300'
                      : isCurrent
                      ? 'bg-gold-500 text-maroon-950 ring-4 ring-gold-200'
                      : 'bg-cream-100 text-gray-400 border border-gray-300'
                  }`}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
                <span
                  className={`hidden sm:block text-[11px] font-semibold mt-1.5 whitespace-nowrap ${
                    isCurrent ? 'text-maroon-900 font-bold' : 'text-gray-500'
                  }`}
                >
                  {s.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Error Message Alert */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Step Form Container */}
      <div className="bg-white rounded-3xl border-2 border-gold-300 shadow-xl p-6 sm:p-10">
        {/* STEP 1: PERSONAL DETAILS */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 1: Personal & Demographic Details
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Eligible adults (aged 18+) only.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-pink-200 space-y-1">
                <label className="block font-bold text-purple-900">
                  Login Phone Number (Locked)
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={user?.phoneNumber || 'Please sign in first'}
                  className="w-full p-2.5 rounded-xl border border-pink-200 bg-white font-mono font-bold text-purple-950 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-500">Fixed login mobile number — cannot be changed</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-cream-50 border border-gold-200 space-y-1">
                <label className="block font-bold text-maroon-900">
                  Profile Contact Phone Number (Auto-Linked)
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={user?.phoneNumber || 'Please sign in first'}
                  className="w-full p-2.5 rounded-xl border border-gold-200 bg-white font-mono font-bold text-maroon-950 cursor-not-allowed"
                />
                <p className="text-[10px] text-gray-500">Displayed at your profile phone number place (with consent)</p>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">
                  Full Legal Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ananya Sundaram Iyer"
                  value={formData.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900 focus:ring-2 focus:ring-maroon-700"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Profile Created By
                </label>
                <select
                  value={formData.profileCreatedBy}
                  onChange={(e) => handleChange('profileCreatedBy', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Self">Self</option>
                  <option value="Parent">Parent</option>
                  <option value="Guardian">Guardian</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Relative">Relative</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Gender <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => {
                    const g = e.target.value;
                    handleChange('gender', g);
                    handleChange('preferredGender', g === 'Female' ? 'Male' : 'Female');
                  }}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Date of Birth <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Calculated Age
                </label>
                <div className="w-full p-3 rounded-xl border border-gray-200 bg-cream-100 font-bold text-maroon-900">
                  {calculatedAge} Years Old {calculatedAge < 18 && <span className="text-red-600 font-bold ml-2">(Must be 18+)</span>}
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Marital Status <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.maritalStatus}
                  onChange={(e) => handleChange('maritalStatus', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Never Married">Never Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Height <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.height}
                  onChange={(e) => handleChange('height', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="5'0&quot; (152 cm)">5&apos;0&quot; (152 cm)</option>
                  <option value="5'2&quot; (157 cm)">5&apos;2&quot; (157 cm)</option>
                  <option value="5'4&quot; (162 cm)">5&apos;4&quot; (162 cm)</option>
                  <option value="5'5&quot; (165 cm)">5&apos;5&quot; (165 cm)</option>
                  <option value="5'7&quot; (170 cm)">5&apos;7&quot; (170 cm)</option>
                  <option value="5'9&quot; (175 cm)">5&apos;9&quot; (175 cm)</option>
                  <option value="5'11&quot; (180 cm)">5&apos;11&quot; (180 cm)</option>
                  <option value="6'0&quot; (183 cm)">6&apos;0&quot; (183 cm)</option>
                  <option value="6'2&quot; (188 cm)">6&apos;2&quot; (188 cm)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Mother Tongue <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hindi, Tamil, Marathi"
                  value={formData.motherTongue}
                  onChange={(e) => handleChange('motherTongue', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Religion <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.religion}
                  onChange={(e) => handleChange('religion', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Hindu">Hindu</option>
                  <option value="Muslim">Muslim</option>
                  <option value="Sikh">Sikh</option>
                  <option value="Christian">Christian</option>
                  <option value="Jain">Jain</option>
                  <option value="Parsi">Parsi</option>
                  <option value="Buddhist">Buddhist</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Caste / Community (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Brahmin, Agarwal, Maratha"
                  value={formData.caste}
                  onChange={(e) => handleChange('caste', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  State <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maharashtra, Karnataka, Delhi"
                  value={formData.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, Pune, Bangalore"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: EDUCATION AND PROFESSION */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 2: Education & Professional Background
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Share your educational qualifications and career standing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Highest Educational Qualification <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.highestQualification}
                  onChange={(e) => handleChange('highestQualification', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Master of Technology (M.Tech)">Master of Technology (M.Tech)</option>
                  <option value="Master of Business Administration (MBA)">Master of Business Administration (MBA)</option>
                  <option value="Doctor of Medicine / MS (Doctor)">Doctor of Medicine / MS (Doctor)</option>
                  <option value="Chartered Accountant (CA)">Chartered Accountant (CA)</option>
                  <option value="Bachelor of Engineering / B.Tech">Bachelor of Engineering / B.Tech</option>
                  <option value="Postgraduate / Master's Degree">Postgraduate / Master&apos;s Degree</option>
                  <option value="Bachelor's Degree">Bachelor&apos;s Degree</option>
                  <option value="Civil Services / IAS / IPS">Civil Services / IAS / IPS</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Degree / Field of Study
                </label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science, Finance, Architecture"
                  value={formData.degreeDetails}
                  onChange={(e) => handleChange('degreeDetails', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Profession / Occupation <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineer, Doctor, CA"
                  value={formData.profession}
                  onChange={(e) => handleChange('profession', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Consultant, Manager"
                  value={formData.jobTitle}
                  onChange={(e) => handleChange('jobTitle', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Employer / Company (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. MNC, Hospital, Self-employed"
                  value={formData.employer}
                  onChange={(e) => handleChange('employer', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Annual Income Range <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.annualIncomeRange}
                  onChange={(e) => handleChange('annualIncomeRange', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="5 - 10 Lakhs">₹5 - ₹10 Lakhs</option>
                  <option value="10 - 15 Lakhs">₹10 - ₹15 Lakhs</option>
                  <option value="15 - 25 Lakhs">₹15 - ₹25 Lakhs</option>
                  <option value="25 - 35 Lakhs">₹25 - ₹35 Lakhs</option>
                  <option value="35 - 50 Lakhs">₹35 - ₹50 Lakhs</option>
                  <option value="50 Lakhs & above">₹50 Lakhs & above</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: FAMILY DETAILS */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 3: Family Details & Values
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Share respectful family background for prospective matches.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Father&apos;s Occupation (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Retired Bank Manager, Businessman"
                  value={formData.fatherOccupation}
                  onChange={(e) => handleChange('fatherOccupation', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Mother&apos;s Occupation (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Homemaker, Teacher, Professor"
                  value={formData.motherOccupation}
                  onChange={(e) => handleChange('motherOccupation', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Number of Brothers
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={formData.brothersCount}
                  onChange={(e) => handleChange('brothersCount', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Number of Sisters
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={formData.sistersCount}
                  onChange={(e) => handleChange('sistersCount', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Family Type
                </label>
                <select
                  value={formData.familyType}
                  onChange={(e) => handleChange('familyType', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Nuclear">Nuclear</option>
                  <option value="Joint">Joint</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Family Values
                </label>
                <select
                  value={formData.familyValues}
                  onChange={(e) => handleChange('familyValues', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Moderate">Moderate</option>
                  <option value="Traditional">Traditional</option>
                  <option value="Liberal">Liberal</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">
                  Family Background Overview
                </label>
                <textarea
                  rows={3}
                  value={formData.familyBackground}
                  onChange={(e) => handleChange('familyBackground', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: LIFESTYLE & BIO */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 4: Lifestyle & Biography
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Give prospective partners an authentic glimpse into your personality.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Dietary Preference
                </label>
                <select
                  value={formData.dietaryPreference}
                  onChange={(e) => handleChange('dietaryPreference', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Vegan">Vegan</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Languages Known
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hindi, English, Marathi, Tamil"
                  value={formData.languagesKnown}
                  onChange={(e) => handleChange('languagesKnown', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Hobbies & Interests
                </label>
                <input
                  type="text"
                  placeholder="e.g. Classical music, badminton, travelling, yoga"
                  value={formData.hobbies}
                  onChange={(e) => handleChange('hobbies', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Short Biography / About Me
                </label>
                <textarea
                  rows={4}
                  value={formData.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  placeholder="Describe your character, aspirations, and marriage values..."
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: PARTNER PREFERENCES */}
        {currentStep === 5 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 5: Ideal Partner Preferences
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Set expectations for matching algorithm calculations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Preferred Gender
                </label>
                <select
                  value={formData.preferredGender}
                  onChange={(e) => handleChange('preferredGender', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Preferred Age Range ({formData.prefMinAge} to {formData.prefMaxAge} yrs)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={18}
                    max={60}
                    value={formData.prefMinAge}
                    onChange={(e) => handleChange('prefMinAge', e.target.value)}
                    className="w-1/2 p-3 rounded-xl border border-gray-300 bg-cream-50 text-center font-bold"
                  />
                  <span>to</span>
                  <input
                    type="number"
                    min={18}
                    max={60}
                    value={formData.prefMaxAge}
                    onChange={(e) => handleChange('prefMaxAge', e.target.value)}
                    className="w-1/2 p-3 rounded-xl border border-gray-300 bg-cream-50 text-center font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Preferred Marital Status
                </label>
                <select
                  value={formData.prefMaritalStatus}
                  onChange={(e) => handleChange('prefMaritalStatus', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Never Married">Never Married</option>
                  <option value="Any">Any</option>
                  <option value="Divorced">Divorced</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Preferred Education
                </label>
                <input
                  type="text"
                  placeholder="e.g. Master's, CA, Doctor, Engineer"
                  value={formData.prefEducation}
                  onChange={(e) => handleChange('prefEducation', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Preferred Income
                </label>
                <select
                  value={formData.prefIncomeRange}
                  onChange={(e) => handleChange('prefIncomeRange', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                >
                  <option value="Any">Any</option>
                  <option value="10 Lakhs & above">₹10 Lakhs & above</option>
                  <option value="15 Lakhs & above">₹15 Lakhs & above</option>
                  <option value="25 Lakhs & above">₹25 Lakhs & above</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Preferred State / Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maharashtra, Delhi, Bangalore"
                  value={formData.prefState}
                  onChange={(e) => handleChange('prefState', e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: PHOTO UPLOAD */}
        {currentStep === 6 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 6: Profile Photo Upload (Up to 2 Photos)
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Photo 1 (Primary) is compulsory and Photo 2 is optional. Both photos slide one by one on your profile.
              </p>
            </div>

            <div className="space-y-4">
              <TwoPhotoUploader
                primaryPhoto={formData.primaryPhoto}
                optionalPhoto={formData.optionalPhoto}
                onChange={(primary, optional) =>
                  setFormData((prev) => ({
                    ...prev,
                    primaryPhoto: primary,
                    optionalPhoto: optional,
                  }))
                }
                onError={(msg) => setErrorMsg(msg)}
              />

              <div className="p-3 rounded-xl bg-gold-50 border border-gold-200 text-xs text-gold-900 space-y-1">
                <span className="font-bold flex items-center gap-1.5 text-gold-800">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Privacy Notice:</span>
                </span>
                <p className="text-[11px] text-gray-600">
                  Your uploaded photograph(s) are displayed respectfully on your verified profile with smooth one-by-one sliding.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: REVIEW AND SUBMIT */}
        {currentStep === 7 && (
          <div className="space-y-6 animate-in fade-in">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-xl font-serif font-bold text-maroon-950">
                Step 7: Final Review & Submission
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Please verify all profile details before generating your permanent Matrimony ID.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              {/* Summary Card */}
              <div className="bg-cream-50 p-5 rounded-2xl border border-gold-200 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-28 shrink-0">
                    <ProfilePhotoSlider
                      photos={[formData.primaryPhoto, formData.optionalPhoto].filter(Boolean)}
                      alt={formData.fullName || 'Applicant'}
                      aspectClass="aspect-[3/4] rounded-xl border border-gold-300"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-3">
                    <div className="flex items-center justify-between border-b border-gold-100 pb-2">
                      <div>
                        <h3 className="text-base font-bold font-serif text-maroon-950">
                          {formData.fullName}
                        </h3>
                        <span className="text-gray-500 text-[11px]">
                          {formData.gender} • {calculatedAge} Yrs • {formData.height}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setCurrentStep(6)}
                          className="text-purple-800 font-bold underline"
                        >
                          Edit Photos
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(1)}
                          className="text-maroon-800 font-bold underline"
                        >
                          Edit Details
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-gray-700">
                      <p><strong>Profession:</strong> {formData.profession}</p>
                      <p><strong>Qualification:</strong> {formData.highestQualification}</p>
                      <p><strong>Income:</strong> {formData.annualIncomeRange}</p>
                      <p><strong>Location:</strong> {formData.city}, {formData.state}</p>
                      <p><strong>Religion:</strong> {formData.religion} {formData.caste ? `(${formData.caste})` : ''}</p>
                      <p><strong>Mother Tongue:</strong> {formData.motherTongue}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Consent Checkboxes */}
              <div className="space-y-3 pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.consentAccuracy}
                    onChange={(e) => handleChange('consentAccuracy', e.target.checked)}
                    className="mt-0.5 rounded text-maroon-800 focus:ring-maroon-700 h-4 w-4 shrink-0"
                  />
                  <span className="text-gray-700">
                    I solemnly confirm that all information provided is accurate and represents an eligible adult (18+).
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.consentPrivacy}
                    onChange={(e) => handleChange('consentPrivacy', e.target.checked)}
                    className="mt-0.5 rounded text-maroon-800 focus:ring-maroon-700 h-4 w-4 shrink-0"
                  />
                  <span className="text-gray-700">
                    I agree to the Marriage Bureau{' '}
                    <a href="/terms" target="_blank" className="text-maroon-800 underline font-semibold">
                      Terms & Conditions
                    </a>{' '}
                    and{' '}
                    <a href="/privacy-policy" target="_blank" className="text-maroon-800 underline font-semibold">
                      Privacy Policy
                    </a>.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer bg-cream-50 p-3 rounded-xl border border-gold-200">
                  <input
                    type="checkbox"
                    checked={formData.contactSharingConsent}
                    onChange={(e) => handleChange('contactSharingConsent', e.target.checked)}
                    className="mt-0.5 rounded text-maroon-800 focus:ring-maroon-700 h-4 w-4 shrink-0"
                  />
                  <span className="text-gray-700">
                    <strong>Contact Sharing Consent:</strong> Allow authorized registered members to view my contact number. (You can pause this at any time in Privacy Settings).
                  </span>
                </label>

                <div className="p-3.5 rounded-xl bg-green-50 border border-[#25D366] text-xs text-green-900">
                  <strong>WhatsApp Verification Process:</strong> Immediately after clicking <em>Submit Profile</em>, you will get your permanent <strong>Matrimony ID</strong> and a one-click option to send your generated ID via WhatsApp to our official bureau number <strong>+91 89777 18577</strong>.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Controls */}
        <div className="flex items-center justify-between pt-8 border-t border-gray-100 mt-8">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-xs hover:bg-cream-100 flex items-center gap-1.5 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-maroon-800 to-maroon-900 text-white font-bold text-xs hover:from-maroon-700 hover:to-maroon-800 flex items-center gap-1.5 shadow-md transition"
            >
              <span>Save & Continue</span>
              <ChevronRight className="w-4 h-4 text-gold-400" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitProfile}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-600 to-gold-700 text-maroon-950 font-black text-sm hover:from-gold-400 hover:to-gold-600 shadow-gold-glow flex items-center gap-2 transition disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-maroon-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
              <span>Submit Profile & Get Matrimony ID</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
