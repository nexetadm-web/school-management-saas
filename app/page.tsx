"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  School,
  Wallet,
  FileText,
  CreditCard,
  UserCheck,
  Award,
  MessageCircle,
  FileCheck,
  Receipt,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  BookOpen,
} from "lucide-react";

const FEATURES = [
  {
    icon: Wallet,
    title: "Fee Collection & Online Verification",
    desc: "Track monthly fees, concessions, receipts, and verify EasyPaisa, JazzCash, or bank payments using your school's own accounts.",
    color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },
  {
    icon: FileText,
    title: "3-Part Bank Fee Challans",
    desc: "Generate printable A4 fee challans with your school's logo, due dates, and configured payment accounts.",
    color: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Fee & Attendance Notices",
    desc: "Send formatted Urdu/English fee reminders for pending dues and daily absent alerts directly via WhatsApp.",
    color: "bg-green-500/10 text-green-400 border-green-500/20",
  },
  {
    icon: FileCheck,
    title: "Public Online Admissions Desk",
    desc: "Share your school's dedicated admission link with parents, collect B-Form and guardian details, and review applications.",
    color: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  },
  {
    icon: CreditCard,
    title: "Student ID Cards & Certificates",
    desc: "Print 8-per-page student ID cards and leaving/character certificates using your school's branding from Settings.",
    color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  },
  {
    icon: UserCheck,
    title: "Daily Attendance & Reports",
    desc: "Mark Present, Absent, or Leave for each class and review monthly attendance summaries.",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  {
    icon: Award,
    title: "Exams & Report Cards",
    desc: "Manage class subjects, record exam marks, and print clean student result cards.",
    color: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  {
    icon: Receipt,
    title: "Accounting, Payroll & Funds",
    desc: "Keep staff salary records, school income/expenses, and NSB/FTF registers organized in one place.",
    color: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  },
];

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        setIsLoggedIn(true);
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100 flex flex-col font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0f]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/25">
              <School className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                Nexeta School
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                School Management SaaS
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2.5 sm:gap-3">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-purple-500/25 transition flex items-center gap-1.5"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl border border-white/15 hover:bg-white/5 text-slate-200 text-xs sm:text-sm font-semibold transition"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-purple-500/25 transition"
                >
                  Register School
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />

          <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-indigo-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Built for Pakistani Schools &amp; Academies</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Manage Fees, Admissions &amp; Attendance{" "}
              <span className="bg-gradient-to-r from-purple-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                in One Clean Portal
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-400 leading-relaxed">
              Nexeta School gives every school its own isolated workspace with custom branding,
              bank &amp; mobile wallet fee challans, WhatsApp reminders, student ID cards,
              report cards, and real-time fee &amp; expense tracking.
            </p>

            {/* Target highlight */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold">
                <BarChart3 className="w-3.5 h-3.5" />
                100% Fee Recovery Target
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                Multi-Tenant School Isolation
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                Urdu &amp; English Support
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
              <a
                href="https://wa.me/923400072030?text=Assalam-o-Alaikum%2C%20I%20would%20like%20a%20demo%20of%20Nexeta%20School%20Management%20SaaS."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/25 transition flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Request WhatsApp Demo (03400072030)</span>
              </a>

              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-purple-500/25 transition flex items-center justify-center gap-2"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-purple-500/25 transition flex items-center justify-center gap-2"
                  >
                    <span>Register Your School</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition flex items-center justify-center"
                  >
                    School Admin Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-14 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-white/[0.02]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Everything Your School Office Needs
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Designed for principals, fee clerks, and school administrators to manage daily operations without spreadsheets.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl p-5 bg-white/[0.03] border border-white/10 hover:border-white/20 transition space-y-3"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feat.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-white">{feat.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#07070b] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-300">
            <School className="w-4 h-4 text-purple-400" />
            <span>Nexeta School</span>
          </div>

          <p className="text-center font-medium text-slate-300">
            Developed by{" "}
            <a
              href="https://wa.me/923400072030"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-bold"
            >
              Naveed Bhatti 03400072030
            </a>
          </p>

          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-white transition">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-white transition">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
