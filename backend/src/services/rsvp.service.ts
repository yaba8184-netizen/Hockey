import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';
import { sendRsvpConfirmEmail } from '../utils/email';
import { format } from 'date-fns';
import { RsvpStatus } from '../types';

export const getRsvpByToken = async (token: string) => {
  const guest = await prisma.guest.findUnique({
    where: { inviteToken: token },
    include: {
      event: {
        include: {
          organizer: { select: { name: true } },
        },
      },
      rsvp: true,
    },
  });

  if (!guest) throw new AppError('Invalid invitation link', 404);

  if (guest.event.status === 'CANCELLED') {
    throw new AppError('This event has been cancelled', 410);
  }

  return {
    event: {
      id: guest.event.id,
      title: guest.event.title,
      description: guest.event.description,
      location: guest.event.location,
      startsAt: guest.event.startsAt,
      endsAt: guest.event.endsAt,
      timezone: guest.event.timezone,
      organizerName: guest.event.organizer.name,
    },
    guest: {
      id: guest.id,
      name: guest.name,
      email: guest.email,
    },
    rsvp: guest.rsvp,
  };
};

export const submitRsvp = async (
  token: string,
  status: RsvpStatus,
  note?: string,
  name?: string
) => {
  const guest = await prisma.guest.findUnique({
    where: { inviteToken: token },
    include: { event: true, rsvp: true },
  });

  if (!guest) throw new AppError('Invalid invitation link', 404);
  if (guest.event.status === 'CANCELLED') {
    throw new AppError('This event has been cancelled', 410);
  }

  if (name && guest.name !== name) {
    await prisma.guest.update({ where: { id: guest.id }, data: { name } });
  }

  const rsvp = await prisma.rsvp.upsert({
    where: { guestId: guest.id },
    update: { status, note, respondedAt: new Date() },
    create: {
      guestId: guest.id,
      eventId: guest.eventId,
      status,
      note,
      respondedAt: new Date(),
    },
  });

  sendRsvpConfirmEmail({
    guestEmail: guest.email,
    guestName: name || guest.name || undefined,
    eventTitle: guest.event.title,
    eventDate: format(guest.event.startsAt, 'PPP p'),
    status,
  }).catch(err => console.error('RSVP confirm email failed:', err));

  return rsvp;
};
