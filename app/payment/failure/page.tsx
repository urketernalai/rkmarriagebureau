'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home, Clock } from 'lucide-react';

function FailureContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || 'N/A';
  const reason = searchParams.get('reason') || 'The payment was cancelled, declined, or remains unverified.';
  const status = searchParams.get('status') || 'FAILED';

  const isPending = status.toUpperCase() === 'PENDING';

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white rounded-3xl p-8 border-2 border-red-200 shadow-xl text-center space-y-6">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
            isPending ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isPending ? <Clock className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-red-700">
            {isPending ? 'Transaction Pending' : 'Payment Not Completed'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
            {isPending ? 'Payment Verification Pending' : 'Transaction Failed or Cancelled'}
          </h1>
          <p className="text-xs text-gray-600 leading-relaxed max-w-md mx-auto">
            {reason}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-cream-50 border border-gold-200 text-xs space-y-1.5 text-left">
          <div className="flex justify-between">
            <span className="text-gray-500">Order Reference:</span>
            <span className="font-mono font-bold text-gray-900">{orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Activation Status:</span>
            <span className="font-bold text-red-700">Not Activated (Zero Charges Applied)</span>
          </div>
        </div>

        <p className="text-[11px] text-gray-500">
          Failed, cancelled, or pending transactions never activate paid membership plans or contact unlocks. If an amount was debited by your bank, it is automatically refunded per our Refund Policy.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/membership"
            className="px-5 py-2.5 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try Again</span>
          </Link>
          <Link
            href="/dashboard"
            className="px-5 py-2.5 bg-cream-200 hover:bg-cream-300 text-gray-800 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Member Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailurePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-maroon-800">Loading...</div>}>
      <FailureContent />
    </Suspense>
  );
}
