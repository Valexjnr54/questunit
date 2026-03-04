import { createTransport } from 'nodemailer';
import axios from 'axios';

const {
  SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, DEFAULT_MAIL_SENDER, RESEND_API_KEY,
} = process.env;

function getTransporter() {
  return createTransport({
    host: SMTP_HOST || 'smtp.zeptomail.com',
    port: Number(SMTP_PORT) || 587,
    auth: {
      user: SMTP_USER || 'emailapikey',
      pass: SMTP_PASSWORD,
    },
  });
}

// eslint-disable-next-line import/prefer-default-export
export async function sendMail(mail) {
  // If there is no sender in payload, set default sender
  const payload = { ...mail };
  if (!payload.from) {
    payload.from = DEFAULT_MAIL_SENDER;
  }

  // If RESEND_API_KEY is set, use Resend API
  if (RESEND_API_KEY) {
    try {
      const body = {
        from: payload.from,
        to: Array.isArray(payload.to) ? payload.to : [payload.to],
        subject: payload.subject,
        html: payload.html || payload.text,
      };

      const res = await axios.post('https://api.resend.com/emails', body, {
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
      });

      return res.data;
    } catch (err) {
      console.error('Resend sendMail error:', err.message);
      // fall through to SMTP fallback
    }
  }

  // Fallback to SMTP (ZeptoMail)
  const transporter = getTransporter();
  const mailInfo = await transporter.sendMail(payload);
  return mailInfo;
}
