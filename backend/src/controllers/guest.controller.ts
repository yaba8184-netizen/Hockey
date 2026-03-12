import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as guestService from '../services/guest.service';

export const inviteGuests = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { guests } = req.body;
    const result = await guestService.inviteGuests(req.params.eventId, req.user!.id, guests);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const listGuests = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const guests = await guestService.getGuestsWithRsvp(req.params.eventId, req.user!.id);
    res.json({ success: true, data: { guests } });
  } catch (err) { next(err); }
};

export const removeGuest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await guestService.removeGuest(req.params.guestId, req.user!.id);
    res.status(204).send();
  } catch (err) { next(err); }
};
