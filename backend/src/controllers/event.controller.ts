import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as eventService from '../services/event.service';

export const listEvents = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const events = await eventService.getEventsByOrganizer(
      req.user!.id,
      req.query.month as string | undefined
    );
    res.json({ success: true, data: { events } });
  } catch (err) { next(err); }
};

export const getEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const event = await eventService.getEventById(req.params.id, req.user!.id);
    res.json({ success: true, data: { event } });
  } catch (err) { next(err); }
};

export const createEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const event = await eventService.createEvent(req.user!.id, req.body);
    res.status(201).json({ success: true, data: { event } });
  } catch (err) { next(err); }
};

export const updateEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const event = await eventService.updateEvent(req.params.id, req.user!.id, req.body);
    res.json({ success: true, data: { event } });
  } catch (err) { next(err); }
};

export const deleteEvent = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await eventService.deleteEvent(req.params.id, req.user!.id);
    res.status(204).send();
  } catch (err) { next(err); }
};

export const getStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await eventService.getEventStats(req.params.id, req.user!.id);
    res.json({ success: true, data: { stats } });
  } catch (err) { next(err); }
};
