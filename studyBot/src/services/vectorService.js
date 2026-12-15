
import { randomUUID } from "crypto";
import { getCollection } from "../config/chroma.js";
import { generateEmbeddings } from "./embeddingService.js";

export async function storeDocument({
    filename,
    chunks
}) {
    if (!chunks || chunks.length === 0) {
        throw new Error("No chunks to store.");
    }

    const collection = await getCollection();

    const documentId = randomUUID();

    const texts = chunks.map(chunk => chunk.content);

    const embeddings = await generateEmbeddings(texts);

    const ids = chunks.map(() => randomUUID());

    const metadatas = chunks.map((chunk, index) => ({
        documentId,
        source: filename,
        chunkIndex: index,
        totalChunks: chunks.length
    }));

    await collection.add({
        ids,
        documents: texts,
        embeddings,
        metadatas
    });

    return {
        documentId,
        filename,
        chunksStored: chunks.length
    };
}

export async function searchDocuments(query, limit = 5) {
    if (typeof query !== "string" || !query.trim()) {
        throw new Error("A search question is required.");
    }

    const collection = await getCollection();

    const queryEmbeddings = await generateEmbeddings([
        query.trim()
    ]);

    const results = await collection.query({
        queryEmbeddings,
        nResults: limit,
        include: [
            "documents",
            "metadatas",
            "distances"
        ]
    });

    const documents = results.documents?.[0] || [];
    const metadatas = results.metadatas?.[0] || [];
    const distances = results.distances?.[0] || [];
    const ids = results.ids?.[0] || [];

    return documents.map((content, index) => ({
        id: ids[index],
        content,
        source: metadatas[index]?.source,
        documentId: metadatas[index]?.documentId,
        chunkIndex: metadatas[index]?.chunkIndex,
        distance: distances[index]
    }));
}
