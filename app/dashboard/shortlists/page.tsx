'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Trash2, ArrowLeft, Lock, ArrowRight, User } from 'lucide-react';

export default function ShortlistsPage() {
  const [loading, setLoading] = useState(true);
  const [shortlists, setShortlists] = useState<any[]>([]);

  useEffect(() => {
    fetchShortlists();
  }, []);

  const fetchShortlists = async () => {
    try {
      const res = await fetch('/api/interactions/shortlists');
      const data = await res.json();
      if (data.success) {
        setShortlists(data.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (profileId: string) => {
    try {
      const res = await fetch('/api/interactions/shortlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetProfileId: profileId, action: 'remove' }),
      });
      const data = await res.json();
      if (data.success) {
        setShortlists((prev) => prev.filter((s) => s.profile.id !== profileId));
      }
    } catch (err) {
      console.error(err);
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

      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
            My Shortlisted Profiles
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Profiles bookmarked for review and family discussion.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading shortlisted profiles...
        </div>
      ) : shortlists.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-gold-200 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-cream-100 text-maroon-800 flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold font-serif text-maroon-950">
            Your shortlist is empty
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Browse matches and click the heart icon to save profiles for later.
          </p>
          <div className="pt-2">
            <Link
              href="/search"
              className="px-5 py-2.5 bg-maroon-800 text-white rounded-xl text-xs font-bold shadow hover:bg-maroon-700 transition"
            >
              Explore Profiles
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shortlists.map((s) => (
            <div
              key={s.shortlistId}
              className="bg-white rounded-2xl border border-gold-200 shadow-sm hover:shadow-md transition p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-cream-100 border border-gold-300 shrink-0">
                    {s.profile.photoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={s.profile.photoUrl}
                        alt={s.profile.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-maroon-800">
                        <User className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold text-maroon-800 bg-gold-100 px-2 py-0.5 rounded border border-gold-300">
                      {s.profile.matrimonyId}
                    </span>
                    <h3 className="font-bold text-sm text-maroon-950 mt-1">
                      {s.profile.fullName}
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      {s.profile.age} yrs • {s.profile.height}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-gray-600 space-y-0.5">
                  <p><strong>Career:</strong> {s.profile.profession}</p>
                  <p><strong>Location:</strong> {s.profile.city}, {s.profile.state}</p>
                </div>

                <div className="p-2 rounded bg-maroon-50 border border-maroon-200 text-[10px] text-maroon-900 font-medium flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-maroon-700" />
                  <span>Contact Number Hidden</span>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                <Link
                  href={`/profile/${s.profile.matrimonyId}`}
                  className="flex-1 py-2 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl font-bold text-xs text-center shadow transition"
                >
                  View Profile
                </Link>
                <button
                  onClick={() => handleRemove(s.profile.id)}
                  className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition"
                  title="Remove from Shortlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
