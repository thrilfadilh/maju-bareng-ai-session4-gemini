/**
 * MAJU BARENG AI - SESSION 4: IMPLEMENTING GEMINI AI (PART 1)
 *
 * This file contains the complete backend server implementation for the session.
 * It includes:
 * 1. Server setup with Express.js.
 * 2. Configuration for handling file uploads with Multer.
 * 3. Initialization of the Google Generative AI client.
 * 4. A robust helper function to extract text from Gemini API responses.
 * 5. Three distinct endpoints:
 *    - /generate-text: For text-only prompts.
 *    - /generate-from-document: For multimodal prompts involving documents.
 *    - /generate-from-audio: For multimodal prompts involving audio files.
 *
 * Each endpoint is designed with error handling and ensures temporary files are cleaned up.
 */

import "dotenv/config";
import express from "express";
import multer from "multer";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { promises as fs } from "fs";

// --- Basic Server and Middleware Setup ---
const app = express();
app.use(express.json()); // Middleware to parse JSON bodies

// --- File Upload Configuration ---
// Configure multer to store uploaded files in an 'uploads/' directory.
// This is a temporary storage location; files are deleted after processing.
const upload = multer({ dest: "uploads/" });

// --- Google Gemini AI Client Initialization ---
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}
const ai = new GoogleGenerativeAI(process.env.API_KEY);
const GEMINI_MODEL = "gemini-1.5-flash";

// --- Helper Function for Response Parsing ---

/**
 * Extracts the text content from a Gemini API response object.
 * This function is designed to be robust and handle potential variations
 * in the response structure across different SDK versions or response types.
 *
 * @param {object} resp - The response object from the Gemini API call.
 * @returns {string} The extracted text content.
 * @throws {Error} If the response is invalid or text cannot be extracted.
 */
function extractText(resp) {
  try {
    // Navigate through the nested structure to find the text part.
    const text = resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (typeof text === "string") {
      return text;
    } else {
      // If the expected text is not found, stringify the whole response for debugging.
      console.warn(
        "Could not find text in the expected path. Full response:",
        JSON.stringify(resp, null, 2)
      );
      throw new Error("Failed to extract text from Gemini response.");
    }
  } catch (err) {
    console.error("Error in extractText:", err);
    // Provide a fallback or re-throw the error for the endpoint handler to catch.
    throw new Error(`Invalid response structure from Gemini API: ${err.message}`);
  }
}

// --- API Endpoints ---

/**
 * Endpoint [POST /generate-text]
 * Handles text-only prompts.
 * Expects a JSON body: { "prompt": "Your question here" }
 */
app.post("/generate-text", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const extractedText = extractText(result);
    res.json({ result: extractedText });
  } catch (err) {
    console.error("Error in /generate-text:", err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Endpoint [POST /generate-from-document]
 * Handles multimodal input from an uploaded document.
 * Expects form-data with a 'document' file and an optional 'prompt' text field.
 */
app.post("/generate-from-document", upload.single("document"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "Document file is required." });
  }

  try {
    // 1. Convert file buffer to a Base64 string for the API.
    const fileBuffer = await fs.readFile(file.path);
    const base64Data = fileBuffer.toString("base64");

    // 2. Prepare the multimodal prompt for Gemini.
    const prompt =
      req.body.prompt || "Ringkas dokumen berikut dan jelaskan poin-poin utamanya:";
    const contents = [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: file.mimetype,
              data: base64Data,
            },
          },
        ],
      },
    ];

    // 3. Call the Gemini API.
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent({ contents });

    // 4. Extract and send the response.
    const extractedText = extractText(result);
    res.json({ result: extractedText });
  } catch (err) {
    console.error("Error in /generate-from-document:", err);
    res.status(500).json({ error: err.message });
  } finally {
    // 5. Clean up by deleting the temporary file.
    if (file) {
      try {
        await fs.unlink(file.path);
      } catch (cleanupErr) {
        console.error("Failed to delete temporary document file:", cleanupErr);
      }
    }
  }
});

/**
 * Endpoint [POST /generate-from-audio]
 * Handles multimodal input from an uploaded audio file.
 * Expects form-data with an 'audio' file and an optional 'prompt' text field.
 */
app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "Audio file is required." });
  }

  try {
    // 1. Convert audio file to Base64.
    const fileBuffer = await fs.readFile(file.path);
    const base64Data = fileBuffer.toString("base64");

    // 2. Prepare the multimodal prompt.
    const prompt = req.body.prompt || "Transkrip audio berikut secara akurat:";
    const contents = [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: file.mimetype,
              data: base64Data,
            },
          },
        ],
      },
    ];

    // 3. Call the Gemini API.
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent({ contents });

    // 4. Extract and send the response.
    const extractedText = extractText(result);
    res.json({ result: extractedText });
  } catch (err) {
    console.error("Error in /generate-from-audio:", err);
    res.status(500).json({ error: err.message });
  } finally {
    // 5. Clean up the uploaded audio file.
    if (file) {
      try {
        await fs.unlink(file.path);
      } catch (cleanupErr) {
        console.error("Failed to delete temporary audio file:", cleanupErr);
      }
    }
  }
});

// --- Server Initialization ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});