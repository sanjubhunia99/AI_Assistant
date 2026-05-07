import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.error("API key missing! Add VITE_GEMINI_API_KEY in .env");
}

const genAI = new GoogleGenerativeAI(apiKey);

const primaryModel = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const fallbackModel = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tryGenerate(model, prompt) {
  const result = await model.generateContent(prompt);
  return result.response.text().replace(/\*\*/g, "").replace(/\*/g, "");
}

async function run(prompt, retryCount = 2) {
  try {
    if (!prompt) return "Say something...";

    return await tryGenerate(primaryModel, prompt);
  } catch (error) {
    console.error("Gemini Error:", error);

    const message = String(error?.message || "");
    const isBusy =
      message.includes("503") ||
      message.includes("high demand") ||
      message.includes("Service Unavailable");

    if (isBusy && retryCount > 0) {
      await delay(2000);
      return run(prompt, retryCount - 1);
    }

    try {
      return await tryGenerate(fallbackModel, prompt);
    } catch (fallbackError) {
      console.error("Fallback Gemini Error:", fallbackError);
      return "Server is busy right now. Please try again in a moment.";
    }
  }
}

export default run;
