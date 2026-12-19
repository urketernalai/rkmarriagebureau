'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { useSiteConfig } from '@/components/SiteConfigContext';
import BrandLogo, { RoyalCrestMark } from '@/components/BrandLogo';
import PhoneOtpAuthForm from '@/components/PhoneOtpAuthForm';
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_HERO_POSTERS,
  DEFAULT_BOTTOM_TESTIMONIALS,
  DEFAULT_FAQS,
  SiteConfigData,
} from '@/lib/siteConfig';
import {
  ShieldAlert,
  Users,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Search,
  KeyRound,
  Lock,
  ArrowRight,
  TrendingUp,
  FileText,
  UserCheck,
  UserX,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  Flag,
  Palette,
  Phone,
  MapPin,
  Image as ImageIcon,
  Type,
  Edit3,
  X,
  Plus,
  Trash2,
  RotateCcw,
  Sliders,
  Globe,
  Sparkles,
  Database,
  Cloud,
  Flame,
  Upload,
  MessageSquareQuote,
  Tag,
  Crown,
  Calendar,
  LayoutGrid,
  HelpCircle,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, refreshUser } = useAuth();
  const { config: globalConfig, refreshConfig } = useSiteConfig();

  // Admin login state if not logged in as admin (never pre-fill credentials on login form!)
  const [adminAuthMode, setAdminAuthMode] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [adminLogin, setAdminLogin] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Dashboard Data
  const [stats, setStats] = useState<any | null>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileFilter, setProfileFilter] = useState('all');
  const [reports, setReports] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [paymentsData, setPaymentsData] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'PROFILES' | 'PLANS_OFFERS' | 'SITE_CUSTOMIZER' | 'CHANGE_PASSWORD' | 'OTP_SETUP' | 'FIREBASE' | 'PAYMENTS' | 'REPORTS' | 'AUDIT'
  >('OVERVIEW');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // --- MEMBERSHIP PLANS & OFFERS STATE ---
  const [plansList, setPlansList] = useState<any[]>([]);
  const [offersList, setOffersList] = useState<any[]>([]);
  const [planEdits, setPlanEdits] = useState<Record<string, { price: string; durationMonths: string; description: string }>>({});
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferDesc, setNewOfferDesc] = useState('');
  const [newOfferDiscount, setNewOfferDiscount] = useState('10');
  const [newOfferPlan, setNewOfferPlan] = useState('ALL');
  const [newOfferStart, setNewOfferStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [newOfferEnd, setNewOfferEnd] = useState(() => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [newOfferActive, setNewOfferActive] = useState(true);
  const [freeRegEnabled, setFreeRegEnabled] = useState(false);
  const [freeRegTitle, setFreeRegTitle] = useState('Limited-Time FREE Profile Registration');
  const [freeRegPlanId, setFreeRegPlanId] = useState<'basic' | 'premium'>('basic');
  const [freeRegStartDate, setFreeRegStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [freeRegEndDate, setFreeRegEndDate] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [freeRegStatusLabel, setFreeRegStatusLabel] = useState('INACTIVE');
  const [offersSaving, setOffersSaving] = useState(false);
  const [offersMsg, setOffersMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // --- FIREBASE CLOUD DATABASE STATE ---
  const [firebaseStatus, setFirebaseStatus] = useState<any | null>(null);
  const [firebaseTesting, setFirebaseTesting] = useState(false);
  const [firebaseSyncing, setFirebaseSyncing] = useState(false);
  const [firebaseMsg, setFirebaseMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // --- PHONE OTP LOGIN SETUP STATE ---
  const [otpSetupInfo, setOtpSetupInfo] = useState<any | null>(null);
  const [otpProviderChoice, setOtpProviderChoice] = useState<string>('MOCK');
  const [otpTestCode, setOtpTestCode] = useState('123456');
  const [fast2smsKeyInput, setFast2smsKeyInput] = useState('');
  const [msg91KeyInput, setMsg91KeyInput] = useState('');
  const [msg91TemplateInput, setMsg91TemplateInput] = useState('');
  const [twilioSidInput, setTwilioSidInput] = useState('');
  const [twilioTokenInput, setTwilioTokenInput] = useState('');
  const [twilioFromInput, setTwilioFromInput] = useState('');
  const [otpSetupSaving, setOtpSetupSaving] = useState(false);
  const [otpSetupMsg, setOtpSetupMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // --- SITE CUSTOMIZER STATE (Words, Images, Posters, Testimonials, Phones, Colors, Address, Pages/FAQs) ---
  const [siteForm, setSiteForm] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [customizerSubTab, setCustomizerSubTab] = useState<
    'WORDS' | 'IMAGES' | 'TESTIMONIALS' | 'PHONES' | 'ADDRESS' | 'COLORS' | 'PAGES'
  >('WORDS');
  const [customizerSaving, setCustomizerSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [customizerMsg, setCustomizerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // --- CHANGE PASSWORD STATE ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showChangePasswords, setShowChangePasswords] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // --- PROFILE EDIT & FULL DETAILS MODAL STATE ---
  const [viewingProfile, setViewingProfile] = useState<any | null>(null);
  const [editingProfile, setEditingProfile] = useState<any | null>(null);
  const [profileFormData, setProfileFormData] = useState<any>({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileModalMsg, setProfileModalMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newPhotoInput, setNewPhotoInput] = useState('');
  const [deleteConfirmProfile, setDeleteConfirmProfile] = useState<any | null>(null);
  const [deletingProfile, setDeletingProfile] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    if (globalConfig) {
      setSiteForm(globalConfig);
    }
  }, [globalConfig]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, profilesRes, reportsRes, paymentsRes, auditRes, offersRes, otpSetupRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch(`/api/admin/profiles?q=${encodeURIComponent(searchQuery)}&filter=${profileFilter}`),
        fetch('/api/admin/reports'),
        fetch('/api/admin/payments'),
        fetch('/api/admin/audit-logs'),
        fetch('/api/admin/membership-offers'),
        fetch('/api/admin/otp-setup'),
      ]);

      const [sData, pData, rData, payData, aData, oData, otpData] = await Promise.all([
        statsRes.json(),
        profilesRes.json(),
        reportsRes.json(),
        paymentsRes.json(),
        auditRes.json(),
        offersRes.json().catch(() => ({ success: false })),
        otpSetupRes.json().catch(() => ({ success: false })),
      ]);

      if (sData.success) setStats(sData.stats);
      if (pData.success) setProfiles(pData.profiles);
      if (rData.success) setReports(rData.reports);
      if (payData.success) setPaymentsData(payData);
      if (aData.success) setAuditLogs(aData.logs);
      if (otpData?.success) {
        setOtpSetupInfo(otpData);
        setOtpProviderChoice(otpData.provider || 'MOCK');
        if (otpData.defaultTestCode) setOtpTestCode(otpData.defaultTestCode);
        if (otpData.credentialsStatus?.msg91TemplateId) {
          setMsg91TemplateInput(otpData.credentialsStatus.msg91TemplateId);
        }
        if (otpData.credentialsStatus?.twilioPhoneNumber) {
          setTwilioFromInput(otpData.credentialsStatus.twilioPhoneNumber);
        }
      }
      if (oData?.success) {
        setPlansList(oData.plans || []);
        setOffersList(oData.offers || []);
        const map: Record<string, any> = {};
        for (const pl of oData.plans || []) {
          map[pl.id] = {
            price: String(pl.price),
            durationMonths: String(pl.durationMonths ?? (pl.id === 'extended' ? 12 : pl.id === 'premium' ? 6 : 3)),
            description: pl.description || '',
          };
        }
        setPlanEdits(map);
        if (oData.freeRegistration) {
          const fr = oData.freeRegistration;
          setFreeRegEnabled(Boolean(fr.enabled));
          setFreeRegTitle(fr.title || 'Limited-Time FREE Profile Registration');
          setFreeRegPlanId(fr.planId === 'premium' ? 'premium' : 'basic');
          setFreeRegStatusLabel(fr.statusLabel || 'INACTIVE');
          if (fr.startDate) setFreeRegStartDate(new Date(fr.startDate).toISOString().slice(0, 10));
          if (fr.endDate) setFreeRegEndDate(new Date(fr.endDate).toISOString().slice(0, 10));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminLogin, password: adminPin }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setAuthError(data.message || 'Invalid administrator credentials.');
      } else {
        await refreshUser();
        window.location.reload();
      }
    } catch (err) {
      setAuthError('Connection error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveOtpSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpSetupSaving(true);
    setOtpSetupMsg(null);
    try {
      const res = await fetch('/api/admin/otp-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          otpProvider: otpProviderChoice,
          otpDefaultTestCode: otpTestCode,
          fast2smsApiKey: fast2smsKeyInput,
          msg91AuthKey: msg91KeyInput,
          msg91TemplateId: msg91TemplateInput,
          twilioAccountSid: twilioSidInput,
          twilioAuthToken: twilioTokenInput,
          twilioPhoneNumber: twilioFromInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOtpSetupMsg({ type: 'success', text: data.message });
        setFast2smsKeyInput('');
        setMsg91KeyInput('');
        setTwilioSidInput('');
        setTwilioTokenInput('');
        loadAdminData();
      } else {
        setOtpSetupMsg({ type: 'error', text: data.message || 'Failed to save Phone OTP setup.' });
      }
    } catch {
      setOtpSetupMsg({ type: 'error', text: 'Network error saving Phone OTP setup.' });
    } finally {
      setOtpSetupSaving(false);
    }
  };

  const handleTestFirebaseOtpApi = async () => {
    setOtpSetupSaving(true);
    setOtpSetupMsg(null);
    try {
      const res = await fetch('/api/admin/otp-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test-firebase' }),
      });
      const data = await res.json();
      setOtpSetupMsg({
        type: data.success ? 'success' : 'error',
        text: data.message || 'Firebase Phone Auth probe finished.',
      });
    } catch {
      setOtpSetupMsg({ type: 'error', text: 'Network error probing Firebase Phone Auth API.' });
    } finally {
      setOtpSetupSaving(false);
    }
  };

  const handleSavePlanPrice = async (planId: string) => {
    const edit = planEdits[planId];
    if (!edit) return;
    setOffersSaving(true);
    setOffersMsg(null);
    try {
      const res = await fetch('/api/admin/membership-offers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'PLAN',
          planId,
          price: Number(edit.price),
          durationMonths: Number(edit.durationMonths || 3),
          contactUnlockPrice: 0,
          contactUnlockDays: 0,
          description: edit.description,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setOffersMsg({ type: 'success', text: `Updated ${planId.toUpperCase()} plan pricing live across the website!` });
        loadAdminData();
      } else {
        setOffersMsg({ type: 'error', text: data.message || 'Failed to update plan.' });
      }
    } catch {
      setOffersMsg({ type: 'error', text: 'Network error updating plan.' });
    } finally {
      setOffersSaving(false);
    }
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setOffersSaving(true);
    setOffersMsg(null);
    try {
      const res = await fetch('/api/admin/membership-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newOfferTitle,
          description: newOfferDesc,
          discountPercent: Number(newOfferDiscount),
          applicablePlan: newOfferPlan,
          startDate: `${newOfferStart}T00:00:00`,
          endDate: `${newOfferEnd}T23:59:59`,
          isActive: newOfferActive,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setOffersMsg({ type: 'success', text: `Offer "${data.offer.title}" (${data.offer.discountPercent}% OFF) saved!` });
        setNewOfferTitle('');
        setNewOfferDesc('');
        loadAdminData();
      } else {
        setOffersMsg({ type: 'error', text: data.message || 'Failed to create offer.' });
      }
    } catch {
      setOffersMsg({ type: 'error', text: 'Network error creating offer.' });
    } finally {
      setOffersSaving(false);
    }
  };

  const handleSaveFreeRegistration = async (e?: React.FormEvent, overrideEnabled?: boolean) => {
    if (e) e.preventDefault();
    const targetEnabled = overrideEnabled !== undefined ? overrideEnabled : freeRegEnabled;
    setOffersSaving(true);
    setOffersMsg(null);
    try {
      const res = await fetch('/api/admin/membership-offers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'FREE_REGISTRATION',
          freeRegEnabled: targetEnabled,
          freeRegTitle,
          freeRegPlanId,
          freeRegStartDate: freeRegStartDate ? `${freeRegStartDate}T00:00:00` : null,
          freeRegEndDate: freeRegEndDate ? `${freeRegEndDate}T23:59:59` : null,
        }),
      });
      const data = await res.json();
      if (data.success && data.freeRegistration) {
        setFreeRegEnabled(Boolean(data.freeRegistration.enabled));
        setFreeRegStatusLabel(data.freeRegistration.statusLabel);
        setOffersMsg({
          type: 'success',
          text: `Free Profile Registration is now ${data.freeRegistration.statusLabel}.`,
        });
        refreshConfig();
      } else {
        setOffersMsg({ type: 'error', text: data.message || 'Failed to save Free Registration settings.' });
      }
    } catch {
      setOffersMsg({ type: 'error', text: 'Network error updating Free Registration setting.' });
    } finally {
      setOffersSaving(false);
    }
  };

  const handleToggleOfferActive = async (offer: any) => {
    setOffersSaving(true);
    setOffersMsg(null);
    try {
      const res = await fetch('/api/admin/membership-offers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: offer.id, isActive: !offer.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        setOffersMsg({
          type: 'success',
          text: `Offer "${offer.title}" marked as ${data.offer.isActive ? 'ACTIVE' : 'INACTIVE'}.`,
        });
        loadAdminData();
      }
    } catch {
      setOffersMsg({ type: 'error', text: 'Network error updating offer status.' });
    } finally {
      setOffersSaving(false);
    }
  };

  const handleDeleteOffer = async (id: string) => {
    if (!confirm('Delete this offer permanently?')) return;
    try {
      const res = await fetch(`/api/admin/membership-offers?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setOffersMsg({ type: 'success', text: 'Offer removed.' });
        loadAdminData();
      }
    } catch {
      setOffersMsg({ type: 'error', text: 'Failed to delete offer.' });
    }
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      await refreshUser();
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileAction = async (profileId: string, action: string) => {
    try {
      const res = await fetch('/api/admin/profile-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, action }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMsg(`Profile status updated: ${action}`);
        setTimeout(() => setActionMsg(null), 3000);
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmDeleteProfile = async () => {
    if (!deleteConfirmProfile) return;
    setDeletingProfile(true);
    try {
      const res = await fetch('/api/admin/profile-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: deleteConfirmProfile.id, action: 'delete' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const deletedId = deleteConfirmProfile.id;
        setProfiles((prev) => prev.filter((item) => item.id !== deletedId));
        if (viewingProfile?.id === deletedId) setViewingProfile(null);
        if (editingProfile?.id === deletedId) setEditingProfile(null);
        setActionMsg(
          `Profile ${deleteConfirmProfile.matrimonyId} (${deleteConfirmProfile.fullName}) deleted completely from the website.`
        );
        setTimeout(() => setActionMsg(null), 4000);
        setDeleteConfirmProfile(null);
        loadAdminData();
      } else {
        setActionMsg(data.message || 'Failed to delete profile.');
      }
    } catch (err) {
      console.error(err);
      setActionMsg('Network error deleting profile.');
    } finally {
      setDeletingProfile(false);
    }
  };

  const handleResolveReport = async (reportId: string, status: string) => {
    try {
      const res = await fetch('/api/admin/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, status, adminNotes: `Resolved as ${status}` }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMsg(`Report marked as ${status}`);
        setTimeout(() => setActionMsg(null), 3000);
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- CHANGE PASSWORD HANDLER ---
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await fetch('/api/auth/admin-change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (data.success) {
        setPasswordMsg({ type: 'success', text: 'Admin password updated successfully! Please note your new credentials.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordMsg({ type: 'error', text: data.message || 'Failed to update password.' });
      }
    } catch (err) {
      setPasswordMsg({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  // --- FIREBASE CLOUD DATABASE HANDLERS ---
  const handleTestFirebase = async () => {
    setFirebaseTesting(true);
    setFirebaseMsg(null);
    try {
      const res = await fetch('/api/firebase/status');
      const data = await res.json();
      setFirebaseStatus(data);
      if (data.success) {
        setFirebaseMsg({ type: 'success', text: data.message });
      } else {
        setFirebaseMsg({ type: 'error', text: data.message });
      }
    } catch (err: any) {
      setFirebaseMsg({ type: 'error', text: 'Error connecting to Firebase status endpoint' });
    } finally {
      setFirebaseTesting(false);
    }
  };

  const handleSyncFirebase = async () => {
    setFirebaseSyncing(true);
    setFirebaseMsg(null);
    try {
      const res = await fetch('/api/firebase/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setFirebaseMsg({ type: 'success', text: data.message });
      } else {
        setFirebaseMsg({ type: 'error', text: data.message || 'Firebase synchronization failed.' });
      }
    } catch (err: any) {
      setFirebaseMsg({ type: 'error', text: 'Error executing Firebase sync.' });
    } finally {
      setFirebaseSyncing(false);
    }
  };

  // --- BANNER / POSTER UPLOAD HELPER ---
  const handleBannerFileUpload = async (
    slotKey: string,
    file: File | undefined,
    onSuccess: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingSlot(slotKey);
    setCustomizerMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload-banner', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        onSuccess(data.url);
        setCustomizerMsg({ type: 'success', text: 'Image uploaded! Click "Save & Apply Live" to publish.' });
      } else {
        setCustomizerMsg({ type: 'error', text: data.message || 'Image upload failed.' });
      }
    } catch {
      setCustomizerMsg({ type: 'error', text: 'Network error uploading banner image.' });
    } finally {
      setUploadingSlot(null);
    }
  };

  const updateHeroPoster = (index: number, field: 'imageUrl' | 'title' | 'subtitle' | 'badge', value: string) => {
    const current = [...(siteForm.heroPosters || DEFAULT_HERO_POSTERS)];
    while (current.length < 3) current.push({ ...DEFAULT_HERO_POSTERS[current.length] });
    current[index] = { ...current[index], [field]: value };
    setSiteForm({ ...siteForm, heroPosters: current });
  };

  const updateTestimonialSlide = (
    index: number,
    field: 'imageUrl' | 'quote' | 'authorName' | 'location' | 'badge',
    value: string
  ) => {
    const current = [...(siteForm.bottomTestimonials || DEFAULT_BOTTOM_TESTIMONIALS)];
    while (current.length < 4) current.push({ ...DEFAULT_BOTTOM_TESTIMONIALS[current.length] });
    current[index] = { ...current[index], [field]: value };
    setSiteForm({ ...siteForm, bottomTestimonials: current });
  };

  // --- SITE CUSTOMIZER HANDLER ---
  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustomizerSaving(true);
    setCustomizerMsg(null);

    try {
      const res = await fetch('/api/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteForm),
      });
      const data = await res.json();

      if (data.success) {
        await refreshConfig();
        setCustomizerMsg({
          type: 'success',
          text: 'Website customizations saved and live across the entire Marriage Bureau platform!',
        });
      } else {
        setCustomizerMsg({ type: 'error', text: data.message || 'Failed to update site configuration.' });
      }
    } catch (err) {
      setCustomizerMsg({ type: 'error', text: 'Network error while saving customizations.' });
    } finally {
      setCustomizerSaving(false);
    }
  };

  const handleResetSiteConfig = () => {
    if (confirm('Reset all website words, colors, and phone numbers back to the default Indian Matrimony theme?')) {
      setSiteForm(DEFAULT_SITE_CONFIG);
    }
  };

  // --- OPEN PROFILE EDIT MODAL ---
  const handleOpenEditProfile = (profile: any) => {
    setEditingProfile(profile);
    setProfileFormData({
      profileId: profile.id,
      fullName: profile.fullName || '',
      phoneNumber: profile.user?.phoneNumber || '',
      profession: profile.profession || '',
      jobTitle: profile.jobTitle || '',
      highestQualification: profile.highestQualification || '',
      employer: profile.employer || '',
      annualIncomeRange: profile.annualIncomeRange || '',
      bio: profile.bio || '',
      personality: profile.personality || '',
      motherTongue: profile.motherTongue || '',
      religion: profile.religion || '',
      caste: profile.caste || '',
      subCaste: profile.subCaste || '',
      maritalStatus: profile.maritalStatus || 'NEVER_MARRIED',
      residentialLocation: profile.residentialLocation || '',
      city: profile.city || '',
      district: profile.district || '',
      state: profile.state || '',
      country: profile.country || 'India',
      isVerified: Boolean(profile.isVerified),
      isApproved: Boolean(profile.isApproved),
      photos: (profile.photos || []).map((ph: any) => ({
        photoUrl: ph.photoUrl,
        isPrimary: ph.isPrimary,
        displayOrder: ph.displayOrder,
      })),
    });
    setProfileModalMsg(null);
  };

  const handleSaveProfileEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileModalMsg(null);

    try {
      const res = await fetch('/api/admin/edit-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileFormData),
      });
      const data = await res.json();

      if (data.success) {
        setProfileModalMsg({ type: 'success', text: 'Profile details, words, phone number, and location updated!' });
        setTimeout(() => {
          setEditingProfile(null);
          loadAdminData();
        }, 1200);
      } else {
        setProfileModalMsg({ type: 'error', text: data.message || 'Failed to update member profile.' });
      }
    } catch (err) {
      setProfileModalMsg({ type: 'error', text: 'Network error while updating profile.' });
    } finally {
      setProfileSaving(false);
    }
  };

  // Photo handlers in profile editor
  const handleAddPhoto = () => {
    if (!newPhotoInput.trim()) return;
    const updatedPhotos = [
      ...(profileFormData.photos || []),
      {
        photoUrl: newPhotoInput.trim(),
        isPrimary: (profileFormData.photos || []).length === 0,
        displayOrder: (profileFormData.photos || []).length + 1,
      },
    ];
    setProfileFormData({ ...profileFormData, photos: updatedPhotos });
    setNewPhotoInput('');
  };

  const handleRemovePhoto = (index: number) => {
    const updated = (profileFormData.photos || []).filter((_: any, i: number) => i !== index);
    if (updated.length > 0 && !updated.some((p: any) => p.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setProfileFormData({ ...profileFormData, photos: updated });
  };

  const handleSetPrimaryPhoto = (index: number) => {
    const updated = (profileFormData.photos || []).map((ph: any, i: number) => ({
      ...ph,
      isPrimary: i === index,
    }));
    setProfileFormData({ ...profileFormData, photos: updated });
  };

  // If not logged in as admin, show secure Admin authentication screen
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 space-y-6">
        <div className="bg-white rounded-3xl p-8 border-2 border-maroon-800 shadow-2xl space-y-6">
          <div className="text-center space-y-2.5">
            <div className="flex justify-center">
              <RoyalCrestMark size="lg" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
              Administrator Portal
            </h1>
            <p className="text-xs text-gray-500 font-display uppercase tracking-wider">
              {globalConfig?.siteTitle || 'RK Marriage Bureau'} Officials Only
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Dual Login Mode Selector: Password vs Mobile OTP (8977718577) */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-cream-100 border border-gold-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setAdminAuthMode('PASSWORD');
                setAuthError(null);
              }}
              className={`py-2 rounded-lg transition ${
                adminAuthMode === 'PASSWORD'
                  ? 'bg-maroon-800 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-white'
              }`}
            >
              🔑 Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminAuthMode('OTP');
                setAuthError(null);
              }}
              className={`py-2 rounded-lg transition ${
                adminAuthMode === 'OTP'
                  ? 'bg-maroon-800 text-white shadow-sm'
                  : 'text-gray-700 hover:bg-white'
              }`}
            >
              📱 Mobile OTP Login
            </button>
          </div>

          {adminAuthMode === 'PASSWORD' ? (
            <form onSubmit={handleAdminLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Admin Login
                </label>
                <input
                  type="text"
                  required
                  value={adminLogin}
                  onChange={(e) => setAdminLogin(e.target.value)}
                  placeholder="Enter Admin ID"
                  autoComplete="username"
                  className="w-full p-3 rounded-xl border border-gray-300 font-mono font-bold focus:ring-2 focus:ring-maroon-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    placeholder="Enter Admin Password"
                    autoComplete="current-password"
                    className="w-full p-3 pr-10 rounded-xl border border-gray-300 font-mono tracking-widest text-center text-base focus:ring-2 focus:ring-maroon-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl shadow transition"
              >
                {authLoading ? 'Authenticating Official...' : 'Sign In with Password'}
              </button>
            </form>
          ) : (
            <div className="space-y-2 text-xs">
              <p className="text-[11px] text-purple-900 bg-purple-50 border border-pink-200 p-2.5 rounded-xl font-medium">
                Enter your authorized Admin mobile number (+91) to sign in via Phone OTP.
              </p>
              <PhoneOtpAuthForm mode="admin" />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-maroon-950 via-maroon-900 to-black text-white p-6 sm:p-8 rounded-3xl border-2 border-gold-400 shadow-royal-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gold-500 text-maroon-950 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" /> OFFICIAL ADMIN CONTROL PANEL
            </span>
            <span className="text-xs text-cream-200">Logged in as {user?.phoneNumber}</span>
          </div>
          <BrandLogo variant="dark" size="sm" />
          <p className="text-xs text-cream-200">
            Real-time profile moderation, dynamic website &amp; slider customization, password management, and revenue auditing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAdminData}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-white/20 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleAdminLogout}
            className="px-4 py-2 bg-red-800/80 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-red-500/40 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3 bg-green-50 border border-green-300 text-green-900 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-gold-200 pb-2">
        {[
          { key: 'OVERVIEW', label: 'Financial & Member Stats' },
          { key: 'PROFILES', label: 'Profile Moderation & Matrimony ID Search' },
          { key: 'PLANS_OFFERS', label: '🎁 Plans & Offers (% Discount)' },
          { key: 'SITE_CUSTOMIZER', label: '🎨 Full Website Customizer' },
          { key: 'CHANGE_PASSWORD', label: '🔑 Change Admin Password' },
          { key: 'OTP_SETUP', label: '📱 Phone OTP Setup' },
          { key: 'FIREBASE', label: '🔥 Firebase Cloud Database' },
          { key: 'PAYMENTS', label: 'Payment Receipts & Entitlements' },
          { key: 'REPORTS', label: `Safety Reports (${reports.length})` },
          { key: 'AUDIT', label: 'Admin Audit Logs' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              activeTab === t.key
                ? 'bg-maroon-800 text-gold-200 shadow-md ring-2 ring-gold-400'
                : 'bg-white text-gray-700 hover:bg-cream-100 border border-gold-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {activeTab === 'OVERVIEW' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border-2 border-gold-300 shadow-md space-y-2">
              <span className="text-xs font-bold uppercase text-gray-500 font-mono">
                Total Platform Revenue
              </span>
              <div className="text-3xl font-black font-serif text-maroon-950">
                ₹{stats.financials.totalRevenue.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-gray-500">
                All successful transactions verified via Razorpay
              </p>
            </div>

            <div className="bg-gradient-to-br from-maroon-900 to-maroon-950 text-white rounded-3xl p-6 border border-gold-400 shadow-md space-y-2">
              <span className="text-xs font-bold uppercase text-gold-300 font-mono">
                Membership Revenue
              </span>
              <div className="text-3xl font-black font-serif text-gold-300">
                ₹{stats.financials.membershipRevenue.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-cream-200">
                {stats.financials.membershipPaymentsCount} Subscriptions (Basic ₹4,999, Premium ₹7,999, Extended ₹9,999)
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 border-2 border-gold-300 shadow-md space-y-2">
              <span className="text-xs font-bold uppercase text-green-700 font-mono">
                Active Registrations
              </span>
              <div className="text-3xl font-black font-serif text-green-800">
                {stats.activeMemberships}
              </div>
              <p className="text-[11px] text-gray-500">
                Registration-only plans active (₹0 extra contact fees)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm text-center">
              <div className="text-2xl font-black text-maroon-950 font-serif">
                {stats.totalMembers}
              </div>
              <div className="text-xs text-gray-500">Total Registered Members</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm text-center">
              <div className="text-2xl font-black text-maroon-950 font-serif">
                {stats.maleCount} / {stats.femaleCount}
              </div>
              <div className="text-xs text-gray-500">Grooms / Brides</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm text-center">
              <div className="text-2xl font-black text-green-700 font-serif">
                {stats.verifiedProfiles}
              </div>
              <div className="text-xs text-gray-500">Verified Profiles</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm text-center">
              <div className="text-2xl font-black text-gold-700 font-serif">
                {stats.activeMemberships}
              </div>
              <div className="text-xs text-gray-500">Active Paid Memberships</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROFILE MODERATION & MATRIMONY ID SEARCH */}
      {activeTab === 'PROFILES' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold font-serif text-maroon-950">
                Profile Management & Matrimony ID Search
              </h2>
              <p className="text-xs text-gray-500">
                Admin permission to modify all profile words, photos, registered mobile numbers, and address locations.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Search ID (e.g. MB100001) or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold focus:outline-none"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>

              <select
                value={profileFilter}
                onChange={(e) => setProfileFilter(e.target.value)}
                className="py-2 px-3 rounded-xl border border-gray-300 text-xs font-semibold bg-cream-50"
              >
                <option value="all">All Profiles</option>
                <option value="unverified">Unverified Only</option>
                <option value="suspended">Suspended Only</option>
              </select>

              <button
                onClick={loadAdminData}
                className="px-4 py-2 bg-maroon-800 text-white rounded-xl text-xs font-bold"
              >
                Filter
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-3 px-3">Matrimony ID</th>
                  <th className="py-3 px-3">Name</th>
                  <th className="py-3 px-3">Gender/Age</th>
                  <th className="py-3 px-3">Registered Mobile</th>
                  <th className="py-3 px-3">Registration Date</th>
                  <th className="py-3 px-3">Expiry Date</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Verified</th>
                  <th className="py-3 px-3 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {profiles.map((p) => {
                  const latestMembership = p.user?.memberships?.[0] || null;
                  const regDate = p.createdAt || p.user?.createdAt;
                  const isMembershipActive =
                    latestMembership &&
                    latestMembership.status === 'ACTIVE' &&
                    new Date(latestMembership.endDate) >= new Date();
                  return (
                  <tr key={p.id}>
                    <td className="py-3 px-3 font-mono font-bold text-maroon-900">
                      {p.matrimonyId}
                    </td>
                    <td className="py-3 px-3 font-bold text-gray-900">{p.fullName}</td>
                    <td className="py-3 px-3 text-gray-600">
                      {p.gender}, {p.age} yrs
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-purple-900">
                      <div>{p.user?.phoneNumber}</div>
                      {latestMembership ? (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-sans font-bold bg-purple-100 text-purple-800 border border-pink-200">
                          {latestMembership.paymentId === 'FREE_PROMO_REG'
                            ? `Free Reg (${latestMembership.plan?.name || 'Basic'})`
                            : latestMembership.plan?.name || 'Active Plan'}
                        </span>
                      ) : (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-sans font-semibold bg-gray-100 text-gray-500">
                          No Active Plan
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-700 whitespace-nowrap font-medium">
                      {regDate
                        ? new Date(regDate).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {latestMembership?.endDate ? (
                        <div>
                          <div className="font-bold text-gray-900">
                            {new Date(latestMembership.endDate).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </div>
                          <span
                            className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              isMembershipActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {isMembershipActive ? 'Active' : 'Expired'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 font-medium">No Plan</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-gray-600">
                      {p.city ? `${p.city}, ${p.state}` : 'Not set'}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.user?.accountStatus === 'ACTIVE'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {p.user?.accountStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {p.isVerified ? (
                        <span className="text-green-700 font-bold">✓ Verified</span>
                      ) : (
                        <span className="text-gray-400">Unverified</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap">
                      {/* VIEW FULL PROFILE DETAILS & PHONE NUMBER */}
                      <button
                        onClick={() => setViewingProfile(p)}
                        className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded border border-pink-300 font-bold text-[11px] inline-flex items-center gap-1 shadow-sm"
                      >
                        <FileText className="w-3 h-3 text-pink-600" />
                        <span>All Details</span>
                      </button>

                      {/* EDIT PROFILE BUTTON */}
                      <button
                        onClick={() => handleOpenEditProfile(p)}
                        className="px-2.5 py-1 bg-maroon-800 hover:bg-maroon-700 text-white rounded border border-maroon-900 font-bold text-[11px] inline-flex items-center gap-1 shadow-sm"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit Details</span>
                      </button>

                      {!p.isVerified ? (
                        <button
                          onClick={() => handleProfileAction(p.id, 'verify')}
                          className="px-2.5 py-1 bg-green-50 text-green-700 hover:bg-green-100 rounded border border-green-300 font-bold text-[11px]"
                        >
                          Verify
                        </button>
                      ) : (
                        <button
                          onClick={() => handleProfileAction(p.id, 'unverify')}
                          className="px-2.5 py-1 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded border border-gray-300 text-[11px]"
                        >
                          Unverify
                        </button>
                      )}

                      {p.user?.accountStatus === 'ACTIVE' ? (
                        <button
                          onClick={() => handleProfileAction(p.id, 'suspend')}
                          className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 rounded border border-red-300 font-bold text-[11px]"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleProfileAction(p.id, 'activate')}
                          className="px-2.5 py-1 bg-green-50 text-green-700 hover:bg-green-100 rounded border border-green-300 font-bold text-[11px]"
                        >
                          Reactivate
                        </button>
                      )}

                      <Link
                        href={`/profile/${p.matrimonyId}`}
                        target="_blank"
                        className="px-2.5 py-1 bg-cream-100 text-maroon-900 rounded border border-gold-300 font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setDeleteConfirmProfile(p)}
                        className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded border border-red-700 font-bold text-[11px] inline-flex items-center gap-1 shadow-sm transition"
                        title="Delete profile completely"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: PLANS & OFFERS (% DISCOUNT, TIME PERIOD, ACTIVE / INACTIVE) */}
      {activeTab === 'PLANS_OFFERS' && (
        <div className="space-y-8">
          {offersMsg && (
            <div
              className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
                offersMsg.type === 'success'
                  ? 'bg-green-50 border border-green-300 text-green-900'
                  : 'bg-red-50 border border-red-300 text-red-900'
              }`}
            >
              {offersMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{offersMsg.text}</span>
            </div>
          )}

          {/* FREE PROFILE REGISTRATION WITH TIME PERIOD */}
          <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 rounded-3xl p-6 sm:p-8 border-2 border-pink-300 shadow-lg space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-pink-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="w-5 h-5 text-pink-600" />
                  <h2 className="text-xl font-serif font-black text-maroon-950">
                    Free Profile Registration Option (Time Period)
                  </h2>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[11px] font-black uppercase ${
                      freeRegStatusLabel === 'ACTIVE_NOW'
                        ? 'bg-green-700 text-white'
                        : freeRegStatusLabel === 'SCHEDULED'
                        ? 'bg-orange-500 text-white'
                        : freeRegStatusLabel === 'EXPIRED'
                        ? 'bg-red-100 text-red-700 border border-red-300'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {freeRegStatusLabel.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-gray-700 mt-1">
                  When enabled within the configured date window, <strong>new profile registrations are ₹0 (FREE)</strong> with immediate search and consented contact access.
                </p>
              </div>

              <button
                type="button"
                disabled={offersSaving}
                onClick={() => handleSaveFreeRegistration(undefined, !freeRegEnabled)}
                className={`px-5 py-2.5 rounded-xl font-black text-xs shadow transition shrink-0 ${
                  freeRegEnabled
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 hover:brightness-110 text-white'
                }`}
              >
                {freeRegEnabled ? 'Turn OFF Free Registration' : 'Enable Free Registration Now'}
              </button>
            </div>

            <form onSubmit={(e) => handleSaveFreeRegistration(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-gray-800 mb-1">Promo Banner Title</label>
                <input
                  type="text"
                  required
                  value={freeRegTitle}
                  onChange={(e) => setFreeRegTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-pink-300 bg-white font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-1">Free Registration Plan Tier</label>
                <select
                  value={freeRegPlanId}
                  onChange={(e) => setFreeRegPlanId(e.target.value === 'premium' ? 'premium' : 'basic')}
                  className="w-full p-2.5 rounded-xl border border-pink-300 bg-white font-bold text-purple-900"
                >
                  <option value="basic">Basic Registration Plan (₹0 Promo • 3 Months from Reg. Date)</option>
                  <option value="premium">Premium Registration Plan (₹0 Promo • 6 Months from Reg. Date)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={freeRegStartDate}
                  onChange={(e) => setFreeRegStartDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-pink-300 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={freeRegEndDate}
                  onChange={(e) => setFreeRegEndDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-pink-300 bg-white font-mono"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 font-bold text-purple-950 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={freeRegEnabled}
                    onChange={(e) => setFreeRegEnabled(e.target.checked)}
                    className="w-4 h-4 accent-purple-700"
                  />
                  <span>Enable Free Registration Promo During Above Time Period (Registration ₹0)</span>
                </label>

                <button
                  type="submit"
                  disabled={offersSaving}
                  className="px-6 py-2.5 bg-purple-800 hover:bg-purple-900 text-white font-bold rounded-xl shadow transition"
                >
                  {offersSaving ? 'Saving...' : 'Save Free Registration Settings'}
                </button>
              </div>
            </form>
          </div>

          {/* Plan Base Price Editor */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300 shadow-lg space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-gold-600" />
                <h2 className="text-xl font-serif font-black text-maroon-950">
                  Membership Plan Amounts &amp; Validity
                </h2>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Live plans: Basic Registration (₹4,999 / 3 months validity from registration date), Premium Registration (₹7,999 / 6 months validity from registration date), Extended Registration (₹9,999 / 12 months validity from registration date).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {plansList.map((pl) => {
                const edit = planEdits[pl.id] || {
                  price: String(pl.price),
                  durationMonths: String(pl.durationMonths ?? 3),
                  description: pl.description || '',
                };
                return (
                  <div key={pl.id} className="p-5 rounded-2xl border border-gold-200 bg-cream-50 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-black text-base text-maroon-950">{pl.name}</span>
                      <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-maroon-900 text-gold-300 font-bold">
                        {pl.id}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Amount (₹ INR)</label>
                        <input
                          type="number"
                          value={edit.price}
                          onChange={(e) =>
                            setPlanEdits({ ...planEdits, [pl.id]: { ...edit, price: e.target.value } })
                          }
                          className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-purple-900 mb-1">Validity (Months)</label>
                        <input
                          type="number"
                          min={1}
                          max={60}
                          value={edit.durationMonths}
                          onChange={(e) =>
                            setPlanEdits({ ...planEdits, [pl.id]: { ...edit, durationMonths: e.target.value } })
                          }
                          className="w-full p-2.5 rounded-xl border border-pink-300 bg-white font-mono font-bold text-purple-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={edit.description}
                        onChange={(e) =>
                          setPlanEdits({ ...planEdits, [pl.id]: { ...edit, description: e.target.value } })
                        }
                        className="w-full p-2 rounded-xl border border-gray-300 bg-white"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={offersSaving}
                      onClick={() => handleSavePlanPrice(pl.id)}
                      className="w-full py-2.5 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl shadow transition"
                    >
                      Save {pl.id.toUpperCase()} Plan
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Offers Manager: Create % Offer with Time Period & Active/Inactive Toggle */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300 shadow-xl space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-maroon-800" />
                <h2 className="text-xl font-serif font-black text-maroon-950">
                  Percentage Discount Offers &amp; Time Period Manager
                </h2>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Create percentage discount offers for specific time periods and toggle them Active or Inactive anytime. Active offers automatically recalculate checkout &amp; homepage prices.
              </p>
            </div>

            <form onSubmit={handleCreateOffer} className="p-5 rounded-2xl bg-cream-50 border border-gold-200 space-y-4 text-xs">
              <h3 className="font-serif font-bold text-sm text-maroon-950">Create New Offer</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Offer Title *</label>
                  <input
                    type="text"
                    required
                    value={newOfferTitle}
                    onChange={(e) => setNewOfferTitle(e.target.value)}
                    placeholder="e.g. Festive Vivah Discount"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Discount Percentage (%) *</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={newOfferDiscount}
                    onChange={(e) => setNewOfferDiscount(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Applicable Plan</label>
                  <select
                    value={newOfferPlan}
                    onChange={(e) => setNewOfferPlan(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-semibold"
                  >
                    <option value="ALL">All Plans (Basic, Premium, Extended)</option>
                    <option value="basic">Basic Plan Only (₹4,999)</option>
                    <option value="premium">Premium Plan Only (₹7,999)</option>
                    <option value="extended">Extended Plan Only (₹9,999)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={newOfferStart}
                    onChange={(e) => setNewOfferStart(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={newOfferEnd}
                    onChange={(e) => setNewOfferEnd(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-maroon-900 w-full">
                    <input
                      type="checkbox"
                      checked={newOfferActive}
                      onChange={(e) => setNewOfferActive(e.target.checked)}
                      className="w-4 h-4 accent-maroon-800"
                    />
                    <span>Active Immediately</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Offer Description (Optional)</label>
                <input
                  type="text"
                  value={newOfferDesc}
                  onChange={(e) => setNewOfferDesc(e.target.value)}
                  placeholder="Short promotional note displayed on membership banner"
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={offersSaving}
                className="px-6 py-3 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl shadow flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>{offersSaving ? 'Saving...' : 'Create Offer'}</span>
              </button>
            </form>

            {/* Existing Offers Table */}
            <div className="space-y-3">
              <h3 className="font-serif font-bold text-sm text-maroon-950">
                All Configured Offers ({offersList.length})
              </h3>

              {offersList.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-gray-200">
                  No offers created yet. Use the form above to add a seasonal or promotional percentage offer.
                </div>
              ) : (
                <div className="space-y-3">
                  {offersList.map((offer) => {
                    const now = new Date();
                    const isWithinPeriod = new Date(offer.startDate) <= now && new Date(offer.endDate) >= now;
                    return (
                      <div
                        key={offer.id}
                        className="p-4 rounded-2xl border border-gold-200 bg-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-serif font-bold text-sm text-maroon-950">{offer.title}</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-maroon-950 font-black border border-gold-300">
                              {offer.discountPercent}% OFF
                            </span>
                            <span className="px-2 py-0.5 rounded bg-cream-100 text-gray-700 font-mono uppercase text-[10px]">
                              Plan: {offer.applicablePlan}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                offer.isActive && isWithinPeriod
                                  ? 'bg-green-100 text-green-800 border border-green-300'
                                  : offer.isActive
                                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                  : 'bg-gray-100 text-gray-600 border border-gray-300'
                              }`}
                            >
                              {offer.isActive ? (isWithinPeriod ? 'ACTIVE NOW' : 'SCHEDULED / EXPIRED') : 'INACTIVE'}
                            </span>
                          </div>
                          {offer.description && <p className="text-gray-600">{offer.description}</p>}
                          <p className="text-[11px] font-mono text-gray-500 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-gold-600" />
                            <span>
                              {new Date(offer.startDate).toLocaleDateString('en-IN')} →{' '}
                              {new Date(offer.endDate).toLocaleDateString('en-IN')}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={offersSaving}
                            onClick={() => handleToggleOfferActive(offer)}
                            className={`px-4 py-2 rounded-xl font-bold transition ${
                              offer.isActive
                                ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                                : 'bg-green-700 hover:bg-green-800 text-white shadow-sm'
                            }`}
                          >
                            {offer.isActive ? 'Set Inactive' : 'Set Active'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOffer(offer.id)}
                            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                            title="Delete Offer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SITE CUSTOMIZER (WORDS, IMAGES, PHONE NUMBERS, COLORS, ADDRESS LOCATION, PAGES & FAQS) */}
      {activeTab === 'SITE_CUSTOMIZER' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gold-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-gold-600" />
                <h2 className="text-xl font-serif font-black text-maroon-950">
                  Dynamic Website Customizer
                </h2>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Admin master permission to modify all <strong>Words</strong>, <strong>Images</strong>, <strong>Phone Numbers</strong>, <strong>Colors</strong>, and <strong>Address Location</strong> across the Marriage Bureau portal.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetSiteConfig}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1 border border-gray-300 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            </div>
          </div>

          {customizerMsg && (
            <div
              className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
                customizerMsg.type === 'success'
                  ? 'bg-green-50 border border-green-300 text-green-900'
                  : 'bg-red-50 border border-red-300 text-red-900'
              }`}
            >
              {customizerMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{customizerMsg.text}</span>
            </div>
          )}

          {/* Subtabs for customizer categories */}
          <div className="flex items-center gap-2 border-b border-gray-200 pb-2 overflow-x-auto text-xs">
            {[
              { id: 'WORDS', label: '1. Words & Headings', icon: Type },
              { id: 'IMAGES', label: '2. Hero 3-Poster Banner & Images', icon: ImageIcon },
              { id: 'TESTIMONIALS', label: '3. Bottom 4-Slide Testimonials', icon: MessageSquareQuote },
              { id: 'PHONES', label: '4. Phone Numbers & Contact', icon: Phone },
              { id: 'ADDRESS', label: '5. Address & Location', icon: MapPin },
              { id: 'COLORS', label: '6. Matrimony Colors & Palette', icon: Palette },
              { id: 'PAGES', label: '7. All Pages, FAQs & Sections', icon: LayoutGrid },
            ].map((st) => {
              const Icon = st.icon;
              return (
                <button
                  key={st.id}
                  onClick={() => setCustomizerSubTab(st.id as any)}
                  className={`px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 transition ${
                    customizerSubTab === st.id
                      ? 'bg-maroon-900 text-gold-300 shadow-sm'
                      : 'bg-cream-50 text-gray-700 hover:bg-cream-100 border border-gold-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSaveSiteConfig} className="space-y-6">
            {/* SUBTAB 1: WORDS & HEADINGS */}
            {customizerSubTab === 'WORDS' && (
              <div className="space-y-4">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl">
                  <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                    Website Branding & Hero Text
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Modify the visible website titles, taglines, and hero section headings seen by all Indian users.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Website Name / Brand Title
                    </label>
                    <input
                      type="text"
                      value={siteForm.siteTitle}
                      onChange={(e) => setSiteForm({ ...siteForm, siteTitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Brand Tagline
                    </label>
                    <input
                      type="text"
                      value={siteForm.siteTagline}
                      onChange={(e) => setSiteForm({ ...siteForm, siteTagline: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Homepage Hero Main Heading
                  </label>
                  <input
                    type="text"
                    value={siteForm.heroHeading}
                    onChange={(e) => setSiteForm({ ...siteForm, heroHeading: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Hero Supporting Subheading
                  </label>
                  <input
                    type="text"
                    value={siteForm.heroSubheading}
                    onChange={(e) => setSiteForm({ ...siteForm, heroSubheading: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Hero Description Paragraph
                  </label>
                  <textarea
                    rows={2}
                    value={siteForm.heroDescription}
                    onChange={(e) => setSiteForm({ ...siteForm, heroDescription: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Hero Primary CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={siteForm.heroCtaText}
                      onChange={(e) => setSiteForm({ ...siteForm, heroCtaText: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      About Us Section Heading
                    </label>
                    <input
                      type="text"
                      value={siteForm.aboutTitle}
                      onChange={(e) => setSiteForm({ ...siteForm, aboutTitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    About Us Mission Statement & Description
                  </label>
                  <textarea
                    rows={3}
                    value={siteForm.aboutContent}
                    onChange={(e) => setSiteForm({ ...siteForm, aboutContent: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Footer About Description
                  </label>
                  <textarea
                    rows={2}
                    value={siteForm.footerAboutText}
                    onChange={(e) => setSiteForm({ ...siteForm, footerAboutText: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>
              </div>
            )}

            {/* SUBTAB 2: HERO 3-POSTER BANNER & IMAGES */}
            {customizerSubTab === 'IMAGES' && (
              <div className="space-y-6">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                      First-Page Large 3-Poster Sliding Hero Banner
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      Configure the 3 sliding hero posters on the top of the homepage. Paste any URL or upload an image file directly.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer bg-white px-3.5 py-2 rounded-xl border border-gold-300 text-xs font-bold text-maroon-900 shrink-0 shadow-sm">
                    <input
                      type="checkbox"
                      checked={siteForm.showHeroPostersSlider !== false}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, showHeroPostersSlider: e.target.checked })
                      }
                      className="w-4 h-4 text-maroon-800 rounded"
                    />
                    <span>Enable 3-Poster Slider</span>
                  </label>
                </div>

                {/* 3 Poster Editors */}
                <div className="space-y-4">
                  {[0, 1, 2].map((idx) => {
                    const poster =
                      (siteForm.heroPosters && siteForm.heroPosters[idx]) ||
                      DEFAULT_HERO_POSTERS[idx];
                    return (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-2xl border-2 border-gold-200 bg-white space-y-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-black px-2.5 py-1 rounded-full bg-maroon-800 text-gold-300">
                            HERO POSTER #{idx + 1}
                          </span>
                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-gold-100 hover:bg-gold-200 text-maroon-950 rounded-xl text-[11px] font-bold border border-gold-300 transition">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingSlot === `hero-${idx}` ? 'Uploading...' : 'Upload Image'}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleBannerFileUpload(
                                  `hero-${idx}`,
                                  e.target.files?.[0],
                                  (url) => updateHeroPoster(idx, 'imageUrl', url)
                                )
                              }
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          <div className="md:col-span-4">
                            <div className="w-full h-32 rounded-xl overflow-hidden border border-gold-300 bg-cream-100">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={poster.imageUrl}
                                alt={`Hero Poster ${idx + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as any).src = DEFAULT_HERO_POSTERS[idx].imageUrl;
                                }}
                              />
                            </div>
                          </div>

                          <div className="md:col-span-8 space-y-2.5">
                            <div>
                              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                Poster #{idx + 1} Image URL
                              </label>
                              <input
                                type="text"
                                value={poster.imageUrl}
                                onChange={(e) => updateHeroPoster(idx, 'imageUrl', e.target.value)}
                                className="w-full p-2 rounded-xl border border-gray-300 text-xs font-mono"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                  Ribbon / Badge Text
                                </label>
                                <input
                                  type="text"
                                  value={poster.badge}
                                  onChange={(e) => updateHeroPoster(idx, 'badge', e.target.value)}
                                  className="w-full p-2 rounded-xl border border-gray-300 text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                  Poster Heading
                                </label>
                                <input
                                  type="text"
                                  value={poster.title}
                                  onChange={(e) => updateHeroPoster(idx, 'title', e.target.value)}
                                  className="w-full p-2 rounded-xl border border-gray-300 text-xs"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                Poster Subtitle / Tagline
                              </label>
                              <input
                                type="text"
                                value={poster.subtitle}
                                onChange={(e) => updateHeroPoster(idx, 'subtitle', e.target.value)}
                                className="w-full p-2 rounded-xl border border-gray-300 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Additional Logo & About Images */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Logo Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com/logo.png"
                      value={siteForm.logoImageUrl || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, logoImageUrl: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      About Section Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com/about.jpg"
                      value={siteForm.aboutImageUrl || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, aboutImageUrl: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 3: BOTTOM 4-SLIDE PHOTO + TESTIMONIAL BANNER */}
            {customizerSubTab === 'TESTIMONIALS' && (
              <div className="space-y-6">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                      Bottom 4-Slide Photo &amp; Testimonial Banner
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      Configure the 4 sliding banner photos and couple/family testimonial quotes shown near the bottom of the homepage.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer bg-white px-3.5 py-2 rounded-xl border border-gold-300 text-xs font-bold text-maroon-900 shrink-0 shadow-sm">
                    <input
                      type="checkbox"
                      checked={siteForm.showBottomTestimonialsSlider !== false}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          showBottomTestimonialsSlider: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-maroon-800 rounded"
                    />
                    <span>Show Bottom 4-Slide Banner</span>
                  </label>
                </div>

                <div className="space-y-4">
                  {[0, 1, 2, 3].map((idx) => {
                    const slide =
                      (siteForm.bottomTestimonials && siteForm.bottomTestimonials[idx]) ||
                      DEFAULT_BOTTOM_TESTIMONIALS[idx];
                    return (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-2xl border-2 border-gold-200 bg-white space-y-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-black px-2.5 py-1 rounded-full bg-gold-500 text-maroon-950">
                            TESTIMONIAL SLIDE #{idx + 1}
                          </span>
                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl text-[11px] font-bold transition">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingSlot === `testimonial-${idx}` ? 'Uploading...' : 'Upload Photo'}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleBannerFileUpload(
                                  `testimonial-${idx}`,
                                  e.target.files?.[0],
                                  (url) => updateTestimonialSlide(idx, 'imageUrl', url)
                                )
                              }
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          <div className="md:col-span-4">
                            <div className="w-full h-36 rounded-xl overflow-hidden border border-gold-300 bg-cream-100">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={slide.imageUrl}
                                alt={`Testimonial Slide ${idx + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as any).src = DEFAULT_BOTTOM_TESTIMONIALS[idx].imageUrl;
                                }}
                              />
                            </div>
                          </div>

                          <div className="md:col-span-8 space-y-2.5">
                            <div>
                              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                Slide #{idx + 1} Banner Photo URL
                              </label>
                              <input
                                type="text"
                                value={slide.imageUrl}
                                onChange={(e) =>
                                  updateTestimonialSlide(idx, 'imageUrl', e.target.value)
                                }
                                className="w-full p-2 rounded-xl border border-gray-300 text-xs font-mono"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                  Badge Label
                                </label>
                                <input
                                  type="text"
                                  value={slide.badge}
                                  onChange={(e) =>
                                    updateTestimonialSlide(idx, 'badge', e.target.value)
                                  }
                                  className="w-full p-2 rounded-xl border border-gray-300 text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                  Couple / Member Name
                                </label>
                                <input
                                  type="text"
                                  value={slide.authorName}
                                  onChange={(e) =>
                                    updateTestimonialSlide(idx, 'authorName', e.target.value)
                                  }
                                  className="w-full p-2 rounded-xl border border-gray-300 text-xs font-semibold"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                  City / Location &amp; Year
                                </label>
                                <input
                                  type="text"
                                  value={slide.location}
                                  onChange={(e) =>
                                    updateTestimonialSlide(idx, 'location', e.target.value)
                                  }
                                  className="w-full p-2 rounded-xl border border-gray-300 text-xs"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-gray-700 mb-1">
                                Testimonial Quote
                              </label>
                              <textarea
                                rows={2}
                                value={slide.quote}
                                onChange={(e) =>
                                  updateTestimonialSlide(idx, 'quote', e.target.value)
                                }
                                className="w-full p-2 rounded-xl border border-gray-300 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUBTAB 3: PHONE NUMBERS & CONTACT */}
            {customizerSubTab === 'PHONES' && (
              <div className="space-y-4">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl">
                  <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                    Official Bureau Phone Numbers & Helplines
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Displayed in the website header, footer, contact page, and official communication.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Toll-Free Helpline Phone Number
                    </label>
                    <input
                      type="text"
                      value={siteForm.helplinePhone}
                      onChange={(e) => setSiteForm({ ...siteForm, helplinePhone: e.target.value })}
                      placeholder="+91 1800 200 8899"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Support Mobile Phone Number
                    </label>
                    <input
                      type="text"
                      value={siteForm.supportPhone}
                      onChange={(e) => setSiteForm({ ...siteForm, supportPhone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Official WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={siteForm.whatsappNumber}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsappNumber: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Official Support Email Address
                    </label>
                    <input
                      type="email"
                      value={siteForm.supportEmail}
                      onChange={(e) => setSiteForm({ ...siteForm, supportEmail: e.target.value })}
                      placeholder="support@marriagebureau.org.in"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Bureau Office Timings / Hours
                  </label>
                  <input
                    type="text"
                    value={siteForm.officeHours}
                    onChange={(e) => setSiteForm({ ...siteForm, officeHours: e.target.value })}
                    placeholder="Mon - Sat, 9:00 AM - 7:00 PM IST"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>
              </div>
            )}

            {/* SUBTAB 4: ADDRESS & LOCATION */}
            {customizerSubTab === 'ADDRESS' && (
              <div className="space-y-4">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl">
                  <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                    Headquarters Address & Physical Location
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    The official physical address displayed in the footer, about page, and legal notices.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Complete Street / Building Address
                  </label>
                  <input
                    type="text"
                    value={siteForm.officeAddress}
                    onChange={(e) => setSiteForm({ ...siteForm, officeAddress: e.target.value })}
                    placeholder="Heritage Towers, Level 8, Nariman Point"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={siteForm.city}
                      onChange={(e) => setSiteForm({ ...siteForm, city: e.target.value })}
                      placeholder="Mumbai"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={siteForm.state}
                      onChange={(e) => setSiteForm({ ...siteForm, state: e.target.value })}
                      placeholder="Maharashtra"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Pincode
                    </label>
                    <input
                      type="text"
                      value={siteForm.pincode}
                      onChange={(e) => setSiteForm({ ...siteForm, pincode: e.target.value })}
                      placeholder="400021"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      value={siteForm.country}
                      onChange={(e) => setSiteForm({ ...siteForm, country: e.target.value })}
                      placeholder="India"
                      className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Google Maps Embed or Link URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={siteForm.mapLocationUrl || ''}
                    onChange={(e) => setSiteForm({ ...siteForm, mapLocationUrl: e.target.value })}
                    placeholder="https://maps.google.com/..."
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-mono font-medium"
                  />
                </div>
              </div>
            )}

            {/* SUBTAB 5: MATRIMONY COLORS & PALETTE */}
            {customizerSubTab === 'COLORS' && (
              <div className="space-y-4">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl">
                  <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                    Live Indian Matrimony Color Palette
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Modifying these colors dynamically updates the CSS variables across the entire website interface immediately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Primary Purple */}
                  <div className="p-4 rounded-2xl border border-gold-200 bg-white space-y-2">
                    <label className="block text-xs font-bold text-gray-800">
                      Primary Brand Purple
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={siteForm.primaryMaroon}
                        onChange={(e) => setSiteForm({ ...siteForm, primaryMaroon: e.target.value })}
                        className="w-12 h-10 rounded-lg cursor-pointer border border-gray-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={siteForm.primaryMaroon}
                        onChange={(e) => setSiteForm({ ...siteForm, primaryMaroon: e.target.value })}
                        className="w-28 p-2 rounded-lg border border-gray-300 font-mono text-xs uppercase"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block">Default: #6B21A8 (Royal Purple)</span>
                  </div>

                  {/* Rose Pink Accent */}
                  <div className="p-4 rounded-2xl border border-gold-200 bg-white space-y-2">
                    <label className="block text-xs font-bold text-gray-800">
                      Vibrant Rose Pink
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={siteForm.royalGold}
                        onChange={(e) => setSiteForm({ ...siteForm, royalGold: e.target.value })}
                        className="w-12 h-10 rounded-lg cursor-pointer border border-gray-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={siteForm.royalGold}
                        onChange={(e) => setSiteForm({ ...siteForm, royalGold: e.target.value })}
                        className="w-28 p-2 rounded-lg border border-gray-300 font-mono text-xs uppercase"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block">Default: #EC4899 (Rose Pink)</span>
                  </div>

                  {/* Lavender-Blush Canvas */}
                  <div className="p-4 rounded-2xl border border-gold-200 bg-white space-y-2">
                    <label className="block text-xs font-bold text-gray-800">
                      Soft Lavender-Rose Background
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={siteForm.creamBg}
                        onChange={(e) => setSiteForm({ ...siteForm, creamBg: e.target.value })}
                        className="w-12 h-10 rounded-lg cursor-pointer border border-gray-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={siteForm.creamBg}
                        onChange={(e) => setSiteForm({ ...siteForm, creamBg: e.target.value })}
                        className="w-28 p-2 rounded-lg border border-gray-300 font-mono text-xs uppercase"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block">Default: #FDF7FA (Blush Ivory)</span>
                  </div>

                  {/* Deep Imperial Violet */}
                  <div className="p-4 rounded-2xl border border-gold-200 bg-white space-y-2">
                    <label className="block text-xs font-bold text-gray-800">
                      Deep Imperial Violet
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={siteForm.darkMaroon}
                        onChange={(e) => setSiteForm({ ...siteForm, darkMaroon: e.target.value })}
                        className="w-12 h-10 rounded-lg cursor-pointer border border-gray-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={siteForm.darkMaroon}
                        onChange={(e) => setSiteForm({ ...siteForm, darkMaroon: e.target.value })}
                        className="w-28 p-2 rounded-lg border border-gray-300 font-mono text-xs uppercase"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block">Default: #4C1D95 (Deep Violet)</span>
                  </div>

                  {/* Sunset Orange Accent */}
                  <div className="p-4 rounded-2xl border border-gold-200 bg-white space-y-2">
                    <label className="block text-xs font-bold text-gray-800">
                      Warm Sunset Orange
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={siteForm.accentGold}
                        onChange={(e) => setSiteForm({ ...siteForm, accentGold: e.target.value })}
                        className="w-12 h-10 rounded-lg cursor-pointer border border-gray-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={siteForm.accentGold}
                        onChange={(e) => setSiteForm({ ...siteForm, accentGold: e.target.value })}
                        className="w-28 p-2 rounded-lg border border-gray-300 font-mono text-xs uppercase"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 block">Default: #F97316 (Sunset Orange)</span>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 7: ALL PAGE HEADINGS, FAQS & HOMEPAGE SECTION TOGGLES */}
            {customizerSubTab === 'PAGES' && (
              <div className="space-y-6">
                <div className="p-4 bg-cream-50 border border-gold-200 rounded-2xl">
                  <h3 className="font-serif font-bold text-sm text-maroon-950 mb-1">
                    Complete Website Page Headings, Section Visibility &amp; FAQs
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Customize headings across Membership, How It Works, and Contact pages, toggle homepage sections ON/OFF, and edit Frequently Asked Questions.
                  </p>
                </div>

                {/* Homepage Section Toggles */}
                <div className="p-5 rounded-2xl border border-gold-200 bg-white space-y-3">
                  <h4 className="font-bold text-xs text-maroon-950 uppercase tracking-wider">
                    Homepage Section Visibility Controls
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {[
                      { key: 'showQuickSearch', label: 'Quick Matrimonial Match Finder' },
                      { key: 'showFeaturedProfiles', label: 'Featured Member Profiles Band' },
                      { key: 'showHowItWorks', label: '4-Step Process Cards' },
                      { key: 'showMembershipSection', label: 'Membership Plans Section' },
                      { key: 'showFaqsSection', label: 'Frequently Asked Questions (FAQs)' },
                    ].map((toggle) => (
                      <label
                        key={toggle.key}
                        className="flex items-center gap-2.5 p-3 rounded-xl border border-gold-200 bg-cream-50 cursor-pointer font-semibold text-gray-800"
                      >
                        <input
                          type="checkbox"
                          checked={(siteForm as any)[toggle.key] !== false}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, [toggle.key]: e.target.checked })
                          }
                          className="w-4 h-4 accent-maroon-800"
                        />
                        <span>{toggle.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Secondary Page Headings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Membership Section / Page Heading</label>
                    <input
                      type="text"
                      value={siteForm.membershipTitle || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, membershipTitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Membership Section Subtitle</label>
                    <input
                      type="text"
                      value={siteForm.membershipSubtitle || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, membershipSubtitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">How It Works Page Heading</label>
                    <input
                      type="text"
                      value={siteForm.howItWorksTitle || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, howItWorksTitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">How It Works Subtitle</label>
                    <input
                      type="text"
                      value={siteForm.howItWorksSubtitle || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, howItWorksSubtitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Contact Page Heading</label>
                    <input
                      type="text"
                      value={siteForm.contactTitle || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, contactTitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Contact Page Subtitle</label>
                    <input
                      type="text"
                      value={siteForm.contactSubtitle || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, contactSubtitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                </div>

                {/* FAQs Editor */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs text-maroon-950 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-gold-600" />
                      <span>Frequently Asked Questions Editor</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm({
                          ...siteForm,
                          faqs: [
                            ...(siteForm.faqs || DEFAULT_FAQS),
                            { q: 'New Question?', a: 'Detailed helpful answer.' },
                          ],
                        })
                      }
                      className="px-3 py-1.5 bg-maroon-800 text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add FAQ</span>
                    </button>
                  </div>

                  {(siteForm.faqs || DEFAULT_FAQS).map((faq, idx) => (
                    <div key={idx} className="p-4 rounded-2xl border border-gold-200 bg-cream-50 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-maroon-800">FAQ #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSiteForm({
                              ...siteForm,
                              faqs: (siteForm.faqs || DEFAULT_FAQS).filter((_, i) => i !== idx),
                            })
                          }
                          className="text-red-600 hover:text-red-800 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={faq.q}
                        onChange={(e) => {
                          const updated = [...(siteForm.faqs || DEFAULT_FAQS)];
                          updated[idx] = { ...updated[idx], q: e.target.value };
                          setSiteForm({ ...siteForm, faqs: updated });
                        }}
                        placeholder="Question"
                        className="w-full p-2 rounded-xl border border-gray-300 bg-white font-bold"
                      />
                      <textarea
                        rows={2}
                        value={faq.a}
                        onChange={(e) => {
                          const updated = [...(siteForm.faqs || DEFAULT_FAQS)];
                          updated[idx] = { ...updated[idx], a: e.target.value };
                          setSiteForm({ ...siteForm, faqs: updated });
                        }}
                        placeholder="Answer"
                        className="w-full p-2 rounded-xl border border-gray-300 bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SAVE BUTTON */}
            <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                All changes take effect immediately across public & member dashboards.
              </span>

              <button
                type="submit"
                disabled={customizerSaving}
                className="px-6 py-3 bg-gradient-to-r from-maroon-900 to-maroon-800 hover:from-maroon-800 hover:to-maroon-700 text-gold-200 font-bold rounded-xl shadow-lg border border-gold-400 flex items-center gap-2 text-xs transition"
              >
                <Sparkles className="w-4 h-4 text-gold-300" />
                <span>{customizerSaving ? 'Saving Customizations...' : 'Save & Apply Live to Entire Website'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: CHANGE ADMIN PASSWORD */}
      {activeTab === 'CHANGE_PASSWORD' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 border-2 border-gold-300 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-maroon-100 text-maroon-900 flex items-center justify-center mx-auto border border-gold-300">
              <KeyRound className="w-7 h-7 text-gold-700" />
            </div>
            <h2 className="text-2xl font-serif font-black text-maroon-950">
              Change Administrator Password
            </h2>
            <p className="text-xs text-gray-500">
              Ensure administrative security by updating your master login password.
            </p>
          </div>

          {passwordMsg && (
            <div
              className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
                passwordMsg.type === 'success'
                  ? 'bg-green-50 border border-green-300 text-green-900'
                  : 'bg-red-50 border border-red-300 text-red-900'
              }`}
            >
              {passwordMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-purple-50 border border-pink-200">
              <div className="text-[11px] text-purple-950">
                <strong>Admin Credentials Info (Logged-in View Only):</strong>{' '}
                <span>
                  Default Password: <span className="font-mono font-bold">{showChangePasswords ? 'undrasapu' : '•••••••••'}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowChangePasswords(!showChangePasswords)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-pink-300 text-purple-900 font-bold text-[11px] hover:bg-pink-50"
              >
                {showChangePasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showChangePasswords ? 'Hide Passwords' : 'Show Passwords'}</span>
              </button>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Current Password or Master PIN
              </label>
              <input
                type={showChangePasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full p-3 rounded-xl border border-gray-300 font-mono tracking-wider focus:ring-2 focus:ring-maroon-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                New Secure Password
              </label>
              <input
                type={showChangePasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full p-3 rounded-xl border border-gray-300 font-mono tracking-wider focus:ring-2 focus:ring-maroon-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type={showChangePasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full p-3 rounded-xl border border-gray-300 font-mono tracking-wider focus:ring-2 focus:ring-maroon-800 focus:outline-none"
              />
            </div>

            <div className="p-3 bg-cream-50 rounded-xl border border-gold-200 text-[11px] text-maroon-900 leading-relaxed">
              <strong>Audit Notice:</strong> Password changes are cryptographically hashed using bcrypt and recorded in the Administrative Audit Trail with timestamp and IP address.
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full py-3.5 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl shadow-md transition text-xs"
            >
              {passwordLoading ? 'Updating Password...' : 'Update Admin Password'}
            </button>
          </form>
        </div>
      )}

      {/* TAB: PHONE OTP LOGIN SETUP */}
      {activeTab === 'OTP_SETUP' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-pink-300 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-pink-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Phone className="w-6 h-6 text-purple-700" />
                <h2 className="text-xl font-serif font-black text-maroon-950">
                  Phone OTP Login Setup
                </h2>
                <span className="px-3 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-pink-300 text-[11px] font-mono font-bold uppercase">
                  Active: {otpSetupInfo?.provider || otpProviderChoice}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Configure how Mobile OTP codes are sent and verified across Member Login (/login), Registration Modal, and Admin OTP Login.
              </p>
            </div>

            <button
              type="button"
              onClick={handleTestFirebaseOtpApi}
              disabled={otpSetupSaving}
              className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-900 border border-pink-300 rounded-xl text-xs font-bold transition shrink-0"
            >
              Test Firebase Phone Auth API
            </button>
          </div>

          {otpSetupMsg && (
            <div
              className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
                otpSetupMsg.type === 'success'
                  ? 'bg-green-50 border border-green-300 text-green-900'
                  : 'bg-red-50 border border-red-300 text-red-900'
              }`}
            >
              {otpSetupMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
              )}
              <span>{otpSetupMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveOtpSetup} className="space-y-6 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  id: 'FIREBASE',
                  title: 'Firebase Phone Auth (Live SMS)',
                  desc: `Uses your connected Firebase project (${otpSetupInfo?.firebase?.projectId || 'rk-marriage-bureau'}) with invisible reCAPTCHA + server token lookup.`,
                },
                {
                  id: 'FAST2SMS',
                  title: 'Fast2SMS (Indian OTP Route)',
                  desc: 'Sends OTP SMS via Fast2SMS India API using your Fast2SMS API Key.',
                },
                {
                  id: 'MSG91',
                  title: 'MSG91 (Indian DLT OTP)',
                  desc: 'Sends OTP SMS via MSG91 v5 API with your Auth Key and DLT Template ID.',
                },
                {
                  id: 'TWILIO',
                  title: 'Twilio SMS Gateway',
                  desc: 'International + Indian SMS delivery via Twilio Account SID, Token & Sender Number.',
                },
                {
                  id: 'MOCK',
                  title: 'Test / Sandbox OTP Mode',
                  desc: 'Generates OTP locally on server & displays test code cleanly for evaluation.',
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-start gap-3 ${
                    otpProviderChoice === opt.id
                      ? 'border-purple-700 bg-purple-50 shadow-sm'
                      : 'border-gray-200 bg-cream-50 hover:border-pink-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="otpProviderChoice"
                    checked={otpProviderChoice === opt.id}
                    onChange={() => setOtpProviderChoice(opt.id)}
                    className="mt-0.5 accent-purple-700"
                  />
                  <div>
                    <div className="font-bold text-maroon-950">{opt.title}</div>
                    <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {otpProviderChoice === 'FIREBASE' && (
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-300 space-y-2 text-xs text-amber-950">
                <div className="font-bold text-sm">
                  Firebase Project Connected: <span className="font-mono">{otpSetupInfo?.firebase?.projectId || 'rk-marriage-bureau'}</span>
                </div>
                <ol className="list-decimal pl-5 space-y-1 text-[11px]">
                  <li>
                    Open <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="underline font-bold">Firebase Console</a> → select <strong>rk-marriage-bureau</strong> → <strong>Authentication → Sign-in method</strong>.
                  </li>
                  <li>
                    Enable <strong>Phone</strong> sign-in provider and save.
                  </li>
                  <li>
                    In <strong>Authentication → Settings → Authorized domains</strong>, ensure <code>localhost</code> and your live domain (e.g. your Hostinger domain) are listed.
                  </li>
                </ol>
              </div>
            )}

            {otpProviderChoice === 'FAST2SMS' && (
              <div className="p-5 rounded-2xl bg-cream-50 border border-gold-200 space-y-3">
                <div className="font-bold text-maroon-950">
                  Fast2SMS Credentials {otpSetupInfo?.credentialsStatus?.hasFast2smsKey ? `(${otpSetupInfo.credentialsStatus.fast2smsMasked})` : '(Not set yet)'}
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Fast2SMS API Authorization Key</label>
                  <input
                    type="password"
                    value={fast2smsKeyInput}
                    onChange={(e) => setFast2smsKeyInput(e.target.value)}
                    placeholder={otpSetupInfo?.credentialsStatus?.hasFast2smsKey ? 'Leave blank to keep existing key' : 'Enter Fast2SMS API key'}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>
              </div>
            )}

            {otpProviderChoice === 'MSG91' && (
              <div className="p-5 rounded-2xl bg-cream-50 border border-gold-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    MSG91 Auth Key {otpSetupInfo?.credentialsStatus?.hasMsg91Key ? `(${otpSetupInfo.credentialsStatus.msg91KeyMasked})` : ''}
                  </label>
                  <input
                    type="password"
                    value={msg91KeyInput}
                    onChange={(e) => setMsg91KeyInput(e.target.value)}
                    placeholder={otpSetupInfo?.credentialsStatus?.hasMsg91Key ? 'Leave blank to keep existing key' : 'Enter MSG91 authkey'}
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">MSG91 DLT Template ID</label>
                  <input
                    type="text"
                    value={msg91TemplateInput}
                    onChange={(e) => setMsg91TemplateInput(e.target.value)}
                    placeholder="Enter MSG91 OTP template ID"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>
              </div>
            )}

            {otpProviderChoice === 'TWILIO' && (
              <div className="p-5 rounded-2xl bg-cream-50 border border-gold-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Twilio Account SID {otpSetupInfo?.credentialsStatus?.twilioSidMasked ? `(${otpSetupInfo.credentialsStatus.twilioSidMasked})` : ''}
                  </label>
                  <input
                    type="password"
                    value={twilioSidInput}
                    onChange={(e) => setTwilioSidInput(e.target.value)}
                    placeholder="ACxxxxxxxxxxxxxxxx"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Twilio Auth Token</label>
                  <input
                    type="password"
                    value={twilioTokenInput}
                    onChange={(e) => setTwilioTokenInput(e.target.value)}
                    placeholder="Leave blank to keep existing token"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Twilio Phone Number</label>
                  <input
                    type="text"
                    value={twilioFromInput}
                    onChange={(e) => setTwilioFromInput(e.target.value)}
                    placeholder="+1xxxxxxxxxx"
                    className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono"
                  />
                </div>
              </div>
            )}

            {otpProviderChoice === 'MOCK' && (
              <div className="p-5 rounded-2xl bg-cream-50 border border-gold-200 space-y-2 max-w-sm">
                <label className="block font-bold text-gray-700">Default Sandbox Test OTP Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpTestCode}
                  onChange={(e) => setOtpTestCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-white font-mono font-bold tracking-widest"
                />
                <p className="text-[11px] text-gray-500">
                  Used for quick local verification without consuming external SMS credits.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <span className="text-[11px] text-gray-500">
                Direct Login URL: <a href="/login" target="_blank" className="text-purple-800 font-bold underline">/login</a>
              </span>
              <button
                type="submit"
                disabled={otpSetupSaving}
                className="px-6 py-3 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 hover:brightness-110 text-white font-black rounded-xl shadow transition disabled:opacity-50"
              >
                {otpSetupSaving ? 'Saving Setup...' : 'Save Phone OTP Setup'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB: FIREBASE CLOUD DATABASE */}
      {activeTab === 'FIREBASE' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gold-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="w-6 h-6 text-amber-500 fill-amber-500/30" />
                <h2 className="text-xl font-serif font-black text-maroon-950">
                  Firebase Cloud Database & Sync
                </h2>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Real-time connection between RK Marriage Bureau and Google Cloud Firestore.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTestFirebase}
                disabled={firebaseTesting}
                className="px-4 py-2 bg-cream-100 hover:bg-cream-200 text-maroon-950 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-gold-300 shadow-sm transition"
              >
                <Database className="w-3.5 h-3.5 text-gold-600" />
                <span>{firebaseTesting ? 'Pinging Firebase...' : 'Test Connection'}</span>
              </button>
              <button
                type="button"
                onClick={handleSyncFirebase}
                disabled={firebaseSyncing}
                className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md transition"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{firebaseSyncing ? 'Syncing to Cloud...' : 'Sync All Data to Firebase'}</span>
              </button>
            </div>
          </div>

          {firebaseMsg && (
            <div
              className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
                firebaseMsg.type === 'success'
                  ? 'bg-green-50 border border-green-300 text-green-900'
                  : 'bg-amber-50 border border-amber-300 text-amber-900'
              }`}
            >
              {firebaseMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span>{firebaseMsg.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status Card */}
            <div className="p-6 rounded-2xl bg-cream-50 border border-gold-200 space-y-4">
              <div className="flex items-center gap-2 font-serif font-bold text-maroon-950">
                <Database className="w-4 h-4 text-gold-600" />
                <span>Cloud Connection Status</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200">
                  <span className="text-gray-600 font-medium">Firestore Engine:</span>
                  <span className="font-mono font-bold text-gray-900">Google Cloud Firestore REST</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200">
                  <span className="text-gray-600 font-medium">Firebase Project ID:</span>
                  <span className="font-mono font-bold text-maroon-900">
                    {firebaseStatus?.config?.projectId || (process.env.FIREBASE_PROJECT_ID ? 'Configured in .env' : 'Pending in .env')}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200">
                  <span className="text-gray-600 font-medium">Web API Key:</span>
                  <span className="font-mono font-bold text-gray-900">
                    {firebaseStatus?.config?.hasApiKey ? '✓ Configured' : 'Optional / Unset'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200">
                  <span className="text-gray-600 font-medium">Connection State:</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                    firebaseStatus?.success
                      ? 'bg-green-100 text-green-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {firebaseStatus?.success ? '● Connected' : 'Ready for Setup'}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 leading-relaxed">
                When you click <strong>Sync All Data to Firebase</strong>, all member profiles, photos, membership plans, and site words are exported to Firestore collections: <code className="text-maroon-900 font-bold">profiles</code>, <code className="text-maroon-900 font-bold">membership_plans</code>, and <code className="text-maroon-900 font-bold">site_config</code>.
              </p>
            </div>

            {/* Quick Setup Instructions Card */}
            <div className="p-6 rounded-2xl bg-white border-2 border-gold-300 shadow-sm space-y-4">
              <div className="flex items-center gap-2 font-serif font-bold text-maroon-950">
                <Flame className="w-4 h-4 text-amber-600" />
                <span>How to Connect Your Firebase Project</span>
              </div>

              <div className="space-y-3 text-xs text-gray-700 leading-relaxed">
                <div className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-gold-200 text-maroon-950 flex items-center justify-center font-bold text-[10px] shrink-0">1</span>
                  <p>Open <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="text-maroon-800 font-bold underline">Firebase Console</a> and click <strong>Add project</strong> (e.g. <em>rk-marriage-bureau</em>).</p>
                </div>

                <div className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-gold-200 text-maroon-950 flex items-center justify-center font-bold text-[10px] shrink-0">2</span>
                  <p>In the left sidebar, click <strong>Build → Firestore Database</strong> and click <strong>Create database</strong> (choose Start in test mode or production).</p>
                </div>

                <div className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-gold-200 text-maroon-950 flex items-center justify-center font-bold text-[10px] shrink-0">3</span>
                  <p>Click <strong>Project settings (Gear icon) → General</strong> and find your <strong>Project ID</strong> and <strong>Web API Key</strong>.</p>
                </div>

                <div className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-gold-200 text-maroon-950 flex items-center justify-center font-bold text-[10px] shrink-0">4</span>
                  <div className="space-y-1">
                    <p>Add them to your project&apos;s <code className="bg-cream-100 px-1 py-0.5 rounded font-mono text-[11px]">.env</code> file:</p>
                    <pre className="p-2 bg-gray-900 text-gold-300 rounded-lg text-[10px] font-mono overflow-x-auto">
{`FIREBASE_PROJECT_ID="your-project-id"
FIREBASE_API_KEY="AIzaSy..."`}
                    </pre>
                  </div>
                </div>

                <div className="flex gap-2">
                  <span className="w-5 h-5 rounded-full bg-gold-200 text-maroon-950 flex items-center justify-center font-bold text-[10px] shrink-0">5</span>
                  <p>Click <strong>Test Connection</strong> above to verify live connection, then <strong>Sync All Data</strong> to push your data to the cloud!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PAYMENTS & ENTITLEMENTS */}
      {activeTab === 'PAYMENTS' && paymentsData && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-md space-y-6">
          <h2 className="text-lg font-bold font-serif text-maroon-950">
            Payment Audit & Contact Access Entitlements
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Order / Txn ID</th>
                  <th className="py-3 px-3">Member</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Amount</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paymentsData.payments?.map((pay: any) => {
                  const isFreeReg =
                    pay.paymentType === 'FREE_REGISTRATION' ||
                    pay.method === 'FREE_PROMO' ||
                    pay.orderId?.startsWith('FREE_REG_') ||
                    pay.gatewayTxnId === 'Free Registration';
                  return (
                    <tr key={pay.id}>
                      <td className="py-3 px-3 text-gray-600">
                        {new Date(pay.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-3 px-3 font-mono font-medium text-gray-900">
                        {isFreeReg ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-pink-300 font-sans font-bold text-[11px]">
                            Free Registration
                          </span>
                        ) : (
                          pay.gatewayTxnId || pay.orderId
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {pay.user?.profile?.fullName || pay.user?.phoneNumber} (
                        {pay.user?.profile?.matrimonyId || 'Pending'})
                      </td>
                      <td className="py-3 px-3 font-bold text-maroon-900">
                        {isFreeReg ? 'FREE REGISTRATION' : pay.paymentType}
                      </td>
                      <td className="py-3 px-3 font-black text-gray-900">
                        ₹{pay.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            pay.status === 'SUCCESS'
                              ? 'bg-green-100 text-green-800'
                              : pay.status === 'FAILED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {pay.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: SAFETY REPORTS */}
      {activeTab === 'REPORTS' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-md space-y-4">
          <h2 className="text-lg font-bold font-serif text-maroon-950">
            Safety & Moderation Complaints ({reports.length})
          </h2>

          {reports.length === 0 ? (
            <p className="text-xs text-gray-500">No member reports filed.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-2xl bg-cream-50 border border-gold-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-red-700">Reason: {r.reason}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                        {r.status}
                      </span>
                    </div>
                    <p className="text-gray-700">
                      Target: <strong>{r.reportedProfile?.fullName}</strong> ({r.reportedProfile?.matrimonyId})
                    </p>
                    <p className="text-gray-500 italic">&ldquo;{r.details || 'No additional comment'}&rdquo;</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleResolveReport(r.id, 'ACTION_TAKEN')}
                      className="px-3 py-1.5 bg-red-700 text-white rounded-lg text-xs font-bold"
                    >
                      Take Action / Suspend
                    </button>
                    <button
                      onClick={() => handleResolveReport(r.id, 'DISMISSED')}
                      className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: ADMIN AUDIT LOGS */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-md space-y-4">
          <h2 className="text-lg font-bold font-serif text-maroon-950">
            Administrative Audit Trail
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Admin</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 px-3 text-gray-500">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-maroon-900">
                      {log.adminUser?.phoneNumber}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-gray-800">{log.action}</td>
                    <td className="py-2.5 px-3 text-gray-600">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- EDIT MEMBER PROFILE MODAL --- */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border-2 border-gold-400 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gold-200 pb-4">
              <div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-gold-100 text-maroon-900">
                  {editingProfile.matrimonyId}
                </span>
                <h3 className="text-xl font-serif font-black text-maroon-950 mt-1">
                  Edit Member Profile: {editingProfile.fullName}
                </h3>
                <p className="text-xs text-gray-500">
                  Admin full permission to modify words, bio, phone number, location, and photos.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {profileModalMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  profileModalMsg.type === 'success'
                    ? 'bg-green-50 border border-green-300 text-green-900'
                    : 'bg-red-50 border border-red-300 text-red-900'
                }`}
              >
                {profileModalMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{profileModalMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfileEdit} className="space-y-6 text-xs">
              {/* Personal Words & Identity */}
              <div className="space-y-3">
                <h4 className="font-bold text-maroon-950 text-sm flex items-center gap-1.5 border-b pb-1">
                  <Type className="w-4 h-4 text-gold-600" />
                  <span>Personal Details & Identity</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      value={profileFormData.fullName}
                      onChange={(e) => setProfileFormData({ ...profileFormData, fullName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Registered Mobile Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      value={profileFormData.phoneNumber}
                      onChange={(e) => setProfileFormData({ ...profileFormData, phoneNumber: e.target.value })}
                      placeholder="+919876543210"
                      className="w-full p-2.5 rounded-xl border border-gray-300 font-mono font-semibold"
                    />
                    <span className="text-[10px] text-amber-700 block mt-0.5">
                      Changing this updates the member&apos;s primary login mobile number.
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Marital Status</label>
                    <select
                      value={profileFormData.maritalStatus}
                      onChange={(e) => setProfileFormData({ ...profileFormData, maritalStatus: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300 bg-white"
                    >
                      <option value="NEVER_MARRIED">Never Married</option>
                      <option value="DIVORCED">Divorced</option>
                      <option value="WIDOWED">Widowed</option>
                      <option value="AWAITING_DIVORCE">Awaiting Divorce</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Mother Tongue</label>
                    <input
                      type="text"
                      value={profileFormData.motherTongue}
                      onChange={(e) => setProfileFormData({ ...profileFormData, motherTongue: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Religion</label>
                    <input
                      type="text"
                      value={profileFormData.religion}
                      onChange={(e) => setProfileFormData({ ...profileFormData, religion: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Caste / Community</label>
                    <input
                      type="text"
                      value={profileFormData.caste || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, caste: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Bio / Profile Description Words</label>
                  <textarea
                    rows={3}
                    value={profileFormData.bio || ''}
                    onChange={(e) => setProfileFormData({ ...profileFormData, bio: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              {/* Education & Profession */}
              <div className="space-y-3">
                <h4 className="font-bold text-maroon-950 text-sm flex items-center gap-1.5 border-b pb-1">
                  <Sliders className="w-4 h-4 text-gold-600" />
                  <span>Education & Profession</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Highest Qualification</label>
                    <input
                      type="text"
                      value={profileFormData.highestQualification || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, highestQualification: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Profession</label>
                    <input
                      type="text"
                      value={profileFormData.profession || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, profession: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Job Title</label>
                    <input
                      type="text"
                      value={profileFormData.jobTitle || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, jobTitle: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Annual Income Range</label>
                    <input
                      type="text"
                      value={profileFormData.annualIncomeRange || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, annualIncomeRange: e.target.value })}
                      placeholder="e.g. ₹15 - 20 Lakhs"
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              {/* Location & Address */}
              <div className="space-y-3">
                <h4 className="font-bold text-maroon-950 text-sm flex items-center gap-1.5 border-b pb-1">
                  <MapPin className="w-4 h-4 text-gold-600" />
                  <span>Address & Residential Location</span>
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="col-span-2">
                    <label className="block font-bold text-gray-700 mb-1">Residential Address / Area</label>
                    <input
                      type="text"
                      value={profileFormData.residentialLocation || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, residentialLocation: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">City</label>
                    <input
                      type="text"
                      value={profileFormData.city || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, city: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">State</label>
                    <input
                      type="text"
                      value={profileFormData.state || ''}
                      onChange={(e) => setProfileFormData({ ...profileFormData, state: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-gray-300"
                    />
                  </div>
                </div>
              </div>

              {/* Photos & Images */}
              <div className="space-y-3">
                <h4 className="font-bold text-maroon-950 text-sm flex items-center gap-1.5 border-b pb-1">
                  <ImageIcon className="w-4 h-4 text-gold-600" />
                  <span>Profile Images & Photographs</span>
                </h4>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    placeholder="Enter new photo URL..."
                    value={newPhotoInput}
                    onChange={(e) => setNewPhotoInput(e.target.value)}
                    className="flex-1 p-2 rounded-xl border border-gray-300 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="px-3 py-2 bg-maroon-800 text-white rounded-xl font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Photo</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {profileFormData.photos?.map((photo: any, index: number) => (
                    <div key={index} className="relative rounded-xl border border-gray-200 overflow-hidden group">
                      <img
                        src={photo.photoUrl}
                        alt="Photo"
                        className="w-full h-28 object-cover"
                        onError={(e) => {
                          (e.target as any).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-2">
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(index)}
                          className="self-end p-1 bg-red-600 text-white rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryPhoto(index)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            photo.isPrimary ? 'bg-gold-500 text-maroon-950' : 'bg-white/80 text-gray-800'
                          }`}
                        >
                          {photo.isPrimary ? '★ Primary' : 'Make Primary'}
                        </button>
                      </div>
                      {photo.isPrimary && (
                        <span className="absolute top-1 left-1 bg-gold-500 text-maroon-950 text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Status checkboxes */}
              <div className="flex items-center gap-6 p-3 bg-cream-50 rounded-xl border border-gold-200">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-800">
                  <input
                    type="checkbox"
                    checked={profileFormData.isVerified}
                    onChange={(e) => setProfileFormData({ ...profileFormData, isVerified: e.target.checked })}
                    className="w-4 h-4 text-maroon-800 rounded"
                  />
                  <span>ID & Aadhaar Verified</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-800">
                  <input
                    type="checkbox"
                    checked={profileFormData.isApproved}
                    onChange={(e) => setProfileFormData({ ...profileFormData, isApproved: e.target.checked })}
                    className="w-4 h-4 text-maroon-800 rounded"
                  />
                  <span>Approved for Public Matrimony Search</span>
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setEditingProfile(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-2.5 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl shadow transition"
                >
                  {profileSaving ? 'Saving Profile...' : 'Save Member Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FULL MEMBER PROFILE & PHONE NUMBER DETAILS MODAL (ADMIN VIEW)         */}
      {/* ===================================================================== */}
      {viewingProfile && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setViewingProfile(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border-2 border-pink-400 shadow-2xl space-y-6 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-pink-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-black bg-purple-900 text-pink-200 px-3 py-1 rounded-full">
                    {viewingProfile.matrimonyId}
                  </span>
                  <span className="text-xs font-mono font-bold bg-pink-50 text-purple-900 border border-pink-300 px-3 py-1 rounded-full">
                    📞 {viewingProfile.user?.phoneNumber || 'Not Available'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      viewingProfile.user?.accountStatus === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {viewingProfile.user?.accountStatus}
                  </span>
                </div>
                <h3 className="text-2xl font-serif font-black text-maroon-950 mt-2">
                  {viewingProfile.fullName}
                </h3>
                <p className="text-xs text-gray-600">
                  {viewingProfile.gender} • {viewingProfile.age} yrs • {viewingProfile.height} • {viewingProfile.maritalStatus} • Registered on{' '}
                  {new Date(viewingProfile.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>
              <button
                onClick={() => setViewingProfile(null)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active Membership, Registration Date & Expiry Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-pink-200">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Registered Mobile Number</span>
                <span className="font-mono font-black text-sm text-purple-950">{viewingProfile.user?.phoneNumber}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-pink-200">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Registration Date</span>
                <span className="font-bold text-sm text-purple-950">
                  {new Date(viewingProfile.createdAt || viewingProfile.user?.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-pink-200">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Membership &amp; Expiry Date</span>
                {viewingProfile.user?.memberships?.[0] ? (
                  <div className="space-y-0.5">
                    <span className="font-bold text-purple-950 block">
                      {viewingProfile.user.memberships[0].plan?.name}{' '}
                      ({viewingProfile.user.memberships[0].paymentId === 'FREE_PROMO_REG' ? 'Free Reg' : 'Paid'})
                    </span>
                    <span
                      className={`font-bold block ${
                        viewingProfile.user.memberships[0].status === 'ACTIVE' &&
                        new Date(viewingProfile.user.memberships[0].endDate) >= new Date()
                          ? 'text-green-700'
                          : 'text-red-700'
                      }`}
                    >
                      Expiry:{' '}
                      {new Date(viewingProfile.user.memberships[0].endDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                ) : (
                  <span className="font-semibold text-gray-600">No Active Membership</span>
                )}
              </div>
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-pink-200">
                <span className="text-[10px] uppercase font-bold text-gray-500 block">Contact Sharing &amp; Verification</span>
                <span className="font-bold text-gray-900">
                  Consent: {viewingProfile.contactSharingConsent ? 'Enabled' : 'Paused'} •{' '}
                  {viewingProfile.isVerified ? '✓ Verified' : 'Unverified'}
                </span>
              </div>
            </div>

            {/* Photos */}
            {viewingProfile.photos?.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-purple-900">
                  Uploaded Photographs ({viewingProfile.photos.length})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {viewingProfile.photos.map((ph: any, idx: number) => (
                    <div key={idx} className="relative rounded-xl overflow-hidden border border-pink-200 bg-gray-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.photoUrl} alt="Member photo" className="w-full h-32 object-cover" />
                      {ph.isPrimary && (
                        <span className="absolute top-1.5 left-1.5 bg-purple-900 text-pink-200 text-[9px] font-bold px-2 py-0.5 rounded-full">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Personal & Address */}
            <div className="p-4 rounded-2xl bg-cream-50 border border-gold-200 space-y-2 text-xs">
              <h4 className="font-bold text-purple-950 uppercase tracking-wider border-b border-pink-200 pb-1">
                1. Personal Details &amp; Address
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><span className="text-gray-500 block text-[10px]">Created By</span><strong>{viewingProfile.profileCreatedBy}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Date of Birth</span><strong>{new Date(viewingProfile.dateOfBirth).toLocaleDateString('en-IN')} ({viewingProfile.age} yrs)</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Height / Weight</span><strong>{viewingProfile.height} / {viewingProfile.weight || 'N/A'}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Mother Tongue</span><strong>{viewingProfile.motherTongue}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Religion / Caste</span><strong>{viewingProfile.religion} {viewingProfile.caste ? `• ${viewingProfile.caste}` : ''} {viewingProfile.subCaste ? `(${viewingProfile.subCaste})` : ''}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Nationality</span><strong>{viewingProfile.nationality}</strong></div>
                <div className="col-span-2 sm:col-span-3"><span className="text-gray-500 block text-[10px]">Full Address</span><strong>{[viewingProfile.residentialLocation, viewingProfile.city, viewingProfile.district, viewingProfile.state, viewingProfile.country].filter(Boolean).join(', ')}</strong></div>
              </div>
            </div>

            {/* Education & Career */}
            <div className="p-4 rounded-2xl bg-white border border-pink-200 space-y-2 text-xs">
              <h4 className="font-bold text-purple-950 uppercase tracking-wider border-b border-pink-200 pb-1">
                2. Education &amp; Profession
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><span className="text-gray-500 block text-[10px]">Qualification</span><strong>{viewingProfile.highestQualification}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Degree / College</span><strong>{viewingProfile.degreeDetails || '—'} / {viewingProfile.college || '—'}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Profession</span><strong>{viewingProfile.profession}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Job Title / Employer</span><strong>{viewingProfile.jobTitle || '—'} • {viewingProfile.employer || '—'}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Employment / Exp</span><strong>{viewingProfile.employmentType || '—'} ({viewingProfile.workExperience || 'N/A'})</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Annual Income</span><strong>{viewingProfile.annualIncomeRange}</strong></div>
              </div>
            </div>

            {/* Family & Lifestyle */}
            <div className="p-4 rounded-2xl bg-cream-50 border border-gold-200 space-y-2 text-xs">
              <h4 className="font-bold text-purple-950 uppercase tracking-wider border-b border-pink-200 pb-1">
                3. Family Details &amp; Lifestyle
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><span className="text-gray-500 block text-[10px]">Father</span><strong>{viewingProfile.fatherName || '—'} ({viewingProfile.fatherOccupation || '—'})</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Mother</span><strong>{viewingProfile.motherName || '—'} ({viewingProfile.motherOccupation || '—'})</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Siblings</span><strong>{viewingProfile.brothersCount} Bro / {viewingProfile.sistersCount} Sis</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Family Type &amp; Values</span><strong>{viewingProfile.familyType} • {viewingProfile.familyValues}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Family Location</span><strong>{viewingProfile.familyLocation || '—'}</strong></div>
                <div><span className="text-gray-500 block text-[10px]">Diet / Languages</span><strong>{viewingProfile.dietaryPreference || '—'} • {viewingProfile.languagesKnown || '—'}</strong></div>
                <div className="col-span-2 sm:col-span-3"><span className="text-gray-500 block text-[10px]">Biography</span><p className="text-gray-800">{viewingProfile.bio || '—'}</p></div>
              </div>
            </div>

            {/* Partner Preferences */}
            {viewingProfile.partnerPreferences && (
              <div className="p-4 rounded-2xl bg-white border border-pink-200 space-y-2 text-xs">
                <h4 className="font-bold text-purple-950 uppercase tracking-wider border-b border-pink-200 pb-1">
                  4. Partner Preferences
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div><span className="text-gray-500 block text-[10px]">Preferred Age</span><strong>{viewingProfile.partnerPreferences.minAge} – {viewingProfile.partnerPreferences.maxAge} yrs</strong></div>
                  <div><span className="text-gray-500 block text-[10px]">Marital Status</span><strong>{viewingProfile.partnerPreferences.maritalStatus || 'Any'}</strong></div>
                  <div><span className="text-gray-500 block text-[10px]">Education / Profession</span><strong>{viewingProfile.partnerPreferences.education || 'Any'} / {viewingProfile.partnerPreferences.profession || 'Any'}</strong></div>
                  <div><span className="text-gray-500 block text-[10px]">Religion / Tongue</span><strong>{viewingProfile.partnerPreferences.religion || 'Any'} / {viewingProfile.partnerPreferences.motherTongue || 'Any'}</strong></div>
                  <div className="col-span-2"><span className="text-gray-500 block text-[10px]">Preferred Location</span><strong>{[viewingProfile.partnerPreferences.preferredCity, viewingProfile.partnerPreferences.preferredState, viewingProfile.partnerPreferences.preferredCountry].filter(Boolean).join(', ')}</strong></div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t">
              <button
                type="button"
                onClick={() => setDeleteConfirmProfile(viewingProfile)}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 mr-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const prof = viewingProfile;
                  setViewingProfile(null);
                  handleOpenEditProfile(prof);
                }}
                className="px-5 py-2.5 bg-purple-800 hover:bg-purple-900 text-white font-bold rounded-xl text-xs"
              >
                Edit Profile &amp; Phone
              </button>
              <button
                type="button"
                onClick={() => setViewingProfile(null)}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE PROFILE CONFIRMATION MODAL */}
      {deleteConfirmProfile && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !deletingProfile && setDeleteConfirmProfile(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 border-2 border-red-300 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-serif font-black text-gray-950">
                  Are you sure delete your profile?
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  You are about to completely delete{' '}
                  <strong className="text-maroon-950">
                    {deleteConfirmProfile.fullName} ({deleteConfirmProfile.matrimonyId})
                  </strong>
                  . Once deleted, this profile and its photos will be permanently removed and will not display anywhere on the website.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
              <button
                type="button"
                disabled={deletingProfile}
                onClick={() => setDeleteConfirmProfile(null)}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-xs transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingProfile}
                onClick={handleConfirmDeleteProfile}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl text-xs shadow inline-flex items-center gap-1.5 transition disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deletingProfile ? 'Deleting...' : 'Yes, Delete Profile'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
