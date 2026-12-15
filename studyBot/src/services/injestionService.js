
import { splitIntoChunks } from "./chunkService.js";
import { storeDocument } from "./vectorService.js";

export async function ingestDocument(text, filename) {
    const chunks = splitIntoChunks(text);

    if (chunks.length === 0) {
        throw new Error("No usable text found.");
    }

    const formattedChunks = chunks.map((content, index) => ({
        chunkIndex: index,
        content
    }));

    const stored = await storeDocument({
        filename,
        chunks: formattedChunks
    });

    return {
        ...stored,
        characterCount: text.length
    };
}
