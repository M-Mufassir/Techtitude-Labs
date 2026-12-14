import nodemailer from 'nodemailer';
import { ACADEMY_BANNER, STUDIO_BANNER, FOOTER_LOGO } from './_images.js';

// Accent colours: blue for Academy, purple for Development.
const THEMES = {
  academy: { brand: '#1482b8', deep: '#0b2545', tint: '#f1f8fe', line: '#d3e5f6', icon: '&#128203;', banner: ACADEMY_BANNER },
  studio: { brand: '#6a1fb1', deep: '#2b0a4a', tint: '#f8f2fd', line: '#e6d8f3', icon: '&#128188;', banner: STUDIO_BANNER },
};
type Theme = typeof THEMES.academy;

const FONT = "font-family: 'Segoe UI', Helvetica, Arial, sans-serif;";

const LABELS: Record<string, string> = {
  inquiry: 'Subject',
  intake: 'Preferred intake',
  stacks: 'Tech stack',
  details: 'Project requirements',
};

/** Form values are typed by visitors, so they are never put into the mail as HTML. */
const escapeHtml = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const multiline = (value: unknown) => escapeHtml(value).replace(/\r?\n/g, '<br>');

const label = (key: string) => escapeHtml(LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1));

/** A list of label and value rows. */
const detailRows = (theme: Theme, rows: [string, unknown][]) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
    ${rows.map(([name, value], index) => {
      const line = index < rows.length - 1 ? `border-bottom: 1px solid ${theme.line};` : '';
      return `
      <tr>
        <td valign="top" width="36%" style="${FONT} padding: 11px 10px 11px 0; ${line} font-size: 13px; color: #5d6478;">${name}</td>
        <td valign="top" style="${FONT} padding: 11px 0; ${line} font-size: 14px; font-weight: 600; color: #14172b; word-break: break-word;">${multiline(value) || '-'}</td>
      </tr>`;
    }).join('')}
  </table>`;

/** The tinted summary card with its icon and title. */
const card = (theme: Theme, title: string, content: string) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 8px 0 24px; background-color: ${theme.tint}; border: 1px solid ${theme.line}; border-radius: 12px;">
    <tr>
      <td style="padding: 18px 20px 14px;">
        <div style="${FONT} font-size: 16px; font-weight: 700; color: ${theme.deep}; margin-bottom: 8px;">${theme.icon}&nbsp; ${title}</div>
        ${content}
      </td>
    </tr>
  </table>`;

/** A white box inside the card, for text the visitor wrote. */
const note = (theme: Theme, title: string, text: unknown) => `
  <div style="${FONT} margin: 10px 0 4px; padding: 14px 16px; background-color: #ffffff; border: 1px solid ${theme.line}; border-radius: 10px;">
    <div style="font-size: 14px; font-weight: 700; color: ${theme.deep}; margin-bottom: 4px;">${title}</div>
    <div style="font-size: 14px; line-height: 1.7; color: #3d4054; word-break: break-word;">${multiline(text)}</div>
  </div>`;

const paragraph = (text: string) =>
  `<p style="${FONT} margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #262a3d;">${text}</p>`;

const button = (theme: Theme, href: string, text: string) => `
  <div style="margin: 0 0 22px;">
    <a href="${href}" style="${FONT} display: inline-block; background-color: ${theme.brand}; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 24px; border-radius: 999px;">${text} &rarr;</a>
  </div>`;

// The pictures travel inside the mail, so they show without loading anything from the website.
const banner = (theme: Theme) => ({ filename: 'banner.jpg', content: theme.banner, encoding: 'base64', cid: 'techtitude-banner' });
const LOGO = { filename: 'techtitude-labs.png', content: FOOTER_LOGO, encoding: 'base64', cid: 'techtitude-logo' };

interface Mail {
  division: string;
  kind: string;
  heading: string;
  badge: string;
  preview: string;
  body: string;
}

