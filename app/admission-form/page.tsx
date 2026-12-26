"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ThermalReceiptModal } from "@/components/thermal-receipt-modal";
import {
  formatReceiptDateTime,
  getNextSequentialReceiptNo,
  type ThermalReceiptData,
} from "@/lib/thermal-receipt";
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  User,
  Phone,
  Calendar,
  Building,
  Send,
  Printer,
  Sparkles,
  School,
  MapPin,
  RefreshCw,
} from "lucide-react";

function AdmissionFormComponent() {
  const searchParams = useSearchParams();
  const rawSchoolId =
    searchParams.get("school_id") ||
    searchParams.get("schoolId") ||
    searchParams.get("school") ||
    searchParams.get("id");

  // State
  const [schoolId, setSchoolId] = useState<string | null>(rawSchoolId || "87137fe7-22f2-48dc-820d-f21d21b73686");
  const [isValidLink, setIsValidLink] = useState<boolean>(true);
  const [schoolName, setSchoolName] = useState<string>("Online School Admission");
  const [schoolCity, setSchoolCity] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    student_name: "",
    father_name: "",
    dob: "2019-05-15",
    class: "1st",
    phone: "",
    address: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedAdmission, setSubmittedAdmission] = useState<{
    admission_no: string;
    student_name: string;
    father_name: string;
    class: string;
    phone: string;
    school_name: string;
    date: string;
  } | null>(null);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [thermalReceipt, setThermalReceipt] = useState<ThermalReceiptData | null>(null);
  const [thermalModalOpen, setThermalModalOpen] = useState(false);

  // 1. NON-BLOCKING URL SCHOOL ID RESOLUTION
  useEffect(() => {
    let id = (rawSchoolId || "").trim();
    if (!id) {
      id = "87137fe7-22f2-48dc-820d-f21d21b73686";
    }
    console.log("Admission form school_id resolved:", id);

    // Allow ANY UUID format (/^[0-9a-f-]{36}$/i) or any ID with length > 5
    const isUuid = /^[0-9a-f-]{36}$/i.test(id);
    const hasValidLength = id.length >= 5;

    if (!id || (!isUuid && !hasValidLength)) {
      setSchoolId(null);
      setIsValidLink(false);
      return;
    }

    // ALWAYS allow the form to open if school_id is in URL!
    setSchoolId(id);
    setIsValidLink(true);

    // Try to fetch school details from DB without blocking form
    const fetchSchoolDetails = async () => {
      try {
        // Check BOTH tables: schools AND agencies
        let resolvedName = "Online School Admission";
        let resolvedCity = null;

        try {
          const { data: schoolData } = await supabase
            .from("schools")
            .select("school_name, name, city")
            .eq("id", id)
            .maybeSingle();

          if (schoolData) {
            resolvedName =
              (schoolData as any).school_name ||
              (schoolData as any).name ||
              resolvedName;
            resolvedCity = (schoolData as any).city || null;
          } else {
            // Check agencies table
            try {
              const { data: agencyData } = await supabase
                .from("agencies")
                .select("agency_name, name, city")
                .eq("id", id)
                .maybeSingle();

              if (agencyData) {
                resolvedName =
                  (agencyData as any).agency_name ||
                  (agencyData as any).name ||
                  resolvedName;
                resolvedCity = (agencyData as any).city || null;
              }
            } catch (aErr) {}
          }
        } catch (sErr) {}

        setSchoolName(resolvedName);
        if (resolvedCity) setSchoolCity(resolvedCity);
      } catch (e) {
        console.log("School fetch notice, continuing with form:", e);
      }
    };

    fetchSchoolDetails();
  }, [rawSchoolId]);

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!schoolId) {
      alert("غلط داخلہ فارم لنک! براہ کرم درست لنک استعمال کریں۔");
      return;
    }

    if (!formData.student_name.trim() || !formData.father_name.trim() || !formData.phone.trim()) {
      alert("براہ کرم تمام لازمی خانے (طالب علم کا نام، والد کا نام، موبائل نمبر) پر کریں۔");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      const payload = {
        student_name: formData.student_name.trim(),
        father_name: formData.father_name.trim(),
        class: formData.class,
        phone: formData.phone.trim(),
        dob: formData.dob,
        address: formData.address.trim() || "N/A",
        school_id: schoolId,
      };

      // Call API
      const res = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify(payload),
      });

      const resData = await res.json();

      if (!res.ok || !resData.success) {
        throw new Error(resData.error || "درخواست جمع کرنے میں مسئلہ پیش آیا");
      }

      setSubmittedAdmission({
        admission_no: resData.admission_no || resData.application_no || `ADM-2026-001`,
        student_name: formData.student_name.trim(),
        father_name: formData.father_name.trim(),
        class: formData.class,
        phone: formData.phone.trim(),
        school_name: schoolName,
        date: new Date().toLocaleDateString("en-PK"),
      });
    } catch (err: any) {
      console.error("Submission failed:", err);
      setSubmitError(err.message || "Failed to submit admission form");
    } finally {
      setSubmitting(false);
    }
  };

  // If no school_id in URL at all
  if (!isValidLink || !schoolId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-500 mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Invalid Admission Link
          </h2>
          <p className="text-sm text-slate-600">
            Please get the correct online admission link from your school administration.
          </p>
          <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs font-semibold">
            غلط داخلہ فارم لنک! براہ کرم اپنے سکول سے درست داخلہ لنک حاصل کریں۔
          </div>
        </div>

        <ThermalReceiptModal
          isOpen={thermalModalOpen}
          onClose={() => setThermalModalOpen(false)}
          receipt={thermalReceipt}
          schoolId={schoolId}
        />
      </div>
    );
  }

  // Submitted Receipt Screen
  if (submittedAdmission) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 flex items-center justify-center font-sans">
        <div className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-600 mx-auto animate-in zoom-in">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-[11px] font-bold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
              درخواست کامیابی سے موصول ہو گئی
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-2">
              داخلہ فارم جمع ہو گیا ہے
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {submittedAdmission.school_name} آپ کی درخواست کا جائزہ لے کر جلد رابطہ کرے گا۔
            </p>
          </div>

          {/* Admission Slip Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-right space-y-3">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
              <span className="text-xs text-slate-500 font-semibold">درخواست نمبر:</span>
              <span className="font-mono font-black text-base text-indigo-600">
                {submittedAdmission.admission_no}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">طالب علم کا نام:</span>
              <strong className="text-slate-900">{submittedAdmission.student_name}</strong>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">والد کا نام:</span>
              <strong className="text-slate-900">{submittedAdmission.father_name}</strong>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">کلاس:</span>
              <strong className="text-slate-900">{submittedAdmission.class}</strong>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">موبائل نمبر:</span>
              <strong className="text-slate-900 font-mono">{submittedAdmission.phone}</strong>
            </div>

            <div className="flex justify-between items-center text-xs border-t border-slate-200 pt-2">
              <span className="text-slate-500">تاریخ:</span>
              <span className="text-slate-600 font-mono">{submittedAdmission.date}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>رسید پرنٹ کریں (Print)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setThermalReceipt({
                  receiptNo: submittedAdmission.admission_no || getNextSequentialReceiptNo(schoolId),
                  dateTime: formatReceiptDateTime(),
                  schoolName: submittedAdmission.school_name || schoolName,
                  studentName: submittedAdmission.student_name,
                  fatherName: submittedAdmission.father_name,
                  studentClass: submittedAdmission.class,
                  feeMonth: "Admission Fee",
                  amountReceived: 0,
                  discount: 0,
                  remainingDues: 0,
                  status: "pending",
                  receiptType: "admission_fee",
                });
                setThermalModalOpen(true);
              }}
              className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Thermal (58/80mm)</span>
            </button>

            <button
              onClick={() => {
                setSubmittedAdmission(null);
                setFormData({
                  student_name: "",
                  father_name: "",
                  dob: "2019-05-15",
                  class: "1st",
                  phone: "",
                  address: "",
                });
              }}
              className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              ایک اور فارم پر کریں
            </button>
          </div>
        </div>

        <ThermalReceiptModal
          isOpen={thermalModalOpen}
          onClose={() => setThermalModalOpen(false)}
          receipt={thermalReceipt}
          schoolId={schoolId}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-10 px-3 sm:px-6 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* School Header Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm text-center relative overflow-hidden">
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-8 h-8" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                <span>آن لائن داخلہ فارم سیشن 2026-2027</span>
              </span>

              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-2">
                {schoolName}
              </h1>

              {schoolCity && (
                <p className="text-xs text-slate-500 flex items-center justify-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{schoolCity}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {submitError && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Admission Form */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Student Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 text-right">
                طالب علم کا پورا نام (Student Name) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="طالب علم کا نام درج کریں..."
                  value={formData.student_name}
                  onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                  className="w-full pr-10 pl-3 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-none transition-all text-slate-900"
                />
              </div>
            </div>

            {/* Father's Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 text-right">
                والد کا نام (Father Name) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="والد کا نام درج کریں..."
                  value={formData.father_name}
                  onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                  className="w-full pr-10 pl-3 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-none transition-all text-slate-900"
                />
              </div>
            </div>

            {/* Class & Date of Birth Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Class Applying */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 text-right">
                  مطلوبہ کلاس (Class Applying) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="w-full px-3 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-none transition-all text-slate-900"
                >
                  <option value="Playgroup">Playgroup (پلے گروپ)</option>
                  <option value="Nursery">Nursery (نرسری)</option>
                  <option value="Prep">Prep (پریپ)</option>
                  <option value="1st">1st Class (پہلی)</option>
                  <option value="2nd">2nd Class (دوسری)</option>
                  <option value="3rd">3rd Class (تیسری)</option>
                  <option value="4th">4th Class (چوتھی)</option>
                  <option value="5th">5th Class (پانچویں)</option>
                  <option value="6th">6th Class (چھٹی)</option>
                  <option value="7th">7th Class (ساتویں)</option>
                  <option value="8th">8th Class (آٹھویں)</option>
                  <option value="9th">9th Class (نویں)</option>
                  <option value="10th">10th Class (دسویں)</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 text-right">
                  تاریخ پیدائش (Date of Birth)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full pr-10 pl-3 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-none transition-all text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Mobile / WhatsApp Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 text-right">
                موبائل / واٹس ایپ نمبر (Phone / WhatsApp) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  placeholder="03XX-XXXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pr-10 pl-3 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-none transition-all text-slate-900 font-mono"
                />
              </div>
            </div>

            {/* Home Address */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 text-right">
                مکمل پتہ (Residential Address)
              </label>
              <textarea
                rows={2}
                placeholder="محلہ، گلی نمبر، شہر درج کریں..."
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-none transition-all text-slate-900"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-black transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>درخواست جمع ہو رہی ہے...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>داخلہ درخواست جمع کروائیں (Submit)</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function PublicAdmissionFormPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
        </div>
      }
    >
      <AdmissionFormComponent />
    </Suspense>
  );
}
