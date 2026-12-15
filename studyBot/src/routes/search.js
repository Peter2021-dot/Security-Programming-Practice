
import express from "express";
import { searchDocuments } from "../services/vectorService.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { query, limit = 5 } = req.body;

        if (typeof query !== "string" || query.trim().length < 3) {
            return res.status(400).json({
                error: "Please enter a question of at least 3 characters."
            });
        }

        const safeLimit = Math.min(
            10,
            Math.max(1, Number(limit) || 5)
        );

        const results = await searchDocuments(
            query,
            safeLimit
        );

        res.json({
            success: true,
            query,
            resultCount: results.length,
            results
        });

    } catch (error) {
        console.error("Retrieval error:", error);

        res.status(500).json({
            error: "Unable to search the knowledge base."
        });
    }
});

export default router;
