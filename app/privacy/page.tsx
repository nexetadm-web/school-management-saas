import React from "react";
import Link from "next/link";
import { School, ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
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
        <h1 className="text-3xl font-extrabold text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-400">Last updated: December 2026</p>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">1. Data We Collect</h2>
          <p>
            When a school registers or parents submit an online admission form, we store the
            information provided (such as school profile details, student names, guardian names,
            phone numbers, B-Form/CNIC numbers, and fee/attendance records) strictly for operating
            that school&apos;s workspace.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">2. Tenant Data Isolation</h2>
          <p>
            Each school&apos;s records are isolated by school ID. Student, fee, staff, and
            admission data belonging to one school are not shared with other schools on the
            platform.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">3. Use of Information</h2>
          <p>
            Information is used solely for school administration, fee receipts, challans, attendance
            tracking, and parent communication initiated by the school. We do not sell student or
            parent data to third parties.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-300 leading-relaxed">
          <h2 className="text-lg font-bold text-white">4. Contact</h2>
          <p>
            For data removal or privacy questions, please contact your school administrator or
            platform support at 03400072030.
          </p>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 px-4 text-center text-xs text-slate-400">
        Developed by Naveed Bhatti 03400072030 •{" "}
        <Link href="/terms" className="text-purple-400 hover:underline">
          Terms of Service
        </Link>
      </footer>
    </div>
  );
}
