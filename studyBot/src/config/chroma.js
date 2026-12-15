
import { ChromaClient } from "chromadb-client";
import dotenv from "dotenv";

dotenv.config();

const chroma = new ChromaClient({
    path: process.env.CHROMA_URL || "http://localhost:8000"
});

let collectionPromise;

export async function getCollection() {
    if (!collectionPromise) {
        collectionPromise = chroma.getOrCreateCollection({
            name: "secplus_knowledge_base",
            metadata: {
                "hnsw:space": "cosine"
            }
        }).catch(error => {
            collectionPromise = null;
            throw error;
        });
    }

    return collectionPromise;
}

export async function checkChromaConnection() {
    return await chroma.heartbeat();
}
