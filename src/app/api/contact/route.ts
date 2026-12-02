import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { contactSchema, type ContactErrorCode } from "@/lib/contact-schema";

const TO_EMAIL = "jairo.front.dev@gmail.com";
const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL ?? "Portafolio <onboarding@resend.dev>";

function errorResponse(
  error: ContactErrorCode,
  status: number,
  extra?: {
    issues: {
      name?: string[] | undefined;
      email?: string[] | undefined;
      message?: string[] | undefined;
      company?: string[] | undefined;
    };
  },
) {
  return NextResponse.json({ ok: false, error, ...extra }, { status });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("invalid_body", 400);
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("validation", 422, {
      issues: z.flattenError(parsed.error).fieldErrors,
    });
  }

  // Honeypot caught a bot
  if (parsed.data.company) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const { name, email, message } = parsed.data;
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    // Mock-mode: log and return ok in development. In production, fail loud.
    if (process.env.NODE_ENV !== "production") {
      console.log("[contact] RESEND_API_KEY missing — mock send", {
        name,
        email,
        message,
      });
      return NextResponse.json({ ok: true, mock: true });
    }
    return errorResponse("not_configured", 503);
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      replyTo: email,
      subject: `Nuevo contacto desde el portafolio — ${name}`,
      text: `De: ${name} <${email}>\n\n${message}`,
      html: `
        <div style="font-family: system-ui, sans-serif; line-height: 1.6;">
          <h2 style="margin: 0 0 16px;">Nuevo mensaje desde el portafolio</h2>
          <p><strong>De:</strong> ${name} &lt;${email}&gt;</p>
          <div style="white-space: pre-wrap; padding: 16px; border-left: 3px solid #60a5fa; background: #f8fafc; color: #0f172a;">
            ${message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("[contact] Resend error", error);
      return errorResponse("send_failed", 502);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] unexpected error", err);
    return errorResponse("unexpected", 500);
  }
}
