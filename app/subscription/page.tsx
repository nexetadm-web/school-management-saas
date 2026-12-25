"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ChevronLeft, CreditCard, Building2, MessageCircle, ShieldAlert, Wallet } from "lucide-react";

export default function SubscriptionPaymentPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data?.user) {
        router.replace("/login");
        return;
      }
      setCheckingAuth(false);
    });
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl space-y-4 animate-pulse">
          <div className="h-8 bg-slate-200 rounded-xl w-1/2" />
          <div className="h-40 bg-slate-200 rounded-2xl" />
          <div className="h-40 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs bg-white text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 font-semibold mb-2"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Link>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
              <CreditCard className="w-6 h-6 text-indigo-600" />
              Software Subscription Payment Details
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              For schools paying Nexeta School (Naveed Bhatti) for software subscription.
            </p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <p className="font-bold">Important Notice for School Admins</p>
            <p>
              These accounts are <strong>only</strong> for paying your school&apos;s Nexeta School
              software subscription to Naveed Bhatti. They are <strong>never</strong> shown to
              parents. To collect student fees from parents, configure your own school&apos;s
              accounts in{" "}
              <Link href="/settings" className="underline font-bold text-indigo-700">
                School Settings
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-sm space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
              <Wallet className="w-3.5 h-3.5" />
              Easypaisa
            </div>
            <div className="text-lg font-black font-mono text-slate-900 pt-1">03400072030</div>
            <div className="text-xs text-slate-600 font-semibold">
              Account Title: M Naveed Ul Hassan
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-rose-200 shadow-sm space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">
              <Wallet className="w-3.5 h-3.5" />
              JazzCash
            </div>
            <div className="text-lg font-black font-mono text-slate-900 pt-1">03027694161</div>
            <div className="text-xs text-slate-600 font-semibold">
              Account Title: M Naveed Ul Hasan
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-blue-200 shadow-sm space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
              <Building2 className="w-3.5 h-3.5" />
              Meezan Bank
            </div>
            <div className="text-lg font-black font-mono text-slate-900 pt-1">12530105129853</div>
            <div className="text-xs text-slate-600 font-semibold">
              Account Title: M Naveed Ul Hassan
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Send Payment Receipt on WhatsApp
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              After transferring your subscription payment, share your screenshot and school name on WhatsApp.
            </p>
          </div>
          <a
            href="https://wa.me/923400072030?text=Assalam-o-Alaikum%2C%20here%20is%20our%20Nexeta%20School%20software%20subscription%20payment%20receipt."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp 03400072030
          </a>
        </div>
      </div>
    </div>
  );
}
