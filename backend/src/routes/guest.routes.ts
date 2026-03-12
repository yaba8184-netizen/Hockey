import { Router } from 'express';
import * as guestController from '../controllers/guest.controller';
import { authenticate } from '../middleware/auth.middleware';

export const guestRouter = Router();

guestRouter.use(authenticate);

guestRouter.get('/:eventId/guests', guestController.listGuests);
guestRouter.post('/:eventId/guests', guestController.inviteGuests);
guestRouter.delete('/:eventId/guests/:guestId', guestController.removeGuest);
