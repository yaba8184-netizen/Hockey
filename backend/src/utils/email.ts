import nodemailer from 'nodemailer';

interface InviteEmailOptions {
  guestEmail: string;
  guestName?: string;
  organizerName: string;
  eventTitle: string;
  eventDate: string;
  eventLocation?: string;
  rsvpUrl: string;
}

interface RsvpConfirmOptions {
  guestEmail: string;
  guestName?: string;
  eventTitle: string;
  eventDate: string;
  status: string;
}

const getTransporter = () => {
  if (process.env.NODE_ENV === 'development') {
    return nodemailer.createTransport({
      host: 'localhost',
      port: 1025,
      secure: false,
    });
  }
  return nodemailer.createTransport({
    host: 'smtp.resend.com',
    port: 465,
    secure: true,
    auth: {
      user: 'resend',
      pass: process.env.RESEND_API_KEY,
    },
  });
};

export const sendInviteEmail = async (opts: InviteEmailOptions): Promise<void> => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"${opts.organizerName}" <${process.env.FROM_EMAIL || 'events@eventplanner.app'}>`,
    to: opts.guestEmail,
    subject: `You're invited to ${opts.eventTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>You're invited!</h1>
        <p>Hi ${opts.guestName || 'there'},</p>
        <p><strong>${opts.organizerName}</strong> has invited you to <strong>${opts.eventTitle}</strong>.</p>
        <p>📅 ${opts.eventDate}</p>
        ${opts.eventLocation ? `<p>📍 ${opts.eventLocation}</p>` : ''}
        <br/>
        <a href="${opts.rsvpUrl}" style="background:#4F46E5;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
          Respond to Invitation
        </a>
        <p style="color:#888;font-size:12px;margin-top:24px;">
          Or copy this link: ${opts.rsvpUrl}
        </p>
      </div>
    `,
  });
};

export const sendRsvpConfirmEmail = async (opts: RsvpConfirmOptions): Promise<void> => {
  const transporter = getTransporter();
  const statusText = opts.status === 'ACCEPTED' ? "You're going! 🎉" :
    opts.status === 'DECLINED' ? "You've declined." : "You've marked as maybe.";

  await transporter.sendMail({
    from: `"Event Planner" <${process.env.FROM_EMAIL || 'events@eventplanner.app'}>`,
    to: opts.guestEmail,
    subject: `RSVP Confirmed — ${opts.eventTitle}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>${statusText}</h1>
        <p>Hi ${opts.guestName || 'there'},</p>
        <p>Your RSVP for <strong>${opts.eventTitle}</strong> on ${opts.eventDate} has been recorded.</p>
      </div>
    `,
  });
};
