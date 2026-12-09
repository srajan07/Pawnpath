import express from "express";
import { previewGame } from "../controllers/gameController.js";

const router = express.Router();

router.post("/preview", previewGame);

export default router;