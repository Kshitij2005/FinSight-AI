import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { getFinancialIntelligence, askFinancialAssistant } from "../controllers/analyticsController.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/insights", getFinancialIntelligence);
router.post("/ask", askFinancialAssistant);

export default router;
