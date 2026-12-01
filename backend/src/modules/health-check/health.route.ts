import express from "express"
import { HealthController } from "./health.controller.js";
const router = express.Router();

const healthController = new HealthController();

router.get('/live', healthController.live);
router.get('/ready', healthController.ready);
router.get('/', healthController.health);


export default router;