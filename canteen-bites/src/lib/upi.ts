// UPI Payment Link Generator
// This generates standard UPI deep links that work with GPay, PhonePe, Paytm, etc.

interface UPIPaymentParams {
  merchantUPI: string;
  merchantName: string;
  amount: number;
  transactionNote: string;
  transactionRef?: string;
}

export const generateUPILink = ({
  merchantUPI,
  merchantName,
  amount,
  transactionNote,
  transactionRef,
}: UPIPaymentParams): string => {
  const params = new URLSearchParams({
    pa: merchantUPI,
    pn: merchantName,
    am: amount.toFixed(2),
    cu: "INR",
    tn: transactionNote,
  });

  if (transactionRef) {
    params.append("tr", transactionRef);
  }

  return `upi://pay?${params.toString()}`;
};

// Google Pay specific intent for Android
export const generateGPayLink = (params: UPIPaymentParams): string => {
  const baseLink = generateUPILink(params);
  return baseLink.replace("upi://", "gpay://upi/");
};

// Check if running on mobile device
export const isMobileDevice = (): boolean => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

// Default merchant details (can be configured via environment)
export const MERCHANT_CONFIG = {
  upiId: "canteen@upi", // Replace with actual merchant UPI ID
  name: "College Canteen",
};
