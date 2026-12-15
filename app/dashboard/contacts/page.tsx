'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { Phone, Lock, Clock, ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';

export default function AuthorizedContactsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<any[]>([]);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await fetch('/api/payment/history');
      const data = await res.json();
      if (data.success) {
        setContacts(data.contactEntitlements || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon-800 hover:text-maroon-600 mb-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
            Authorized Contact Numbers
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Profiles whose verified phone numbers you have unlocked under active membership rules.
          </p>
        </div>
        <Link
          href="/search"
          className="px-4 py-2 bg-maroon-800 text-white rounded-xl text-xs font-bold hover:bg-maroon-700 transition w-fit shadow"
        >
          Find More Matches
        </Link>
      </div>

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading contact entitlements...
        </div>
      ) : contacts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gold-200 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-cream-100 text-maroon-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold font-serif text-maroon-950">
            No contacts unlocked yet
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Search prospective matches and unlock their phone number securely.
          </p>
          <div className="pt-2">
            <Link
              href="/search"
              className="px-5 py-2.5 bg-maroon-800 text-white rounded-xl text-xs font-bold shadow hover:bg-maroon-700 transition"
            >
              Browse Profiles Now
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contacts.map((c) => {
            const isExpired = new Date() > new Date(c.endDate);
            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-6 border border-gold-200 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-maroon-900 bg-gold-100 px-2.5 py-0.5 rounded border border-gold-300">
                      {c.targetProfile.matrimonyId}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isExpired
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {isExpired ? 'Access Expired' : 'Active Authorization'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold font-serif text-maroon-950">
                      {c.targetProfile.fullName}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {c.targetProfile.profession} • {c.targetProfile.location}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-green-50 border border-green-200 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-green-800">
                      Verified Contact Number:
                    </span>
                    <div className="text-lg font-mono font-bold text-green-950">
                      {isExpired ? 'Contact Access Expired' : c.targetProfile.phoneNumber}
                    </div>
                  </div>

                  <div className="text-[11px] text-gray-500 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gold-600" />
                      <span>
                        Access Type:{' '}
                        <strong>
                          {c.accessType === 'EXTENDED_FREE_BENEFIT'
                            ? 'Extended 12M Free Benefit'
                            : 'Active Days Contact Pass'}
                        </strong>
                      </span>
                    </div>
                    <div>
                      Valid Until: <strong>{new Date(c.endDate).toLocaleDateString('en-IN')}</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <Link
                    href={`/profile/${c.targetProfile.matrimonyId}`}
                    className="block w-full py-2 bg-cream-100 hover:bg-cream-200 text-maroon-900 font-bold rounded-xl text-center text-xs border border-gold-200 transition"
                  >
                    View Full Profile
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
