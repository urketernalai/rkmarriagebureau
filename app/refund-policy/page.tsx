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
            1. Registration Fee Policy
          </h2>
          <p>
            Registration amounts (Basic Registration: ₹4,999 for 3 months validity from registration date, Premium Registration: ₹7,999 for 6 months validity from registration date, Extended Registration: ₹9,999 for 12 months validity from registration date, subject to active promotional offers) grant immediate digital access for the stated validity period to our matrimonial matching engine, verified profile database, search facilities, and consented contact viewing with zero extra contact fees. Once access is activated, registration payments are non-refundable.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            2. Duplicate Charges or Technical Failures
          </h2>
          <p>
            In the rare event of duplicate charges resulting from gateway latency, or technical failures where payment succeeded but benefits were not activated, our billing team will process a full refund to the original payment method within 5 to 7 business days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-maroon-950 font-serif">
            3. Support & Refund Inquiries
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
