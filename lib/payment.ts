export const PAYMENT_METHODS = ["ewallet", "transfer_bank", "cod", "qris"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const EWALLET_PROVIDERS = ["dana", "ovo", "gopay", "shopeepay"] as const;
export type EwalletProvider = (typeof EWALLET_PROVIDERS)[number];

export const PAYMENT_STATUSES = ["unpaid", "needs_review", "verified", "rejected", "cod"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type PaymentVerificationInput = {
  paymentMethod: PaymentMethod;
  paymentProvider: string;
  orderTotal: number;
  paidAmount: number;
  reference: string;
  payerName: string;
  proofUrl: string;
  paidToNumber: string;
  paidToName: string;
  expectedToNumber: string;
  expectedToName: string;
};

export type PaymentVerificationResult = {
  score: number;
  result: "likely_paid" | "likely_unpaid";
  paymentStatus: PaymentStatus;
  notes: string;
};

const hasValidUrl = (value: string) => /^https?:\/\//i.test(value) || /^\//.test(value);

const isReferenceValid = (value: string) => /^[A-Za-z0-9\-]{6,40}$/.test(value);

const normalizeMoney = (value: number) => Math.max(0, Math.round(Number(value || 0)));
const normalizeDigits = (value: string) => (value || "").replace(/\D/g, "");
const normalizeText = (value: string) => (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

export function getPaymentStatusByMethod(method: PaymentMethod): PaymentStatus {
  return method === "cod" ? "cod" : "unpaid";
}

export function verifyPaymentByRules(input: PaymentVerificationInput): PaymentVerificationResult {
  const orderTotal = normalizeMoney(input.orderTotal);
  const paidAmount = normalizeMoney(input.paidAmount);
  const reference = (input.reference || "").trim();
  const payerName = (input.payerName || "").trim();
  const paymentProvider = (input.paymentProvider || "").trim().toLowerCase();
  const proofUrl = (input.proofUrl || "").trim();
  const paidToNumber = normalizeDigits(input.paidToNumber || "");
  const expectedToNumber = normalizeDigits(input.expectedToNumber || "");
  const paidToName = normalizeText(input.paidToName || "");
  const expectedToName = normalizeText(input.expectedToName || "");

  if (input.paymentMethod === "cod") {
    return {
      score: 100,
      result: "likely_paid",
      paymentStatus: "cod",
      notes: "Metode COD diverifikasi saat barang diterima.",
    };
  }

  let score = 0;
  const notes: string[] = [];

  if (orderTotal > 0 && paidAmount === orderTotal) {
    score += 45;
    notes.push("Nominal pembayaran sama dengan total order.");
  } else if (orderTotal > 0 && paidAmount >= orderTotal * 0.95 && paidAmount <= orderTotal * 1.05) {
    score += 25;
    notes.push("Nominal pembayaran mendekati total order.");
  } else {
    score -= 20;
    notes.push("Nominal pembayaran tidak sesuai total order.");
  }

  if (isReferenceValid(reference)) {
    score += 20;
    notes.push("Format referensi transaksi valid.");
  } else {
    score -= 10;
    notes.push("Referensi transaksi tidak valid.");
  }

  if (payerName.length >= 3) {
    score += 10;
    notes.push("Nama pengirim terisi.");
  }

  if (input.paymentMethod === "ewallet") {
    if (EWALLET_PROVIDERS.includes(paymentProvider as EwalletProvider)) {
      score += 10;
      notes.push("Provider e-wallet dikenali.");
    } else {
      score -= 10;
      notes.push("Provider e-wallet tidak dikenali.");
    }
  } else if (input.paymentMethod === "qris" || input.paymentMethod === "transfer_bank") {
    if (paymentProvider.length >= 2) {
      score += 5;
      notes.push("Sumber pembayaran terisi.");
    }
  }

  if (hasValidUrl(proofUrl)) {
    score += 10;
    notes.push("Bukti pembayaran tersedia.");
  }

  if (expectedToNumber) {
    if (paidToNumber && paidToNumber === expectedToNumber) {
      score += 20;
      notes.push("Nomor tujuan pembayaran cocok dengan akun admin.");
    } else if (
      paidToNumber &&
      expectedToNumber.length >= 4 &&
      paidToNumber.endsWith(expectedToNumber.slice(-4))
    ) {
      score += 8;
      notes.push("Nomor tujuan pembayaran sebagian cocok.");
    } else {
      score -= 25;
      notes.push("Nomor tujuan pembayaran tidak cocok dengan akun admin.");
    }
  }

  if (expectedToName) {
    if (paidToName && paidToName === expectedToName) {
      score += 15;
      notes.push("Nama tujuan pembayaran cocok dengan akun admin.");
    } else if (
      paidToName &&
      (paidToName.includes(expectedToName) || expectedToName.includes(paidToName))
    ) {
      score += 7;
      notes.push("Nama tujuan pembayaran sebagian cocok.");
    } else {
      score -= 15;
      notes.push("Nama tujuan pembayaran tidak cocok dengan akun admin.");
    }
  }

  const safeScore = Math.max(0, Math.min(100, score));

  if (safeScore >= 85) {
    return {
      score: safeScore,
      result: "likely_paid",
      paymentStatus: "verified",
      notes: notes.join(" "),
    };
  }

  if (safeScore >= 60) {
    return {
      score: safeScore,
      result: "likely_paid",
      paymentStatus: "needs_review",
      notes: notes.join(" "),
    };
  }

  return {
    score: safeScore,
    result: "likely_unpaid",
    paymentStatus: "unpaid",
    notes: notes.join(" "),
  };
}

export function isValidPaymentMethod(value: string): value is PaymentMethod {
  return PAYMENT_METHODS.includes(value as PaymentMethod);
}

export function normalizePaymentProvider(paymentMethod: PaymentMethod, provider: string): string {
  const normalized = (provider || "").trim().toLowerCase();
  if (paymentMethod === "ewallet") {
    return EWALLET_PROVIDERS.includes(normalized as EwalletProvider) ? normalized : "";
  }
  if (paymentMethod === "cod") return "cod";
  return normalized;
}
