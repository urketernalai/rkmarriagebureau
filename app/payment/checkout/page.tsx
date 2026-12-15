'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  Smartphone,
  Building,
  Wallet,
  AlertCircle,
  Clock,
} from 'lucide-react';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();

  const orderId = searchParams.get('orderId') || '';
  const paymentType = searchParams.get('type') || 'MEMBERSHIP';
  const planId = searchParams.get('planId') || 'basic';
  const targetProfileId = searchParams.get('targetProfileId') || '';
  const rawAmount = searchParams.get('amount') || '4999';
  const keyId = searchParams.get('keyId') || '';
  const isSandboxMode = searchParams.get('sandbox') !== '0';
  const amount = Number(rawAmount);

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [upiId, setUpiId] = useState('user@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Plan info lookup
  const planNames: Record<string, { name: string; validity: string; unlockFee: string }> = {
    basic: { name: 'Basic Membership', validity: '2 Months', unlockFee: '₹100 (Valid up to 30 Days)' },
    premium: { name: 'Premium Membership', validity: '6 Months', unlockFee: '₹50 (Valid up to 30 Days)' },
    extended: { name: 'Extended Membership', validity: '12 Months (1 Year)', unlockFee: 'FREE (₹0)' },
  };

  const verifyOnServer = async (gatewayTxnId: string, signature: string) => {
    const res = await fetch('/api/payment/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId,
        gatewayTxnId,
        signature,
        method: paymentMethod,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      setErrorMsg(data.message || 'Payment verification failed.');
      setIsProcessing(false);
    } else {
      await refreshUser();
      router.push(
        `/payment/success?orderId=${encodeURIComponent(orderId)}&txnId=${encodeURIComponent(gatewayTxnId)}&amount=${amount}&type=${paymentType}`
      );
    }
  };

  const handlePay = async () => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      // If live Razorpay keys are configured, load Razorpay Checkout script
      if (!isSandboxMode && keyId && typeof window !== 'undefined') {
        await new Promise<void>((resolve, reject) => {
          if ((window as any).Razorpay) {
            resolve();
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Razorpay Checkout SDK'));
          document.body.appendChild(script);
        });

        const options = {
          key: keyId,
          amount: amount * 100,
          currency: 'INR',
          name: 'RK Marriage Bureau',
          description:
            paymentType === 'MEMBERSHIP'
              ? planNames[planId]?.name || 'Membership Subscription'
              : 'Contact Unlock Pass Recharge',
          order_id: orderId,
          prefill: {
            contact: user?.phoneNumber || '',
          },
          theme: { color: '#800020' },
          handler: async (response: any) => {
            await verifyOnServer(response.razorpay_payment_id, response.razorpay_signature);
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              router.push(
                `/payment/failure?orderId=${encodeURIComponent(orderId)}&status=CANCELLED&reason=${encodeURIComponent('Payment popup closed before completion.')}`
              );
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', (resp: any) => {
          setIsProcessing(false);
          router.push(
            `/payment/failure?orderId=${encodeURIComponent(orderId)}&status=FAILED&reason=${encodeURIComponent(resp?.error?.description || 'Payment failed at gateway.')}`
          );
        });
        rzp.open();
        return;
      }

      // Sandbox test verification mode when test credentials are active
      const gatewayTxnId = `pay_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
      const mockSignature = `sandbox_sig_${Date.now()}_valid`;
      await verifyOnServer(gatewayTxnId, mockSignature);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment verification network error. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-green-100 border border-green-300 text-green-900 text-xs font-bold font-mono">
          <Lock className="w-3.5 h-3.5 text-green-700" />
          <span>256-BIT SSL ENCRYPTED GATEWAY</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-maroon-950">
          Secure Payment Checkout
        </h1>
        <p className="text-xs text-gray-500">
          Order Reference: <span className="font-mono font-bold text-gray-800">{orderId}</span>
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left: Payment Method Selection */}
        <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border-2 border-gold-300 shadow-md space-y-6">
          <h2 className="text-base font-bold font-serif text-maroon-950 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gold-600" />
            <span>Select Indian Payment Method</span>
          </h2>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setPaymentMethod('UPI')}
              className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                paymentMethod === 'UPI'
                  ? 'border-maroon-800 bg-maroon-50 text-maroon-950 ring-2 ring-maroon-700 font-bold'
                  : 'border-gray-200 bg-cream-50 text-gray-700 hover:bg-cream-100 font-medium'
              }`}
            >
              <Smartphone className="w-5 h-5 text-maroon-800" />
              <span className="text-xs">UPI / QR</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('CARD')}
              className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                paymentMethod === 'CARD'
                  ? 'border-maroon-800 bg-maroon-50 text-maroon-950 ring-2 ring-maroon-700 font-bold'
                  : 'border-gray-200 bg-cream-50 text-gray-700 hover:bg-cream-100 font-medium'
              }`}
            >
              <CreditCard className="w-5 h-5 text-maroon-800" />
              <span className="text-xs">Cards</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('NETBANKING')}
              className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                paymentMethod === 'NETBANKING'
                  ? 'border-maroon-800 bg-maroon-50 text-maroon-950 ring-2 ring-maroon-700 font-bold'
                  : 'border-gray-200 bg-cream-50 text-gray-700 hover:bg-cream-100 font-medium'
              }`}
            >
              <Building className="w-5 h-5 text-maroon-800" />
              <span className="text-xs">NetBanking</span>
            </button>
          </div>

          {/* Dynamic input based on payment method */}
          {paymentMethod === 'UPI' && (
            <div className="p-4 rounded-2xl bg-cream-50 border border-gold-200 space-y-3">
              <label className="block text-xs font-bold text-gray-700">
                UPI Virtual Payment Address (VPA)
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="mobile@upi, name@okicici, name@paytm"
                className="w-full p-3 rounded-xl border border-gray-300 bg-white text-xs font-semibold"
              />
              <div className="flex items-center gap-3 pt-1 text-[11px] text-gray-500">
                <span>Supported: Google Pay, PhonePe, Paytm, BHIM UPI</span>
              </div>
            </div>
          )}

          {paymentMethod === 'CARD' && (
            <div className="p-4 rounded-2xl bg-cream-50 border border-gold-200 space-y-3">
              <label className="block text-xs font-bold text-gray-700">
                Card Number (Debit / Credit)
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 bg-white text-xs font-mono font-semibold"
              />
              <div className="grid grid-cols-2 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="MM / YY"
                  defaultValue="12/28"
                  className="p-3 rounded-xl border border-gray-300 bg-white font-mono"
                />
                <input
                  type="password"
                  maxLength={3}
                  placeholder="CVV"
                  defaultValue="882"
                  className="p-3 rounded-xl border border-gray-300 bg-white font-mono"
                />
              </div>
              <p className="text-[10px] text-gray-500">
                Supported: Visa, Mastercard, RuPay, Maestro. Raw credentials are never stored.
              </p>
            </div>
          )}

          {paymentMethod === 'NETBANKING' && (
            <div className="p-4 rounded-2xl bg-cream-50 border border-gold-200 space-y-2 text-xs">
              <label className="block font-bold text-gray-700">Select Bank</label>
              <select className="w-full p-3 rounded-xl border border-gray-300 bg-white font-semibold">
                <option>State Bank of India (SBI)</option>
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Punjab National Bank</option>
                <option>Bank of Baroda</option>
              </select>
            </div>
          )}

          <div className="pt-2 space-y-2">
            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full py-4 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 text-white font-black rounded-xl text-sm shadow-gold-glow hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-white" />
              )}
              <span>
                {isProcessing
                  ? 'Verifying Payment Cryptographically...'
                  : `Pay ₹${amount.toLocaleString('en-IN')} Securely`}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                router.push(
                  `/payment/failure?orderId=${encodeURIComponent(orderId)}&status=CANCELLED&reason=${encodeURIComponent('Transaction cancelled by member before payment.')}`
                )
              }
              className="w-full py-2.5 text-xs font-semibold text-gray-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
            >
              Cancel Transaction
            </button>
          </div>

          <p className="text-[11px] text-gray-500 text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-green-700" />
            <span>
              {isSandboxMode
                ? 'Razorpay Sandbox Evaluation Mode Active'
                : 'Live Razorpay Verified Payment Gateway'}
            </span>
          </p>
        </div>

        {/* Right: Order Summary */}
        <div className="md:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-md space-y-5">
          <h3 className="text-base font-bold font-serif text-maroon-950 border-b border-gray-100 pb-2">
            Order Summary
          </h3>

          {paymentType === 'MEMBERSHIP' ? (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Selected Plan</span>
                <span className="font-bold text-maroon-900">
                  {planNames[planId]?.name || 'Membership'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Validity</span>
                <span className="font-bold text-gray-900">
                  {planNames[planId]?.validity}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Contact Unlock Benefit</span>
                <span className="font-semibold text-gold-700">
                  {planNames[planId]?.unlockFee}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Match Search Access</span>
                <span className="font-semibold text-green-700">✓ Included</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Payment Item</span>
                <span className="font-bold text-maroon-900">Contact Unlock Pass (Not Per Profile)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Validity</span>
                <span className="font-bold text-gray-900">Active Days Period (Up to 30 Days)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Profile Reference</span>
                <span className="font-mono font-bold text-gray-800">All Eligible Matches</span>
              </div>
            </div>
          )}

          <div className="border-t border-gray-100 pt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-gray-500">
              <span>Subtotal</span>
              <span>₹{amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center justify-between text-gray-500">
              <span>Taxes / GST</span>
              <span className="text-green-700 font-semibold">Included</span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-maroon-950 pt-2 border-t border-gray-200">
              <span>Total Payable</span>
              <span>₹{amount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-cream-100 border border-gold-200 text-[11px] text-gray-600 leading-relaxed">
            Payment activation is instant upon verification. An official receipt will be generated and saved to your Payment History.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-maroon-800 font-serif">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
