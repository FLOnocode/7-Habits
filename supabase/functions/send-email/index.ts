/*
# Resend email sending edge function

Sends transactional emails (welcome, badge congratulations) through Resend
using the RESEND_API_KEY secret. Logs every attempt in the email_log table.
*/

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

import { createClient } from "npm:@supabase/supabase-js@2.47.10";

interface EmailRequest {
  type: "welcome" | "badge_congrats";
  to: string;
  userName?: string;
  badgeName?: string;
  badgeDescription?: string;
  locale?: "en" | "fr";
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Missing authorization" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return json({ error: "Unauthorized" }, 401);
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) {
      return json({ error: "Email service not configured" }, 503);
    }

    const body: EmailRequest = await req.json();
    const locale = body.locale === "fr" ? "fr" : "en";
    const name = body.userName?.trim() || "there";

    let subject: string;
    let html: string;

    if (body.type === "welcome") {
      subject =
        locale === "fr"
          ? "Bienvenue dans votre appli 7 habitudes !"
          : "Welcome to your 7 habits app!";
      html = `
        <h2>${locale === "fr" ? `Bienvenue ${name} !` : `Welcome ${name}!`}</h2>
        <p>${
          locale === "fr"
            ? "Votre compte est prêt. Créez vos habitudes, suivez vos progrès et débloquez des badges au fil de vos réussites."
            : "Your account is ready. Create your habits, track your progress and unlock badges as you achieve your goals."
        }</p>
        <p>${
          locale === "fr"
            ? "À vous de jouer, une habitude à la fois."
            : "Have fun, one habit at a time."
        }</p>
      `;
    } else if (body.type === "badge_congrats") {
      if (!body.badgeName) {
        return json({ error: "badgeName is required" }, 400);
      }
      subject =
        locale === "fr"
          ? `Nouveau badge débloqué : ${body.badgeName}`
          : `New badge unlocked: ${body.badgeName}`;
      html = `
        <h2>${
          locale === "fr"
            ? `Bravo ${name}, vous avez débloqué un nouveau badge !`
            : `Congrats ${name}, you unlocked a new badge!`
        }</h2>
        <p><strong>${body.badgeName}</strong></p>
        ${
          body.badgeDescription
            ? `<p>${body.badgeDescription}</p>`
            : ""
        }
        <p>${
          locale === "fr"
            ? "Continuez comme ça, vos efforts paient."
            : "Keep it up, your effort is paying off."
        }</p>
      `;
    } else {
      return json({ error: "Unknown email type" }, 400);
    }

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "7 Habits <onboarding@resend.dev>",
        to: [body.to],
        subject,
        html,
      }),
    });

    const resendResult = await resendResponse.json().catch(() => null);
    const status = resendResponse.ok ? "sent" : "failed";
    const errorText = resendResponse.ok ? null : JSON.stringify(resendResult);

    await supabase.from("email_log").insert({
      email_type: body.type,
      recipient_email: body.to,
      subject,
      status,
    });

    if (!resendResponse.ok) {
      return json({ error: "Email failed to send" }, 502);
    }

    return json({ sent: true, subject });
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : "Internal error" },
      500,
    );
  }
});
