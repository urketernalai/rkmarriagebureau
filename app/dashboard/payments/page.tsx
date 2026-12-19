'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CreditCard, CheckCircle2, ArrowLeft, Download, ExternalLink, ShieldCheck } from 'lucide-react';

export default function PaymentHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<any[]>([]);
  const [memberships, setMemberships] = useState<any[]>([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/payment/history');
      const data = await res.json();
      if (data.success) {
        setPayments(data.payments || []);
        setMemberships(data.memberships || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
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
            Payment & Membership History
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Complete registration payment history with official GST receipts.
          </p>
        </div>
        <Link
          href="/membership"
          className="px-4 py-2 bg-gradient-to-r from-gold-500 to-gold-600 text-maroon-950 rounded-xl text-xs font-bold shadow hover:from-gold-400 hover:to-gold-500 transition w-fit"
        >
          View / Upgrade Plan
        </Link>
      </div>

      {loading ? (
        <div className="p-16 text-center text-maroon-800 font-serif">
          Loading payment history...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active Memberships Summary */}
          <div className="bg-white rounded-3xl p-6 border border-gold-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold font-serif text-maroon-950 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-gold-600" />
              <span>Membership Subscription Records</span>
            </h2>

            {memberships.length === 0 ? (
              <p className="text-xs text-gray-500">No active or historical memberships found.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {memberships.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-2xl bg-cream-50 border border-gold-200 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-maroon-950">{m.plan.name}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          m.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div className="text-gray-600 space-y-0.5 text-[11px]">
                      <p>Activated On: {new Date(m.startDate).toLocaleDateString('en-IN')}</p>
                      <p>Valid Until: {new Date(m.endDate).toLocaleDateString('en-IN')}</p>
                      <p className="font-semibold text-maroon-900">
                        Registration Amount: ₹{m.plan.price.toLocaleString('en-IN')} ({m.plan.durationMonths} Months Validity from Registration Date)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payments Table */}
          <div className="bg-white rounded-3xl p-6 border border-gold-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold font-serif text-maroon-950 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gold-600" />
              <span>All Transaction Receipts</span>
            </h2>

            {payments.length === 0 ? (
              <p className="text-xs text-gray-500">No payment transactions recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Transaction / Order ID</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3">Method</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 px-3 text-gray-600">
                          {new Date(p.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-3 font-mono font-medium text-gray-800">
                          {p.gatewayTxnId || p.orderId}
                        </td>
                        <td className="py-3 px-3 font-semibold text-maroon-900">
                          {p.paymentType === 'FREE_REGISTRATION' ? 'Free Registration' : 'Registration Payment'}
                        </td>
                        <td className="py-3 px-3 text-gray-600">
                          {p.method || 'UPI'}
                        </td>
                        <td className="py-3 px-3 font-black text-gray-900">
                          ₹{p.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === 'SUCCESS'
                                ? 'bg-green-100 text-green-800'
                                : p.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
