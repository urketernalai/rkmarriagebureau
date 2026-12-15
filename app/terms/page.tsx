import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-gray-800">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          TERMS OF USE
        </span>
        <h1 className="text-3xl font-serif font-black text-maroon-950">
          Terms and Conditions
        </h1>
        <p className="text-xs text-gray-500">
          Last Updated: October 2026
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-6 text-xs sm:text-sm leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            1. Eligibility Requirements (18+ Adults Only)
          </h2>
          <p>
            Registration is strictly restricted to eligible adults of legal marriageable age under Indian law (minimum 18 years for females and 21 years for males, or as recognized under prevailing statutes). Minors are strictly prohibited from creating accounts or using the service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            2. Matrimonial Intent
          </h2>
          <p>
            Marriage Bureau is an exclusive matrimonial portal dedicated strictly to prospective brides, grooms, and their families exploring marriage. Using the portal for casual dating, commercial solicitation, harassment, or financial solicitation is strictly prohibited and results in immediate account suspension and legal reporting.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            3. Unique Matrimony ID & Profile Reference
          </h2>
          <p>
            Every member is assigned a unique permanent Matrimony ID (e.g. MB100001). This ID is a profile reference identifier and must not be used as an authentication credential. Members must protect their mobile OTP codes and avoid sharing credentials with third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            4. Membership Rules & Contact Unlocking
          </h2>
          <p>
            Memberships follow exact validity periods: Basic (2 months, ₹4,999), Premium (6 months, ₹7,999), and Extended (12 months, ₹9,999). Paid contact unlock recharges grant access valid for the configured days period (default 30 days / up to 1 month, not per profile). Extended free contact unlocks apply during the active 12-month membership period.
          </p>
        </section>
      </div>
    </div>
  );
}
