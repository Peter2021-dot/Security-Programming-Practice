
import express from "express";
import { searchDocuments } from "../services/vectorService.js";
import { generateAnswer } from "../services/answerService.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { question } = req.body;

        // Input validation
        if (
            typeof question !== "string" ||
            question.trim().length < 3
        ) {
            return res.status(400).json({
                error: "Please enter a valid question."
            });
        }

        if (question.length > 2000) {
            return res.status(400).json({
                error: "Question is too long."
            });
        }

        // Step 1: Retrieve relevant passages
        const passages = await searchDocuments(
            question.trim(),
            5
        );

        // Step 2: Generate a grounded answer
        const result = await generateAnswer(
            question.trim(),
            passages
        );

        // Step 3: Return answer and sources
        res.json({
            success: true,
            question,
            answer: result.answer,
            sources: result.sources
        });

    } catch (error) {
        console.error("Chat error:", error);

        res.status(500).json({
            error: "Unable to generate an answer."
        });
    }
});

export default router;
