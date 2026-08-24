const express = require('express');

const router = express.Router();

const LIMITS = { name: 80, email: 160, subject: 120, message: 2000 };
// Deliberately permissive: rejecting a valid address is worse than accepting a fake one.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

// Without a verified domain, Resend only allows sending from onboarding@resend.dev,
// and only to the address the Resend account was created with. Once you verify a
// domain, set CONTACT_FROM to something like "Portfolio <hello@yourdomain.com>".
const FROM = process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>';
const TO = process.env.CONTACT_TO || 'suyog2551@gmail.com';

function validate(body) {
  const errors = {};
  const clean = {};

  for (const field of ['name', 'email', 'subject', 'message']) {
    clean[field] = typeof body[field] === 'string' ? body[field].trim() : '';
  }

  if (clean.name.length < 2) errors.name = 'Enter your name';
  else if (clean.name.length > LIMITS.name) errors.name = `Keep this under ${LIMITS.name} characters`;

  if (!clean.email) errors.email = 'Enter your email';
  else if (!EMAIL_PATTERN.test(clean.email)) errors.email = 'That email address is not valid';
  else if (clean.email.length > LIMITS.email) errors.email = 'That email address is too long';

  if (clean.subject.length > LIMITS.subject) errors.subject = `Keep this under ${LIMITS.subject} characters`;

  if (clean.message.length < 10) errors.message = 'Tell me a little more — at least 10 characters';
  else if (clean.message.length > LIMITS.message) errors.message = `Keep this under ${LIMITS.message} characters`;

  // Honeypot: real people never fill a hidden field.
  if (typeof body.company === 'string' && body.company.trim()) errors.company = 'Rejected';

  return { errors, clean, valid: Object.keys(errors).length === 0 };
}

/** Submitted text goes into an HTML email, so it has to be escaped. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmail(entry) {
  const rows = [
    ['From', `${entry.name} <${entry.email}>`],
    ['Subject', entry.subject],
    ['Received', new Date(entry.receivedAt).toUTCString()],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#6b7280;font:13px sans-serif">${label}</td>` +
        `<td style="padding:4px 0;font:13px sans-serif">${escapeHtml(value)}</td></tr>`
    )
    .join('');

  return {
    subject: `Portfolio — ${entry.subject}`,
    html:
      `<div style="max-width:560px"><table>${rows}</table>` +
      `<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0">` +
      `<p style="white-space:pre-wrap;font:14px/1.6 sans-serif">${escapeHtml(entry.message)}</p></div>`,
    text: `From: ${entry.name} <${entry.email}>\nSubject: ${entry.subject}\n\n${entry.message}`,
  };
}

/**
 * Sends through Resend's REST API. Called with fetch rather than the SDK so
 * there is no extra dependency to install or keep in step.
 *
 * Returns false (rather than throwing) when no API key is configured, which is
 * the normal case in local development — the message is logged instead so the
 * form stays usable without credentials.
 */
async function sendEmail(entry) {
  const key = process.env.RESEND_API_KEY;

  if (!key) {
    console.log('\n  RESEND_API_KEY not set — message logged instead of emailed:');
    console.log(`  ${entry.name} <${entry.email}> — ${entry.subject}`);
    console.log(`  ${entry.message}\n`);
    return false;
  }

  const mail = buildEmail(entry);

  const response = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: entry.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 300)}`);
  }

  return true;
}

/**
 * POST /api/contact
 * Validates, then emails the message via Resend.
 *
 * There is no database and nothing is written to disk, which is what lets this
 * run unchanged on a read-only serverless filesystem such as Vercel's.
 */
router.post('/', async (req, res) => {
  const { errors, clean, valid } = validate(req.body || {});

  if (!valid) {
    return res.status(422).json({
      ok: false,
      error: 'Some fields need fixing',
      fields: errors,
    });
  }

  const entry = {
    id: `msg_${Date.now().toString(36)}`,
    ...clean,
    subject: clean.subject || 'No subject',
    receivedAt: new Date().toISOString(),
  };

  try {
    await sendEmail(entry);
  } catch (err) {
    console.error('Could not send message:', err.message);
    return res.status(502).json({
      ok: false,
      error: `Your message could not be sent. Please email ${TO} directly.`,
    });
  }

  res.status(201).json({
    ok: true,
    id: entry.id,
    message: 'Message received. I will get back to you within a day.',
  });
});

/**
 * GET /api/contact
 * Reports whether email delivery is configured. Never echoes message contents.
 */
router.get('/', (_req, res) => {
  res.json({ ok: true, delivery: process.env.RESEND_API_KEY ? 'email' : 'log-only' });
});

module.exports = router;
