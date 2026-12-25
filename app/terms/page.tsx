import React from "react";
import Link from "next/link";
import { School, ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-200 flex flex-col font-sans">
      <header className="border-b border-white/10 py-4 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-white">
            <School className="w-5 h-5 text-purple-400" />
            <span>Nexeta School</span>
          </Link>
          <Link href="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-8 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-white">Terms of Service</h1>
        <p className="text-xs text-slate-400">Last updated: December 2026</p>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">1. Platform Usage</h2>
          <p>
            Nexeta School provides multi-tenant school management software for student records, fee
            tracking, challan generation, attendance, admissions, and accounting. Each registered
            school administrator is responsible for the accuracy of the data entered into their
            school&apos;s workspace.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">2. School Payment Accounts</h2>
          <p>
            Schools must configure their own official EasyPaisa, JazzCash, or bank accounts in
            Settings before sharing online fee instructions or challans with parents. Nexeta School
            does not process or hold parent fee payments directly.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">3. Account Security</h2>
          <p>
            School administrators are responsible for maintaining the confidentiality of their login
            credentials and ensuring that only authorized staff access student and financial records.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">4. Support &amp; Contact</h2>
          <p>
            For technical support, onboarding, or software subscription inquiries, contact Naveed
            Bhatti at 03400072030.
          </p>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 px-4 text-center text-xs text-slate-400">
        Developed by Naveed Bhatti 03400072030 •{" "}
        <Link href="/privacy" className="text-purple-400 hover:underline">
          Privacy Policy
        </Link>
      </footer>
    </div>
  );
}
