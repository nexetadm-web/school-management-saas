export type ThermalPaperSize = "58mm" | "80mm";

export interface ThermalReceiptData {
  receiptNo: string;
  dateTime: string;
  schoolName: string;
  schoolAddress?: string;
  schoolPhone?: string;
  schoolLogo?: string | null;
  studentName: string;
  fatherName?: string;
  studentClass: string;
  feeMonth: string;
  amountReceived: number;
  discount?: number;
  remainingDues: number;
  paymentMethod?: string;
  status?: "paid" | "unpaid" | "pending";
  receiptType?: "fee_payment" | "fee_challan" | "admission_fee";
  notes?: string;
}

const PAPER_SIZE_KEY_PREFIX = "oa_thermal_paper_size_";
const RECEIPT_SEQ_KEY_PREFIX = "oa_receipt_seq_";
const ISSUED_RECEIPTS_KEY_PREFIX = "oa_issued_receipts_";

export function getThermalPaperSize(schoolId?: string | number | null): ThermalPaperSize {
  if (typeof window === "undefined") return "58mm";
  try {
    const key = `${PAPER_SIZE_KEY_PREFIX}${schoolId || "default"}`;
    const val = localStorage.getItem(key);
    if (val === "80mm") return "80mm";
    if (val === "58mm") return "58mm";
    // Fallback to default key
    const fallback = localStorage.getItem(`${PAPER_SIZE_KEY_PREFIX}default`);
    if (fallback === "80mm") return "80mm";
  } catch {}
  return "58mm";
}

export function setThermalPaperSize(
  size: ThermalPaperSize,
  schoolId?: string | number | null
): void {
  if (typeof window === "undefined") return;
  try {
    const safeSize: ThermalPaperSize = size === "80mm" ? "80mm" : "58mm";
    localStorage.setItem(`${PAPER_SIZE_KEY_PREFIX}${schoolId || "default"}`, safeSize);
    localStorage.setItem(`${PAPER_SIZE_KEY_PREFIX}default`, safeSize);
    window.dispatchEvent(new CustomEvent("oa-thermal-size-changed", { detail: safeSize }));
  } catch {}
}

/**
 * Extracts numeric suffix from receipt numbers like RCP-00012, REC-1042, #15, etc.
 */
function extractNumericSuffix(receiptNo?: string | null): number {
  if (!receiptNo) return 0;
  const match = String(receiptNo).match(/(\d+)$/);
  if (!match) return 0;
  const num = parseInt(match[1], 10);
  // Ignore timestamp-like 6+ digit numbers if they look like Date.now().slice(-6) (> 900000) unless small
  if (isNaN(num) || num > 99999) return 0;
  return num;
}

/**
 * Generates an auto-sequential, never-duplicate receipt number per school.
 */
export function getNextSequentialReceiptNo(
  schoolId?: string | number | null,
  existingReceipts?: Array<{ receipt_no?: string | null }>
): string {
  const sid = String(schoolId || "default");
  let maxExisting = 0;

  if (existingReceipts && existingReceipts.length > 0) {
    for (const item of existingReceipts) {
      const n = extractNumericSuffix(item.receipt_no);
      if (n > maxExisting) maxExisting = n;
    }
  }

  let storedSeq = 0;
  let issuedSet = new Set<string>();
  const seqKey = `${RECEIPT_SEQ_KEY_PREFIX}${sid}`;
  const issuedKey = `${ISSUED_RECEIPTS_KEY_PREFIX}${sid}`;

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(seqKey);
      if (raw) {
        const parsed = parseInt(raw, 10);
        if (!isNaN(parsed)) storedSeq = parsed;
      }
      const issuedRaw = localStorage.getItem(issuedKey);
      if (issuedRaw) {
        const arr = JSON.parse(issuedRaw);
        if (Array.isArray(arr)) issuedSet = new Set(arr.map(String));
      }
    } catch {}
  }

  let nextNum = Math.max(storedSeq, maxExisting) + 1;
  let candidate = `RCP-${String(nextNum).padStart(5, "0")}`;

  // Guarantee never duplicate against both existingReceipts and issuedSet
  const existingSet = new Set(
    (existingReceipts || []).map((r) => String(r.receipt_no || "").trim()).filter(Boolean)
  );
  while (existingSet.has(candidate) || issuedSet.has(candidate)) {
    nextNum += 1;
    candidate = `RCP-${String(nextNum).padStart(5, "0")}`;
  }

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(seqKey, String(nextNum));
      issuedSet.add(candidate);
      // Keep last 500 issued numbers to avoid unbounded localStorage growth
      const trimmed = Array.from(issuedSet).slice(-500);
      localStorage.setItem(issuedKey, JSON.stringify(trimmed));
    } catch {}
  }

  return candidate;
}

export function formatReceiptDateTime(dateInput?: string | Date | null): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) {
    return new Date().toLocaleString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
  return d.toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export const THERMAL_RECEIPT_FOOTER = "Developed by Naveed Bhatti 03400072030";
