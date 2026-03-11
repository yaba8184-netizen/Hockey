import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/error.middleware';
import { EventStatus } from '../types';

export const getEventsByOrganizer = async (
  organizerId: string,
  month?: string
) => {
  const where: Record<string, unknown> = { organizerId };

  if (month) {
    const [year, m] = month.split('-').map(Number);
    const start = new Date(year, m - 1, 1);
    const end = new Date(year, m, 0, 23, 59, 59);
    where.startsAt = { gte: start, lte: end };
  }

  return prisma.event.findMany({
    where,
    include: {
      _count: { select: { guests: true } },
    },
    orderBy: { startsAt: 'asc' },
  });
};

export const getEventById = async (id: string, organizerId: string) => {
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      _count: { select: { guests: true } },
    },
  });

  if (!event) throw new AppError('Event not found', 404);
  if (event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  return event;
};

export const createEvent = async (
  organizerId: string,
  data: {
    title: string;
    description?: string;
    location?: string;
    timezone?: string;
    startsAt: string;
    endsAt: string;
    capacity?: number;
    status?: EventStatus;
  }
) => {
  return prisma.event.create({
    data: {
      organizerId,
      title: data.title,
      description: data.description,
      location: data.location,
      timezone: data.timezone || 'UTC',
      startsAt: new Date(data.startsAt),
      endsAt: new Date(data.endsAt),
      capacity: data.capacity,
      status: data.status || 'DRAFT',
    },
  });
};

export const updateEvent = async (
  id: string,
  organizerId: string,
  data: Partial<{
    title: string;
    description: string;
    location: string;
    timezone: string;
    startsAt: string;
    endsAt: string;
    capacity: number;
    status: EventStatus;
  }>
) => {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  return prisma.event.update({
    where: { id },
    data: {
      ...data,
      startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
      endsAt: data.endsAt ? new Date(data.endsAt) : undefined,
    },
  });
};

export const deleteEvent = async (id: string, organizerId: string) => {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  await prisma.event.delete({ where: { id } });
};

export const getEventStats = async (eventId: string, organizerId: string) => {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizerId !== organizerId) throw new AppError('Forbidden', 403);

  const rsvpCounts = await prisma.rsvp.groupBy({
    by: ['status'],
    where: { eventId },
    _count: { status: true },
  });

  const totalGuests = await prisma.guest.count({ where: { eventId } });

  const counts = { ACCEPTED: 0, DECLINED: 0, MAYBE: 0, PENDING: 0 };
  rsvpCounts.forEach(r => { counts[r.status] = r._count.status; });

  return {
    totalGuests,
    responded: totalGuests - counts.PENDING,
    ...counts,
    capacityRemaining: event.capacity ? event.capacity - counts.ACCEPTED : null,
  };
};
