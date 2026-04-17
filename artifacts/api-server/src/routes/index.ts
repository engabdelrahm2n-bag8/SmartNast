import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import propertiesRouter from "./properties";
import bookingsRouter from "./bookings";
import favoritesRouter from "./favorites";
import messagesRouter from "./messages";
import quizRouter from "./quiz";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(propertiesRouter);
router.use(bookingsRouter);
router.use(favoritesRouter);
router.use(messagesRouter);
router.use(quizRouter);
router.use(dashboardRouter);

export default router;
