import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';
import { generateInviteToken } from '../utils/token';
import { sendInviteEmail } from '../utils/email';
import { format } from 'date-fns';

export const inviteGuests = async (
  eventId: string,
  organizerId: string,
  guests: { email: string; name?: string }[]
) => {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: { organizer: { select: { name: true } } },
  });
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  let invited = 0;
  let skipped = 0;

  for (const g of guests) {
    const existing = await prisma.guest.findUnique({
      where: { eventId_email: { eventId, email: g.email } },
    });

    if (existing) {
      skipped++;
      continue;
    }

    const inviteToken = generateInviteToken();
    const guest = await prisma.guest.create({
      data: {
        eventId,
        email: g.email,
        name: g.name,
        inviteToken,
        inviteSentAt: new Date(),
      },
    });

    await prisma.rsvp.create({
      data: {
        guestId: guest.id,
        eventId,
        status: 'PENDING',
      },
    });

    const rsvpUrl = `${process.env.FRONTEND_URL}/rsvp/${inviteToken}`;
    const eventDate = format(event.startsAt, 'PPP p');

    sendInviteEmail({
      guestEmail: g.email,
      guestName: g.name,
      organizerName: event.organizer.name,
      eventTitle: event.title,
      eventDate,
      eventLocation: event.location || undefined,
      rsvpUrl,
    }).catch(err => console.error('Email send failed:', err));

    invited++;
  }

  return { invited, skipped };
};

export const getGuestsWithRsvp = async (eventId: string, organizerId: string) => {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  return prisma.guest.findMany({
    where: { eventId },
    include: { rsvp: true },
    orderBy: { createdAt: 'asc' },
  });
};

export const removeGuest = async (guestId: string, organizerId: string) => {
  const guest = await prisma.guest.findUnique({
    where: { id: guestId },
    include: { event: true },
  });
  if (!guest) throw new AppError('Guest not found', 404);
  if (guest.event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  await prisma.guest.delete({ where: { id: guestId } });
};
