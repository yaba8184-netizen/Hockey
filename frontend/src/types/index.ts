export interface User {
  id: string; email: string; name: string; avatarUrl?: string; createdAt: string;
}
export interface Event {
  id: string; organizerId: string; title: string; description?: string;
  location?: string; timezone: string; startsAt: string; endsAt: string;
  capacity?: number; status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  coverImage?: string; createdAt: string; updatedAt: string;
  _count?: { guests: number };
}
export interface Guest {
  id: string; eventId: string; email: string; name?: string;
  inviteToken: string; inviteSentAt?: string; createdAt: string; rsvp?: Rsvp;
}
export interface Rsvp {
  id: string; guestId: string; eventId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'MAYBE';
  note?: string; respondedAt?: string;
}
export interface EventStats {
  totalGuests: number; responded: number; ACCEPTED: number;
  DECLINED: number; MAYBE: number; PENDING: number; capacityRemaining: number | null;
}
