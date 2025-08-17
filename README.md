# Maju Bareng AI - Session 4: Gemini API Backend Project

This project is a Node.js backend server designed for Session 4 of the "Maju Bareng AI" training by Hacktiv8. It demonstrates how to integrate Google's Gemini AI (specifically the `gemini-1.5-flash` model) to create a robust API that can handle text-only and multimodal inputs (documents and audio).

The server is built with Express.js and uses `multer` for handling file uploads.

## Features

-   **Text Generation**: An endpoint to generate content from a simple text prompt.
-   **Multimodal Input (Documents)**: An endpoint that accepts document uploads (PDF, TXT, DOCX), sending them to Gemini for analysis or summarization.
-   **Multimodal Input (Audio)**: An endpoint that accepts audio file uploads (MP3, WAV), enabling tasks like transcription.
-   **Robust Response Handling**: A helper function ensures compatibility by safely extracting text from various Gemini API response structures.
-   **Error Handling & Cleanup**: Graceful error handling and automatic cleanup of temporary uploaded files.

## Prerequisites

-   Node.js (version 18 or higher recommended)
-   npm (Node Package Manager)
-   A Google Cloud account with the Gemini API enabled.
-   A Gemini API Key.

## Project Setup

1.  **Clone the Repository**:
    ```bash
    git clone <your-repo-url>
    cd <repo-directory>
    ```

2.  **Install Dependencies**:
    Run the following command to install the necessary packages from `package.json`.
    ```bash
    npm install
    ```

3.  **Set Up Environment Variables**:
    Create a `.env` file in the root of the project by copying the example file.
    ```bash
    cp .env.example .env
    ```
    Open the `.env` file and replace `your_key_here` with your actual Google Gemini API key.
    ```
    API_KEY=your_google_gemini_api_key
    ```

4.  **Run the Server**:
    Start the backend server with the following command.
    ```bash
    npm start
    ```
    The server will be running and listening on `http://localhost:3000`.

## How to Test Endpoints

You can use an API testing tool like [Postman](https://www.postman.com/) or `curl` to interact with the endpoints.

---

### A. Endpoint: `/generate-text` (POST)

Generates a response from a text prompt.

-   **URL**: `http://localhost:3000/generate-text`
-   **Method**: `POST`
-   **Body**: `raw` (JSON)

**Example Request Body**:

```json
{
    "prompt": "What are the best practices for writing clean code in Node.js?"
}