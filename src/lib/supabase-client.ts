export async function submitContactMessage(payload: {
  name: string;
  email: string;
  phone?: string;
  turnstileToken?: string;
  subject?: string;
  message: string;
}) {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || "Could not send your message.");
}
