
export function splitIntoChunks(
    text,
    chunkSize = 1200,
    overlap = 200
) {
    if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
        throw new Error("Invalid chunk configuration.");
    }

    const chunks = [];

    let start = 0;

    while (start < text.length) {
        let end = Math.min(
            start + chunkSize,
            text.length
        );

        // Try to avoid splitting in the middle
        // of a sentence or paragraph.
        if (end < text.length) {
            const searchStart = start + Math.floor(chunkSize * 0.7);

            const boundaries = [
                text.lastIndexOf("\n", end),
                text.lastIndexOf(". ", end),
                text.lastIndexOf("? ", end),
                text.lastIndexOf("! ", end)
            ];

            const boundary = Math.max(...boundaries);

            if (boundary > searchStart) {
                end = boundary + 1;
            }
        }

        const chunk = text.slice(start, end).trim();

        if (chunk) {
            chunks.push(chunk);
        }

        if (end >= text.length) break;

        start = end - overlap;
    }

    return chunks;
}
