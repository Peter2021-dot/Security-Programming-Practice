
import express from "express";
import multer from "multer";
import path from "path";
import { extractText } from "../services/documentService.js";
import { splitIntoChunks } from "../services/chunkService.js";
import { randomUUID } from "crypto";

const router = express.Router();

const allowedExtensions = [".pdf", ".txt", ".docx"];

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {
        const extension = path.extname(file.originalname)
            .toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            return callback(
                new Error("Only PDF, TXT and DOCX files are allowed.")
            );
        }

        callback(null, true);
    }
});

function validateFileContent(file) {
    const extension = path.extname(file.originalname)
        .toLowerCase();

    if (extension === ".pdf") {
        return file.buffer.subarray(0, 5).toString() === "%PDF-";
    }

    if (extension === ".docx") {
        return file.buffer.subarray(0, 2).toString() === "PK";
    }

    if (extension === ".txt") {
        try {
            new TextDecoder("utf-8", { fatal: true })
                .decode(file.buffer);
            return true;
        } catch {
            return false;
        }
    }

    return false;
}

function processDocument(text, filename) {
    const chunks = splitIntoChunks(text);

    return {
        documentId: randomUUID(),
        filename,
        characterCount: text.length,
        chunkCount: chunks.length,
        chunks: chunks.map((content, index) => ({
            chunkIndex: index,
            content
        }))
    };
}

// Upload PDF, TXT or DOCX
router.post("/upload", upload.single("document"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                error: "Please upload a document."
            });
        }

        if (!validateFileContent(req.file)) {
            return res.status(400).json({
                error: "The file content does not match its extension."
            });
        }

        const text = await extractText(req.file);

        if (!text || text.length < 10) {
            return res.status(400).json({
                error: "No usable text found in the document."
            });
        }

        const filename = path.basename(req.file.originalname);

        const result = processDocument(text, filename);

        res.json({
            success: true,
            message: "Document processed successfully.",
            document: result
        });

    } catch (error) {
        console.error("Document processing error:", error);

        res.status(400).json({
            error: "Unable to process this document."
        });
    }
});

// Process pasted text
router.post("/text", (req, res) => {
    try {
        const { text, filename } = req.body;

        if (typeof text !== "string" || text.trim().length < 10) {
            return res.status(400).json({
                error: "Please provide at least 10 characters."
            });
        }

        if (text.length > 100000) {
            return res.status(413).json({
                error: "Text exceeds the 100,000-character limit."
            });
        }

        const result = processDocument(
            text.trim(),
            typeof filename === "string" &&
            filename.trim().length > 0
                ? filename.trim().slice(0, 120)
                : "Pasted Study Notes"
        );

        res.json({
            success: true,
            message: "Text processed successfully.",
            document: result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Unable to process pasted text."
        });
    }
});

export default router;
