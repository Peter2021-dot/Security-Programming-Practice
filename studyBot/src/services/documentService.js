
import pdf from "pdf-parse";
import mammoth from "mammoth";
import path from "path";

export async function extractText(file) {
    const extension = path.extname(file.originalname)
        .toLowerCase();

    let extractedText = "";

    switch (extension) {
        case ".pdf": {
            const result = await pdf(file.buffer);
            extractedText = result.text;
            break;
        }

        case ".txt": {
            const decoder = new TextDecoder("utf-8", {
                fatal: true
            });

            extractedText = decoder.decode(file.buffer);
            break;
        }

        case ".docx": {
            const result = await mammoth.extractRawText({
                buffer: file.buffer
            });

            extractedText = result.value;
            break;
        }

        default:
            throw new Error("Unsupported document format.");
    }

    return cleanText(extractedText);
}

export function cleanText(text) {
    return text
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}
