import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, addMonths, isAfter, isBefore, addDays, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string) {
  try {
    const date = parseISO(dateStr);
    return format(date, "dd/MM/yyyy");
  } catch (e) {
    return dateStr;
  }
}

export function getExpiryStatus(dateStr: string) {
  const expiryDate = parseISO(dateStr);
  const now = new Date();
  
  if (isBefore(expiryDate, now)) return 'expired';
  if (isBefore(expiryDate, addDays(now, 3))) return 'near';
  return 'active';
}

export function generateWhatsAppLink(phone: string, message: string) {
  const cleanPhone = phone.replace(/\D/g, "");
  // Ensure it has 55 if not present, though user's format includes +55
  const fullPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
}