/** The frame shared by every mail: title bar, picture banner, content and footer. */
const layout = (theme: Theme, { division, kind, heading, badge, preview, body }: Mail) => `
<div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f5f9;">
  <tr>
    <td align="center" style="padding: 28px 10px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border: 1px solid #e1e5ee; border-radius: 14px;">
        <tr>
          <td align="center" style="${FONT} padding: 16px 20px 4px; font-size: 14px; line-height: 1.5; font-weight: 700; text-transform: uppercase;">
            <span style="color: ${theme.brand};">${division}</span><br>
            <span style="color: ${theme.deep};">${kind}</span>
          </td>
        </tr>
        <tr>
          <td>
            <img src="cid:techtitude-banner" width="600" alt="TechTitude Labs" style="display: block; border: 0; width: 100%; height: auto;">
          </td>
        </tr>
        <tr>
          <td style="padding: 22px 26px 8px;">
            <div style="${FONT} font-size: 13px; font-weight: 700; text-transform: uppercase; color: ${theme.brand};">${division}</div>
            <div style="${FONT} margin: 2px 0 10px; font-size: 26px; line-height: 1.3; font-weight: 700; color: ${theme.deep};">${heading}</div>
            <div style="${FONT} display: inline-block; margin-bottom: 20px; padding: 6px 13px; background-color: ${theme.tint}; border: 1px solid ${theme.line}; border-radius: 999px; font-size: 12px; color: ${theme.deep};">${badge}</div>
            ${body}
          </td>
        </tr>
        <tr>
          <td style="padding: 0 14px 14px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f6fa; border-radius: 10px;">
              <tr>
                <td align="center" style="${FONT} padding: 18px 16px; font-size: 12px; line-height: 1.7; color: #6b7185;">
                  <img src="cid:techtitude-logo" width="120" alt="TechTitude Labs" style="display: block; margin: 0 auto 8px; border: 0; width: 120px; height: auto;">
                  <a href="mailto:techtitude.labs@gmail.com" style="color: #6b7185; text-decoration: none;">techtitude.labs@gmail.com</a><br>
                  &copy; ${new Date().getFullYear()} TechTitude Labs
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;

export default async function handler(req: any, res: any) {
  // CORS Headers for local development if needed, though Vercel handles it in production
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { subject, senderEmail, senderName, formType, formData } = req.body;

  if (!subject || !senderEmail || !formType || !formData) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Messages that are not an application or a new project get a plain acknowledgement.
  const general = formData.inquiry && !['Admissions Inquiry', 'New Project'].includes(formData.inquiry);
  const theme = formType === 'academy' ? THEMES.academy : THEMES.studio;
  const siteName = formType === 'academy' ? 'Academy' : 'Development';

  // Support both prefixed and non-prefixed env variables
  const emailUser = process.env.VITE_EMAIL_USER || process.env.EMAIL_USER;
  const emailPass = process.env.VITE_EMAIL_PASS || process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    console.error("Missing email credentials in environment variables.");
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  try {
    // Determine admin recipient based on formType
    let adminTo = 'techtitude.labs@gmail.com';
    if (formType === 'academy') {
      adminTo = process.env.VITE_ACADEMY_EMAIL || process.env.ACADEMY_EMAIL || 'techtitude.labs+academy@gmail.com';
    } else if (formType === 'studio') {
      adminTo = process.env.VITE_STUDIO_EMAIL || process.env.STUDIO_EMAIL || 'techtitude.labs+studio@gmail.com';
    }

    // One reference number, shown in both mails so they can be matched.
    const reference = `TL-${formType === 'academy' ? 'ACAD' : 'DEV'}-${Math.floor(100000 + Math.random() * 900000)}`;
    const received = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const name = escapeHtml(senderName || 'there');

    // Admin mail: everything the visitor sent
    const longText = ['message', 'details', 'background'];
    const entries = Object.entries(formData);
    const rows: [string, unknown][] = [
      ['Contact person', senderName || '-'],
      ['Email', senderEmail],
      ...entries
        .filter(([key]) => !longText.includes(key))
        .map(([key, value]): [string, unknown] => [label(key), value]),
      ['Reference', reference],
    ];
    const written = entries
      .filter(([key, value]) => longText.includes(key) && value)
      .map(([key, value]) => note(theme, label(key), value))
      .join('');
    const replyLink = `mailto:${encodeURIComponent(senderEmail)}?subject=${encodeURIComponent(`Re: ${subject}`)}`;
    const adminKind = general ? 'New message' : formType === 'academy' ? 'New enrollment' : 'New project inquiry';

    const adminHtml = layout(theme, {
      division: siteName,
      kind: adminKind,
      heading: `${adminKind}!`,
      badge: `&#9733; New &bull; ${reference}`,
      preview: `From ${escapeHtml(senderName || senderEmail)}`,
      body: `
        ${card(theme, 'Details summary', detailRows(theme, rows) + written)}
        ${button(theme, replyLink, `Reply to ${escapeHtml(senderName || 'sender')}`)}
        <p style="${FONT} margin: 0 0 16px; font-size: 12px; color: #6b7185;">Received: ${received} &bull; Internal notification</p>`,
    });

    // 1. Send detailed email to Techtitude Labs
    const adminMailPromise = transporter.sendMail({
      from: { name: senderName || 'Contact Form', address: emailUser },
      replyTo: senderEmail,
      to: adminTo,
      subject: subject,
      html: adminHtml,
      attachments: [banner(theme), LOGO],
    });

    // 2. Send Thank You email to the sender
    const greeting = paragraph(`<strong>Hi ${name},</strong>`);
    const signOff = paragraph(`Best regards,<br><strong>The TechTitude Labs ${siteName} Team</strong>`);
    const closing = `
      ${button(theme, `mailto:${adminTo}`, 'Email our team')}
      ${paragraph('Have questions? Feel free to reply directly to this email.')}
      ${signOff}`;
    /** Only what the visitor filled in, followed by the reference and status. */
    const submitted = (fields: [string, unknown][]) =>
      card(theme, 'Your submitted details', detailRows(theme, [
        ...fields.filter(([, value]) => value && value !== 'N/A'),
        ['Reference', reference],
        ['Status', 'Pending review'],
      ]));

    let thankYouSubject = '';
    let thankYouKind = '';
    let thankYouBadge = '';
    let thankYouBody = '';

    if (general) {
      thankYouSubject = `Message Received - Techtitude Labs ${siteName}`;
      thankYouKind = 'Message received';
      thankYouBadge = 'Message received';
      thankYouBody = `
        ${greeting}
        ${paragraph(`Thank you for contacting <strong>TechTitude Labs ${siteName}</strong>. Our team will get back to you shortly.`)}
        ${submitted([['Subject', formData.inquiry]])}
        ${closing}`;
    } else if (formType === 'academy') {
      thankYouSubject = 'Application Received - Techtitude Labs Academy';
      thankYouKind = 'Application received';
      thankYouBadge = 'Application in review';
      if (formData.intake) thankYouBadge += ` &bull; ${escapeHtml(formData.intake)} intake`;
      thankYouBody = `
        ${greeting}
        ${paragraph('Thank you for applying to the <strong>TechTitude Labs Academy!</strong> We have successfully received your enrollment request. Our admissions team is currently reviewing your application, and we\'ll get back to you shortly with next steps.')}
        ${submitted([['Course', formData.course], ['Preferred intake', formData.intake]])}
        ${closing}`;
    } else if (formType === 'studio') {
      const project = formData.company && formData.company !== 'N/A' ? formData.company : 'your upcoming project';
      thankYouSubject = 'Project Inquiry Received - Techtitude Labs Development';
      thankYouKind = 'Project inquiry received';
      thankYouBadge = 'Inquiry in review';
      thankYouBody = `
        ${greeting}
        ${paragraph(`Thank you for reaching out to <strong>TechTitude Labs Development</strong>. We have successfully received your project inquiry for <em>${escapeHtml(project)}</em>. Our engineering team will review your requirements and get back to you shortly.`)}
        ${submitted([['Company', formData.company], ['Timeline', formData.timeline], ['Budget range', formData.budget], ['Tech stack', formData.stacks]])}
        ${closing}`;
    }

    const thankYouHtml = layout(theme, {
      division: siteName,
      kind: thankYouKind,
      heading: `${thankYouKind}!`,
      badge: `&#10003; ${thankYouBadge}`,
      preview: 'Thank you. We will get back to you shortly.',
      body: thankYouBody,
    });

    const thankYouMailPromise = transporter.sendMail({
      from: `"Techtitude Labs" <${emailUser}>`,
      to: senderEmail,
      subject: thankYouSubject,
      html: thankYouHtml,
      attachments: [banner(theme), LOGO],
    });

    await Promise.all([adminMailPromise, thankYouMailPromise]);

    return res.status(200).json({ message: 'Emails sent successfully!' });
  } catch (error) {
    console.error('Error sending email:', error);
    return res.status(500).json({ error: 'Failed to send email' });
  }
}
