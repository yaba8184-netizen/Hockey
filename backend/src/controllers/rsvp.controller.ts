import { Request, Response, NextFunction } from 'express';
import * as rsvpService from '../services/rsvp.service';

export const getRsvp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await rsvpService.getRsvpByToken(req.params.token);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

export const submitRsvp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, note, name } = req.body;
    const rsvp = await rsvpService.submitRsvp(req.params.token, status, note, name);
    res.json({ success: true, data: { rsvp } });
  } catch (err) { next(err); }
};
