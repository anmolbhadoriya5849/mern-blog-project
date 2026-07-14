import { verify } from "crypto";
import { Router } from "express";
import verifyJwt from "../middlewares/auth.middleware.js";
import { getAllNotifications, markAllRead } from "../controllers/notification.controller.js";


const router = Router();

router.route('/notifications').get(verifyJwt, getAllNotifications);
router.route('/notifications/markAllRead').patch(verifyJwt, markAllRead);

export default router;