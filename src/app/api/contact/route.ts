import { NextResponse } from "next/server";
import { isValidPhoneNumber } from "@/lib/phone-validation";

const recipient = "mnym71@gmail.com";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const subject = String(body.subject || "Portfolio inquiry").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !phone || !message) {
      return NextResponse.json({ error: "Name, email, phone, and message are required." }, { status: 400 });
    }

    if (!isValidPhoneNumber(phone)) {
      return NextResponse.json({ error: "Please provide a valid phone number." }, { status: 400 });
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
        body: JSON.stringify({ name, email, phone: phone || null, subject: subject || null, message }),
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
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nSubject: ${subject}\n\nMessage:\n${message}`,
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

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact request failed:", error);
    return NextResponse.json({ error: "Could not send your message." }, { status: 500 });
  }
}
