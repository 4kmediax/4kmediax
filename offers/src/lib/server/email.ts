import "server-only";
import { Resend } from "resend";
import { campaign, company, siteUrl } from "@/config/campaign";
import { env } from "./env";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const layout = (title: string, body: string) => `<!DOCTYPE html>
<html lang="en"><body style="margin:0;padding:24px 12px;background:#10161e;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#10161e;border:1px solid #2a323b;border-radius:14px;overflow:hidden">
<div style="padding:24px 32px;border-bottom:2px solid #e1d537">
<img src="${siteUrl}/brand/4kmedia-logo.png" width="40" height="40" alt="" style="vertical-align:middle;border-radius:8px">
<span style="margin-left:10px;color:#fff;font-size:20px;font-weight:700;vertical-align:middle">4KMEDIA</span></div>
<div style="padding:32px;color:#cbd2d9;font-size:15px;line-height:1.6"><h1 style="margin:0 0 16px;color:#fff;font-size:21px">${title}</h1>${body}</div>
<div style="padding:20px 32px;border-top:1px solid #2a323b;color:#94a3b8;font-size:12px">${company.name} · <a href="${company.website}" style="color:#e1d537">4kmedia.in</a> · ${company.email}</div>
</div></body></html>`;

export const emailConfigured = Boolean(env.resendKey);

export async function sendSubmissionEmails(a: { reference: string; fullName: string; email: string; businessName: string; id: string }) {
  if (!env.resendKey) return;
  const resend = new Resend(env.resendKey);
  const from = env.emailFrom.includes("<") ? env.emailFrom : `4KMEDIA <${env.emailFrom}>`;
  const ref = `<p style="margin:20px 0;padding:16px;background:#10161e;border-radius:10px;color:#e1d537;font-size:22px;font-weight:700;letter-spacing:1px">${a.reference}</p>`;
  const results = await Promise.allSettled([
    resend.emails.send({
      from, to: [a.email], replyTo: env.emailTo,
      subject: `Application received: ${a.reference}`,
      html: layout("We have your application", `<p>Hello ${esc(a.fullName)},</p>
<p>Thank you for applying to the ${campaign.name} on behalf of ${esc(a.businessName)}. Your reference number is:</p>${ref}
<p>Our team reviews every submission. If your business is shortlisted, we will contact you for verification and a short consultation.</p>
<p>Applying does not guarantee selection, and we will never ask you to pay to be selected.</p>`),
    }),
    resend.emails.send({
      from, to: [env.emailTo],
      subject: `New application ${a.reference}`,
      html: layout("New application", `<p>${esc(a.businessName)} has applied to the ${campaign.name}.</p>${ref}
<p><a href="${siteUrl}/admin/applications/${a.id}" style="color:#e1d537">Open it in the admin area</a></p>`),
    }),
  ]);
  for (const r of results) {
    const error = r.status === "rejected" ? r.reason : r.value.error;
    if (error) console.error(`Email for ${a.reference} failed`, error);
  }
}
