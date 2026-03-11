import { Router } from 'express';
import * as eventController from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';

export const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/', eventController.listEvents);
eventRouter.post('/', eventController.createEvent);
eventRouter.get('/:id', eventController.getEvent);
eventRouter.patch('/:id', eventController.updateEvent);
eventRouter.delete('/:id', eventController.deleteEvent);
eventRouter.get('/:id/stats', eventController.getStats);
