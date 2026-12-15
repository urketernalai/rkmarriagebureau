'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';
import {
  Heart,
  Crown,
  Bell,
  Menu,
  X,
  User,
  LogOut,
  ShieldAlert,
  ChevronDown,
  Phone,
} from 'lucide-react';
import { useSiteConfig } from './SiteConfigContext';
import { RoyalCrestMark } from './BrandLogo';

export default function Header() {
  const pathname = usePathname();
  const { user, openLoginModal, logout } = useAuth();
  const { config } = useSiteConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  if (pathname?.startsWith('/instagram-automation')) {
    return null;
  }

  const leftLinks = [
    { label: 'Search Profiles', href: '/search' },
    { label: 'Search by ID', href: '/search/id' },
    { label: 'How It Works', href: '/how-it-works' },
  ];

  const rightLinks = [
    { label: 'Membership', href: '/membership' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  const allLinks = [
    { label: 'Home', href: '/' },
    ...leftLinks,
    ...rightLinks,
  ];

  return (
    <header className="sticky top-0 z-40 pt-3 px-3 sm:px-6 pointer-events-none">
      {/* Floating Frosted Glassmorphic Pill Navbar in Royal Purple, Pink & Sunset Orange */}
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <div className="frosted-nav-pill rounded-full border border-[#EC4899]/35 shadow-glass-pill px-3 sm:px-5 h-[68px] flex items-center justify-between gap-3 transition">
          {/* Left Group: Circular Menu Trigger + Nav Links */}
          <div className="flex items-center gap-2 lg:gap-5 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="w-10 h-10 rounded-full bg-white hover:bg-[#FDF7FA] text-[#6B21A8] flex items-center justify-center shadow-sm border border-[#EC4899]/35 transition shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <nav className="hidden lg:flex items-center gap-5">
              {leftLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-[13px] font-semibold transition whitespace-nowrap ${
                      isActive
                        ? 'text-[#6B21A8]'
                        : 'text-[#1F122B]/80 hover:text-[#DB2777]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center Group: Bespoke RK Royal Crest + Site Title */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
            title={config.siteTitle || 'RK Marriage Bureau'}
          >
            <RoyalCrestMark size="sm" variant="light" />
            <div className="hidden sm:block text-left">
              <div className="font-display font-bold text-sm tracking-wide text-[#2E1065] group-hover:text-[#6B21A8] transition uppercase leading-none">
                {config.siteTitle || 'RK Marriage Bureau'}
              </div>
              <div className="text-[9px] text-[#C2410C] tracking-[0.18em] uppercase font-semibold mt-0.5">
                {config.siteTagline || 'Sacred Unions • Trusted Matches'}
              </div>
            </div>
          </Link>

          {/* Right Group: Nav Links + Auth CTA Pill */}
          <div className="flex items-center justify-end gap-2 lg:gap-5 flex-1">
            <nav className="hidden lg:flex items-center gap-5">
              {rightLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-[13px] font-semibold transition whitespace-nowrap ${
                      isActive
                        ? 'text-[#6B21A8]'
                        : 'text-[#1F122B]/80 hover:text-[#DB2777]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {user?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="text-[13px] font-bold text-[#6B21A8] hover:underline flex items-center gap-1 whitespace-nowrap"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-[#F97316]" />
                  <span>Admin</span>
                </Link>
              )}
            </nav>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard/notifications"
                  className="relative w-9 h-9 rounded-full bg-white hover:bg-[#FDF7FA] text-[#6B21A8] border border-[#EC4899]/35 flex items-center justify-center transition"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 text-[#6B21A8]" />
                  {user.unreadNotifications > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#DB2777] text-white text-[9px] font-bold flex items-center justify-center">
                      {user.unreadNotifications}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 pl-2.5 pr-2 py-1 rounded-full bg-white border border-[#EC4899]/45 hover:border-[#6B21A8]/60 transition shadow-sm"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white flex items-center justify-center font-bold text-xs">
                      {user.profile?.fullName ? user.profile.fullName[0] : 'U'}
                    </div>
                    <span className="hidden md:inline text-xs font-semibold text-[#1F122B] max-w-[100px] truncate">
                      {user.profile?.matrimonyId || (user.role === 'ADMIN' ? 'Admin' : 'Account')}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#7E22CE]" />
                  </button>

                  {userDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2.5 w-56 bg-white rounded-2xl shadow-xl border border-[#FBCFE8] py-2 z-50"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-[#FDF7FA]">
                        <p className="text-[11px] text-[#7E22CE]">Signed in as</p>
                        <p className="text-xs font-bold text-[#2E1065] truncate">
                          {user.phoneNumber}
                        </p>
                        {user.activeMembership && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFE4F0] text-[#9D174D] border border-[#F472B6]/40">
                            ★ {user.activeMembership.plan.name}
                          </span>
                        )}
                      </div>

                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1F122B] hover:bg-[#FDF7FA]"
                      >
                        <User className="w-4 h-4 text-[#F97316]" />
                        <span>Member Dashboard</span>
                      </Link>

                      <Link
                        href="/dashboard/profile/edit"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1F122B] hover:bg-[#FDF7FA]"
                      >
                        <Heart className="w-4 h-4 text-[#EC4899]" />
                        <span>Edit Profile</span>
                      </Link>

                      <Link
                        href="/membership"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1F122B] hover:bg-[#FDF7FA]"
                      >
                        <Crown className="w-4 h-4 text-[#F97316]" />
                        <span>Membership Plans</span>
                      </Link>

                      {user.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#6B21A8] hover:bg-[#FAF5FF]"
                        >
                          <ShieldAlert className="w-4 h-4 text-[#F97316]" />
                          <span>Admin Portal</span>
                        </Link>
                      )}

                      <div className="border-t border-[#FDF7FA] my-1" />

                      <button
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openLoginModal()}
                  className="hidden sm:inline-block px-3.5 py-2 text-[13px] font-semibold text-[#6B21A8] hover:bg-[#FAF5FF] rounded-full transition"
                >
                  Login
                </button>
                <button
                  onClick={() => openLoginModal('/register/profile')}
                  className="px-5 py-2 text-[13px] font-bold bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] hover:brightness-110 text-white rounded-full shadow-sm transition"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clean Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="mt-2 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-[#EC4899]/35 p-5 space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
              {allLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-semibold transition ${
                    pathname === link.href
                      ? 'bg-gradient-to-r from-[#6B21A8] to-[#DB2777] text-white'
                      : 'bg-[#FDF7FA] text-[#1F122B] hover:bg-[#FCE7F3]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-[#FFF5F7] text-[#6B21A8] border border-[#FBCFE8] hover:bg-[#FCE7F3] transition"
              >
                Admin Portal
              </Link>
            </div>

            {config.helplinePhone && (
              <div className="pt-2 border-t border-[#FDF7FA] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5B5E]">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#DB2777]" />
                  <span>Helpline: <strong>{config.helplinePhone}</strong></span>
                </span>
                <span>{config.officeHours}</span>
              </div>
            )}

            {!user && (
              <div className="flex sm:hidden gap-2 pt-2 border-t border-[#FDF7FA]">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openLoginModal();
                  }}
                  className="flex-1 py-2.5 rounded-full border border-[#6B21A8] text-xs font-bold text-[#6B21A8]"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openLoginModal('/register/profile');
                  }}
                  className="flex-1 py-2.5 rounded-full bg-gradient-to-r from-[#6B21A8] to-[#DB2777] text-white text-xs font-bold"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
