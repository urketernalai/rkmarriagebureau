import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, EyeOff } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-gray-800">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          LEGAL & COMPLIANCE
        </span>
        <h1 className="text-3xl font-serif font-black text-maroon-950">
          Privacy Policy & Data Protection
        </h1>
        <p className="text-xs text-gray-500">
          Effective Date: October 2026 • Compliant with Indian Digital Personal Data Protection (DPDP) Act
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-6 text-xs sm:text-sm leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif flex items-center gap-2">
            <Lock className="w-4 h-4 text-maroon-800" />
            <span>1. Strict Contact Number Privacy by Default</span>
          </h2>
          <p>
            At Marriage Bureau, every member&apos;s registered phone number is hidden by default across all search listings, public profile cards, Matrimony ID searches, and public APIs. We do not display phone numbers without authenticated authorization under paid or eligible active membership benefits and explicit member consent.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            2. Information We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-gray-700">
            <li><strong>Authentication Information:</strong> Verified Indian mobile number (+91) via OTP.</li>
            <li><strong>Matrimonial Profile Details:</strong> Full name, age, date of birth, gender, marital status, height, mother tongue, religion, caste, location, qualification, occupation, and family background.</li>
            <li><strong>Photographs:</strong> User-submitted portrait photos stored in secure private object storage.</li>
            <li><strong>Payment Records:</strong> Transaction identifiers, order references, and membership validity timestamps. Card numbers, UPI PINs, and banking credentials are never handled or stored on our servers.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            3. Contact Sharing Consent & Withdrawal
          </h2>
          <p>
            Members possess the sovereign right to grant or pause their Contact Sharing Consent at any time in the Member Dashboard Privacy Settings. When consent is paused, no new members can unlock or view your telephone number.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            4. Account Deletion & Right to be Forgotten
          </h2>
          <p>
            Members can request complete account deletion at any time. Upon receiving a request, your profile is unlisted immediately and personal identification data is securely purged in accordance with Indian statutory retention guidelines.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            5. Contact our Grievance Officer
          </h2>
          <p>
            For privacy inquiries or compliance matters, contact our Grievance Officer at{' '}
            <span className="font-semibold text-maroon-900">grievance@marriagebureau.org.in</span>.
          </p>
        </section>
      </div>
    </div>
  );
}
