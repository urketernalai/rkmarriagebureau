'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, ArrowRight, Download, Printer } from 'lucide-react';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || 'order_mb_12345';
  const txnId = searchParams.get('txnId') || 'pay_12345';
  const amount = searchParams.get('amount') || '5000';
  const type = searchParams.get('type') || 'MEMBERSHIP';

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      {/* Success Badge */}
      <div className="w-20 h-20 rounded-full bg-green-100 border-2 border-green-400 text-green-700 flex items-center justify-center mx-auto shadow-md">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-1">
        <span className="text-xs font-bold uppercase tracking-wider text-green-800 font-mono">
          TRANSACTION CONFIRMED
        </span>
        <h1 className="text-3xl font-serif font-black text-maroon-950">
          Payment Successful!
        </h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Your payment has been verified and your benefit has been activated immediately.
        </p>
      </div>

      {/* Official Receipt Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300 shadow-xl text-left space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <div className="font-serif font-bold text-base text-maroon-950">
              MARRIAGE BUREAU PAYMENT RECEIPT
            </div>
            <div className="text-[11px] text-gray-500">Official GST Receipt</div>
          </div>
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full font-bold text-xs">
            Paid
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs text-gray-700">
          <div>
            <span className="text-gray-400 block text-[11px]">Transaction ID</span>
            <span className="font-mono font-bold text-gray-900">{txnId}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px]">Order Reference</span>
            <span className="font-mono font-bold text-gray-900">{orderId}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px]">Payment Category</span>
            <span className="font-bold text-maroon-900">
              {type === 'MEMBERSHIP' ? 'Matrimonial Membership Plan' : 'Per-Profile Contact Unlock'}
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px]">Amount Paid</span>
            <span className="text-base font-black text-maroon-950">
              ₹{Number(amount).toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px]">Date & Time</span>
            <span className="font-medium text-gray-800">{new Date().toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px]">Status</span>
            <span className="font-bold text-green-700">ACTIVE & VERIFIED</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-cream-50 border border-gold-200 text-[11px] text-gray-600">
          A copy of this transaction has been permanently recorded in your Member Dashboard Payment History.
        </div>
      </div>

      {/* Action buttons */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-maroon-800 to-maroon-900 text-white font-bold rounded-xl text-xs shadow hover:from-maroon-700 hover:to-maroon-800 transition flex items-center justify-center gap-2"
        >
          <span>Go to Member Dashboard</span>
          <ArrowRight className="w-4 h-4 text-gold-400" />
        </Link>
        <Link
          href="/search"
          className="w-full sm:w-auto px-6 py-3.5 bg-cream-100 hover:bg-cream-200 text-maroon-950 font-bold rounded-xl text-xs border border-gold-300 transition"
        >
          Browse Matches Now
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-maroon-800">Loading receipt...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
