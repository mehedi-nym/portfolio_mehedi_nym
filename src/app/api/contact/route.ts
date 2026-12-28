import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isValidPhoneNumber } from "@/lib/phone-validation";

const recipient = "mnym71@gmail.com";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const turnstileToken = String(body.turnstileToken || "").trim();
    const subject = String(body.subject || "Portfolio inquiry").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !phone) {
      return NextResponse.json({ error: "Name, email, and phone are required." }, { status: 400 });
    }

    if (!isValidPhoneNumber(phone)) {
      return NextResponse.json({ error: "Please provide a valid phone number." }, { status: 400 });
    }

    const cookieStore = await cookies();
    const submissionCount = Number(cookieStore.get("contact_submission_count")?.value || 0);
    const captchaConfigured = Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

    if (captchaConfigured && submissionCount >= 1) {
      if (!turnstileToken) {
        return NextResponse.json({ error: "captcha_required" }, { status: 403 });
      }

      const captchaResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: process.env.TURNSTILE_SECRET_KEY as string,
          response: turnstileToken,
        }),
      });
      const captchaResult = await captchaResponse.json();

      if (!captchaResult.success) {
        return NextResponse.json({ error: "Please complete the CAPTCHA check." }, { status: 403 });
      }
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Contact service is not configured." }, { status: 503 });
    }

    const supabaseResponse = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/contact_messages`,
      {
        method: "POST",
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, phone: phone || null, subject: subject || null, message: message || null }),
      }
    );

    if (!supabaseResponse.ok) {
      console.error("Contact database insert failed:", await supabaseResponse.text());
      return NextResponse.json({ error: "Could not save your message." }, { status: 500 });
    }

    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
      return NextResponse.json({ error: "Email service is not configured." }, { status: 503 });
    }

    const emailPayload = {
      from: process.env.EMAIL_FROM,
      to: [recipient],
      reply_to: email,
      subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nSubject: ${subject}\n\nMessage:\n${message || "No message was included."}`,
    };

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
    });

    if (!emailResponse.ok) {
      console.error("Contact email failed:", await emailResponse.text());
      return NextResponse.json({ error: "Message saved, but email delivery failed." }, { status: 502 });
    }

    const acknowledgementResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [email],
        reply_to: recipient,
        subject: "We received your message",
        text: `Hi ${name},\n\nThank you for reaching out through my portfolio. Your query has been received successfully. I will review it and get back to you shortly.\n\nBest regards,\nMehedi Hasan Nayem`,
      }),
    });

    if (!acknowledgementResponse.ok) {
      console.error("Acknowledgement email failed:", await acknowledgementResponse.text());
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set("contact_submission_count", String(Math.min(submissionCount + 1, 10)), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (error) {
    console.error("Contact request failed:", error);
    return NextResponse.json({ error: "Could not send your message." }, { status: 500 });
  }
}
