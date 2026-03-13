import { Router } from 'express';
import * as rsvpController from '../controllers/rsvp.controller';
import { rsvpRateLimiter } from '../middleware/rateLimiter.middleware';

export const rsvpRouter = Router();

rsvpRouter.get('/:token', rsvpController.getRsvp);
rsvpRouter.post('/:token', rsvpRateLimiter, rsvpController.submitRsvp);
