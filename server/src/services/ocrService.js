
import { createWorker } from "tesseract.js";

export async function extractTextFromImage(imageFile, onProgress) {
  if (!imageFile) {
    throw new Error("No image provided for OCR.");
  }

  let worker;

  try {
    worker = await createWorker("eng", 1, {
      logger: (message) => {
        console.log("OCR:", message);

        if (message.status === "recognizing text") {
          onProgress?.(
            Math.round(message.progress * 100)
          );
        }
      },
    });

    const result = await worker.recognize(imageFile);

    const extractedText = result.data.text?.trim() || "";

    console.log("OCR extracted text:", extractedText);

    if (!extractedText) {
      throw new Error(
        "No text detected. Try a clearer, well-lit image."
      );
    }

    return extractedText;

  } catch (error) {
    console.error("OCR extraction failed:", error);
    throw error;

  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
}
