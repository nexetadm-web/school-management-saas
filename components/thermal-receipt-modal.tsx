"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Printer,
  Share2,
  Download,
  X,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
} from "lucide-react";
import {
  getThermalPaperSize,
  THERMAL_RECEIPT_FOOTER,
  type ThermalPaperSize,
  type ThermalReceiptData,
} from "@/lib/thermal-receipt";

interface ThermalReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: ThermalReceiptData | null;
  schoolId?: string | number | null;
}

function ReceiptPaperContent({
  receipt,
  paperSize,
}: {
  receipt: ThermalReceiptData;
  paperSize: ThermalPaperSize;
}) {
  const is58 = paperSize === "58mm";
  const discount = Number(receipt.discount || 0);
  const amountReceived = Number(receipt.amountReceived || 0);
  const remainingDues = Math.max(0, Number(receipt.remainingDues || 0));
  const grossAmount = amountReceived + discount;

  const titleMap: Record<NonNullable<ThermalReceiptData["receiptType"]>, { en: string; ur: string }> = {
    fee_payment: { en: "FEE RECEIPT", ur: "فیس وصولی رسید" },
    fee_challan: { en: "FEE CHALLAN", ur: "فیس چالان رسید" },
    admission_fee: { en: "ADMISSION RECEIPT", ur: "داخلہ فیس رسید" },
  };
  const title = titleMap[receipt.receiptType || "fee_payment"];

  return (
    <div
      className="thermal-receipt-paper bg-white text-black mx-auto select-text"
      style={{
        width: is58 ? "58mm" : "80mm",
        maxWidth: is58 ? "58mm" : "80mm",
        padding: is58 ? "2.5mm 2.5mm 3mm 2.5mm" : "3.5mm 3.5mm 4mm 3.5mm",
        boxSizing: "border-box",
        fontFamily: '"Courier New", Courier, ui-monospace, SFMono-Regular, monospace',
        fontSize: is58 ? "10px" : "11.5px",
        lineHeight: 1.35,
        color: "#000000",
        backgroundColor: "#ffffff",
        overflow: "hidden",
        wordBreak: "break-word",
        overflowWrap: "anywhere",
      }}
    >
      {/* School Header (Parent-facing: ONLY school's own details) */}
      <div
        style={{
          textAlign: "center",
          borderBottom: "1px dashed #000",
          paddingBottom: "2mm",
          marginBottom: "2mm",
        }}
      >
        <div
          style={{
            fontWeight: 900,
            fontSize: is58 ? "13px" : "15px",
            textTransform: "uppercase",
            letterSpacing: "0.3px",
            lineHeight: 1.2,
          }}
        >
          {receipt.schoolName || "School"}
        </div>
        {receipt.schoolAddress && (
          <div style={{ fontSize: is58 ? "8.5px" : "9.5px", marginTop: "1px" }}>
            {receipt.schoolAddress}
          </div>
        )}
        {receipt.schoolPhone && (
          <div style={{ fontSize: is58 ? "8.5px" : "9.5px", marginTop: "1px" }}>
            Ph: {receipt.schoolPhone}
          </div>
        )}
        <div
          style={{
            marginTop: "2mm",
            padding: "1mm 0",
            borderTop: "1px solid #000",
            borderBottom: "1px solid #000",
            fontWeight: 800,
            fontSize: is58 ? "10px" : "11px",
          }}
        >
          <div>{title.en}</div>
          <div className="font-urdu" style={{ fontSize: is58 ? "10px" : "11px", fontWeight: 700 }}>
            {title.ur}
          </div>
        </div>
      </div>

      {/* Receipt No & Date/Time */}
      <div
        style={{
          borderBottom: "1px dashed #000",
          paddingBottom: "1.5mm",
          marginBottom: "2mm",
          fontSize: is58 ? "9.5px" : "10.5px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: "4px" }}>
          <span>
            Receipt# / <span className="font-urdu">رسید</span>:
          </span>
          <strong style={{ fontWeight: 800 }}>{receipt.receiptNo}</strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "4px", marginTop: "1px" }}>
          <span>
            Date / <span className="font-urdu">تاریخ</span>:
          </span>
          <span style={{ textAlign: "right" }}>{receipt.dateTime}</span>
        </div>
      </div>

      {/* Student Details */}
      <div
        style={{
          borderBottom: "1px dashed #000",
          paddingBottom: "1.5mm",
          marginBottom: "2mm",
          fontSize: is58 ? "10px" : "11px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: "4px", marginBottom: "1.5px" }}>
          <span>
            Student / <span className="font-urdu">طالب علم</span>:
          </span>
          <strong style={{ textAlign: "right", fontWeight: 800 }}>{receipt.studentName}</strong>
        </div>
        {receipt.fatherName && (
          <div style={{ display: "flex", justifyContent: "space-between", gap: "4px", marginBottom: "1.5px" }}>
            <span>
              Father / <span className="font-urdu">والد</span>:
            </span>
            <span style={{ textAlign: "right" }}>{receipt.fatherName}</span>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", gap: "4px", marginBottom: "1.5px" }}>
          <span>
            Class / <span className="font-urdu">کلاس</span>:
          </span>
          <strong style={{ textAlign: "right" }}>{receipt.studentClass}</strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "4px", marginBottom: "1.5px" }}>
          <span>
            Month / <span className="font-urdu">مہینہ</span>:
          </span>
          <strong style={{ textAlign: "right" }}>{receipt.feeMonth}</strong>
        </div>
        {receipt.paymentMethod && (
          <div style={{ display: "flex", justifyContent: "space-between", gap: "4px" }}>
            <span>
              Mode / <span className="font-urdu">طریقہ</span>:
            </span>
            <span style={{ textAlign: "right", textTransform: "uppercase" }}>
              {receipt.paymentMethod}
            </span>
          </div>
        )}
      </div>

      {/* Amounts */}
      <div
        style={{
          borderBottom: "1px dashed #000",
          paddingBottom: "2mm",
          marginBottom: "2mm",
          fontSize: is58 ? "10px" : "11px",
        }}
      >
        {discount > 0 && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "4px" }}>
              <span>
                Total Fee / <span className="font-urdu">کل فیس</span>:
              </span>
              <span>Rs. {grossAmount.toLocaleString()}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "4px" }}>
              <span>
                Discount / <span className="font-urdu">رعایت</span>:
              </span>
              <span>-Rs. {discount.toLocaleString()}</span>
            </div>
          </>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "4px",
            marginTop: discount > 0 ? "1.5mm" : "0",
            padding: "1.5mm 0",
            borderTop: discount > 0 ? "1px solid #000" : "none",
            borderBottom: "1px solid #000",
            fontWeight: 900,
            fontSize: is58 ? "11.5px" : "13px",
          }}
        >
          <span>
            {receipt.receiptType === "fee_challan" ? "Payable" : "Received"} /{" "}
            <span className="font-urdu">
              {receipt.receiptType === "fee_challan" ? "واجب الادا" : "وصول شدہ"}
            </span>
          </span>
          <span>Rs. {amountReceived.toLocaleString()}</span>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "4px",
            marginTop: "1.5mm",
            fontWeight: 700,
          }}
        >
          <span>
            Remaining Dues / <span className="font-urdu">بقایا جات</span>:
          </span>
          <span>Rs. {remainingDues.toLocaleString()}</span>
        </div>
      </div>

      {/* Status Stamp */}
      <div style={{ textAlign: "center", marginBottom: "2mm" }}>
        <span
          style={{
            display: "inline-block",
            border: "1.5px solid #000",
            padding: "0.5mm 3mm",
            fontWeight: 900,
            fontSize: is58 ? "10px" : "11px",
            letterSpacing: "1px",
          }}
        >
          {receipt.status === "unpaid" || receipt.status === "pending"
            ? "UNPAID / واجب الادا"
            : "PAID / ادا شدہ"}
        </span>
      </div>

      {/* Footer */}
      <div
        style={{
          textAlign: "center",
          borderTop: "1px dashed #000",
          paddingTop: "1.5mm",
          fontSize: is58 ? "8.5px" : "9.5px",
          lineHeight: 1.3,
        }}
      >
        <div style={{ fontWeight: 700 }}>
          Thank You! / <span className="font-urdu">شکریہ</span>
        </div>
        <div style={{ marginTop: "1mm", fontWeight: 700, fontSize: is58 ? "8px" : "9px" }}>
          {THERMAL_RECEIPT_FOOTER}
        </div>
      </div>
    </div>
  );
}

