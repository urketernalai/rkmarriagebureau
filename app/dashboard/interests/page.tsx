'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, Check, X, ArrowLeft, Clock } from 'lucide-react';
import ProfilePhotoSlider from '@/components/ProfilePhotoSlider';

export default function InterestsPage() {
  const [tab, setTab] = useState<'RECEIVED' | 'SENT'>('RECEIVED');
  const [loading, setLoading] = useState(true);
  const [received, setReceived] = useState<any[]>([]);
  const [sent, setSent] = useState<any[]>([]);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchInterests();
  }, []);

  const fetchInterests = async () => {
    try {
      const res = await fetch('/api/interactions/interests');
      const data = await res.json();
      if (data.success) {
        setReceived(data.received || []);
        setSent(data.sent || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (targetProfileId: string, action: 'accept' | 'decline') => {
    try {
      const res = await fetch('/api/interactions/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetProfileId, action }),
      });
      const data = await res.json();
      if (data.success) {
        setActionMsg(`Interest ${action}ed successfully!`);
        setTimeout(() => setActionMsg(null), 3000);
        fetchInterests();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon-800 hover:text-maroon-600 mb-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
            Expressions of Interest
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Manage matrimonial interests exchanged with suitable matches.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 bg-cream-100 p-1.5 rounded-xl border border-gold-200">
          <button
            onClick={() => setTab('RECEIVED')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === 'RECEIVED'
                ? 'bg-maroon-800 text-white shadow'
                : 'text-gray-700 hover:text-maroon-800'
            }`}
          >
            Received ({received.length})
          </button>
          <button
            onClick={() => setTab('SENT')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === 'SENT'
                ? 'bg-maroon-800 text-white shadow'
                : 'text-gray-700 hover:text-maroon-800'
            }`}
          >
            Sent ({sent.length})
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-800 rounded-xl text-xs font-semibold">
          ✓ {actionMsg}
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading interests...
        </div>
      ) : tab === 'RECEIVED' ? (
        received.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gold-200 shadow-sm space-y-2">
            <Sparkles className="w-8 h-8 text-gold-600 mx-auto" />
            <h3 className="font-bold text-base text-maroon-950">No interests received yet</h3>
            <p className="text-xs text-gray-500">
              When other members view your profile and express interest, they will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {received.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-gold-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 border border-gold-300 shrink-0">
                    <ProfilePhotoSlider
                      photos={item.senderProfile.photos || (item.senderProfile.photoUrl ? [item.senderProfile.photoUrl] : [])}
                      alt={item.senderProfile.fullName}
                      aspectClass="aspect-square"
                      showCounter={false}
                      emptyIcon="user"
                      emptyLabel=""
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] font-bold text-maroon-800 bg-gold-100 px-2 py-0.5 rounded border border-gold-300">
                      {item.senderProfile.matrimonyId}
                    </span>
                    <h3 className="font-bold text-sm text-maroon-950">
                      {item.senderProfile.fullName}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {item.senderProfile.age} yrs • {item.senderProfile.profession} • {item.senderProfile.location}
                    </p>
                    <p className="text-xs text-gray-700 italic pt-1">
                      &ldquo;{item.message}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.status === 'PENDING' ? (
                    <>
                      <button
                        onClick={() => handleAction(item.senderProfile.id, 'accept')}
                        className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1 transition"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => handleAction(item.senderProfile.id, 'decline')}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
                      >
                        Decline
                      </button>
                    </>
                  ) : (
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        item.status === 'ACCEPTED'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  )}

                  <Link
                    href={`/profile/${item.senderProfile.matrimonyId}`}
                    className="px-3 py-2 text-xs font-bold text-maroon-800 hover:underline"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      ) : sent.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gold-200 shadow-sm space-y-2">
          <Sparkles className="w-8 h-8 text-gold-600 mx-auto" />
          <h3 className="font-bold text-base text-maroon-950">No interests sent yet</h3>
          <p className="text-xs text-gray-500">
            Browse matches and click Express Interest to connect.
          </p>
          <Link
            href="/search"
            className="inline-block mt-2 px-4 py-2 bg-maroon-800 text-white rounded-xl text-xs font-bold"
          >
            Find Matches
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sent.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-5 border border-gold-200 shadow-sm flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 border border-gold-300 shrink-0">
                  <ProfilePhotoSlider
                    photos={item.receiverProfile.photos || (item.receiverProfile.photoUrl ? [item.receiverProfile.photoUrl] : [])}
                    alt={item.receiverProfile.fullName}
                    aspectClass="aspect-square"
                    showCounter={false}
                    emptyIcon="user"
                    emptyLabel=""
                  />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold text-maroon-800 bg-gold-100 px-2 py-0.5 rounded border border-gold-300">
                    {item.receiverProfile.matrimonyId}
                  </span>
                  <h3 className="font-bold text-sm text-maroon-950">
                    {item.receiverProfile.fullName}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {item.receiverProfile.profession} • {item.receiverProfile.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    item.status === 'ACCEPTED'
                      ? 'bg-green-100 text-green-800'
                      : item.status === 'DECLINED'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.status}
                </span>

                <Link
                  href={`/profile/${item.receiverProfile.matrimonyId}`}
                  className="px-3 py-1.5 bg-cream-100 text-maroon-900 rounded-lg text-xs font-bold hover:bg-cream-200"
                >
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
