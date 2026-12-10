import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { upsertBudget, getBudgetsWithProgress, deleteBudget } from "../controllers/budgetController.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", getBudgetsWithProgress);
router.post("/", upsertBudget);
router.delete("/:id", deleteBudget);

export default router;