export function ThermalReceiptModal({
  isOpen,
  onClose,
  receipt,
  schoolId,
}: ThermalReceiptModalProps) {
  const [paperSize, setPaperSize] = useState<ThermalPaperSize>("58mm");
  const [busy, setBusy] = useState<"image" | "pdf" | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setPaperSize(getThermalPaperSize(schoolId));
      setStatusMsg(null);
    }
  }, [isOpen, schoolId]);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<ThermalPaperSize>;
      if (custom.detail === "58mm" || custom.detail === "80mm") {
        setPaperSize(custom.detail);
      }
    };
    window.addEventListener("oa-thermal-size-changed", handler);
    return () => window.removeEventListener("oa-thermal-size-changed", handler);
  }, []);

  if (!isOpen || !receipt) return null;

  const handlePrint = () => {
    const sizeClass = paperSize === "80mm" ? "thermal-80mm" : "thermal-58mm";
    const styleEl = document.createElement("style");
    styleEl.id = "thermal-print-page-style";
    styleEl.innerHTML = `@media print { @page { size: ${paperSize} auto; margin: 0; } }`;
    document.head.appendChild(styleEl);
    document.body.classList.add("printing-thermal-receipt", sizeClass);

    const cleanup = () => {
      document.body.classList.remove("printing-thermal-receipt", "thermal-58mm", "thermal-80mm");
      const existing = document.getElementById("thermal-print-page-style");
      if (existing) existing.remove();
      window.removeEventListener("afterprint", cleanup);
    };

    window.addEventListener("afterprint", cleanup);
    // Fallback cleanup in case afterprint does not fire on some mobile browsers
    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1500);
    }, 60);
  };

  const captureReceiptCanvas = async () => {
    if (!previewRef.current) throw new Error("Receipt preview not ready");
    const target = previewRef.current.querySelector(".thermal-receipt-paper") as HTMLElement | null;
    if (!target) throw new Error("Receipt element not found");
    return html2canvas(target, {
      scale: 3,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
    });
  };

  const handleShareOrDownloadImage = async () => {
    try {
      setBusy("image");
      setStatusMsg(null);
      const canvas = await captureReceiptCanvas();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png", 1.0)
      );
      if (!blob) throw new Error("Failed to generate receipt image");

      const fileName = `${receipt.receiptNo || "receipt"}_${paperSize}.png`;
      const file = new File([blob], fileName, { type: "image/png" });

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        try {
          await navigator.share({
            files: [file],
            title: `${receipt.schoolName} - ${receipt.receiptNo}`,
            text: `Receipt ${receipt.receiptNo} for ${receipt.studentName}`,
          });
          setStatusMsg("Shared! Select RawBT or Bluetooth Printer app.");
          return;
        } catch (shareErr: any) {
          if (shareErr?.name === "AbortError") return;
          // Fall through to download if share failed
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg("Receipt PNG saved (open in RawBT / Bluetooth printer).");
    } catch (err: any) {
      setStatusMsg(err?.message || "Could not export receipt image.");
    } finally {
      setBusy(null);
    }
  };

  const handleShareOrDownloadPdf = async () => {
    try {
      setBusy("pdf");
      setStatusMsg(null);
      const canvas = await captureReceiptCanvas();
      const imgData = canvas.toDataURL("image/png");
      const widthMm = paperSize === "80mm" ? 80 : 58;
      const heightMm = Math.max(40, (canvas.height * widthMm) / canvas.width);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [widthMm, heightMm],
      });
      pdf.addImage(imgData, "PNG", 0, 0, widthMm, heightMm);

      const fileName = `${receipt.receiptNo || "receipt"}_${paperSize}.pdf`;
      const pdfBlob = pdf.output("blob");
      const file = new File([pdfBlob], fileName, { type: "application/pdf" });

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        try {
          await navigator.share({
            files: [file],
            title: `${receipt.schoolName} - ${receipt.receiptNo}`,
          });
          setStatusMsg("PDF shared!");
          return;
        } catch (shareErr: any) {
          if (shareErr?.name === "AbortError") return;
        }
      }

      pdf.save(fileName);
      setStatusMsg("Thermal PDF downloaded!");
    } catch (err: any) {
      setStatusMsg(err?.message || "Could not generate thermal PDF.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      {/* Screen Modal */}
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 no-print">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[92vh] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Printer className="w-4 h-4 text-indigo-600" />
                Thermal Receipt Preview
              </h3>
              <p className="text-[11px] text-slate-500">
                تھرمل رسید پرنٹ / شیئر (58mm &amp; 80mm)
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Size Switcher */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPaperSize("58mm")}
                  className={`px-2 py-1 rounded-md transition cursor-pointer ${
                    paperSize === "58mm"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  58mm
                </button>
                <button
                  type="button"
                  onClick={() => setPaperSize("80mm")}
                  className={`px-2 py-1 rounded-md transition cursor-pointer ${
                    paperSize === "80mm"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  80mm
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Receipt Paper Preview Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-100 flex justify-center items-start">
            <div
              ref={previewRef}
              className="shadow-md border border-slate-300 bg-white"
            >
              <ReceiptPaperContent receipt={receipt} paperSize={paperSize} />
            </div>
          </div>

          {/* Status message */}
          {statusMsg && (
            <div className="px-4 py-2 bg-emerald-50 border-t border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="p-3 sm:p-4 border-t border-slate-200 bg-white space-y-2">
            <button
              type="button"
              onClick={handlePrint}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt ({paperSize}) / پرنٹ کریں</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleShareOrDownloadImage}
                disabled={busy !== null}
                className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
              >
                {busy === "image" ? (
                  <span>Generating...</span>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>RawBT / Image</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareOrDownloadPdf}
                disabled={busy !== null}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
              >
                {busy === "pdf" ? (
                  <span>Generating...</span>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <FileText className="w-3.5 h-3.5" />
                    <span>Share / PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Print Portal directly under document.body */}
      {mounted &&
        createPortal(
          <div id="thermal-receipt-print-root" className="hidden print:block">
            <ReceiptPaperContent receipt={receipt} paperSize={paperSize} />
          </div>,
          document.body
        )}
    </>
  );
}
