
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing.");
}

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const EMBEDDING_MODEL = "text-embedding-3-small";

export async function generateEmbeddings(texts) {
    if (!Array.isArray(texts) || texts.length === 0) {
        throw new Error("No text provided for embeddings.");
    }

    const embeddings = [];

    // Process in batches to avoid excessively large requests.
    for (let i = 0; i < texts.length; i += 64) {
        const batch = texts.slice(i, i + 64);

        const response = await openai.embeddings.create({
            model: EMBEDDING_MODEL,
            input: batch,
            encoding_format: "float"
        });

        const ordered = [...response.data].sort(
            (a, b) => a.index - b.index
        );

        embeddings.push(
            ...ordered.map(item => item.embedding)
        );
    }

    return embeddings;
}
