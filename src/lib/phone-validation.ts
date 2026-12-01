export function isValidPhoneNumber(value: string) {
  const phone = value.trim();

  if (!phone) return false;
  if (!/^\+?[0-9\s().-]+$/.test(phone)) return false;

  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}
