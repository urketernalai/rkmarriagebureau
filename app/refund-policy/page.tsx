import React from 'react';

export default function RefundPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8 text-gray-800">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          PAYMENTS & CANCELLATIONS
        </span>
        <h1 className="text-3xl font-serif font-black text-maroon-950">
          Refund & Cancellation Policy
        </h1>
        <p className="text-xs text-gray-500">
          Last Updated: October 2026
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-6 text-xs sm:text-sm leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            1. Membership Fee Policy
          </h2>
          <p>
            Membership fees (Basic: ₹4,999, Premium: ₹7,999, Extended: ₹9,999, subject to active promotional offers) grant immediate, continuous digital access to our matrimonial matching algorithms, verified profile database, and search facilities.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            2. Contact Unlock Fees
          </h2>
          <p>
            Contact unlock recharge fees (Basic: ₹100, Premium: ₹50, Extended: Free) grant days-based contact access (valid up to 30 days / configured days, not per profile) to view verified telephone numbers with member consent. Once contact unlock access has been activated, fees are strictly non-refundable as access is delivered instantaneously.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            3. Duplicate Charges or Technical Failures
          </h2>
          <p>
            In the rare event of duplicate charges resulting from gateway latency, or technical failures where payment succeeded but benefits were not activated, our billing team will process a full refund to the original payment method within 5 to 7 business days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            4. Support & Refund Inquiries
          </h2>
          <p>
            For billing assistance, please submit your Order ID and Transaction ID to{' '}
            <span className="font-semibold text-maroon-900">billing@marriagebureau.org.in</span>.
          </p>
        </section>
      </div>
    </div>
  );
}
