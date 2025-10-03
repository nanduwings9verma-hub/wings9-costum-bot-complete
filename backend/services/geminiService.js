const axios = require("axios");

/**
 * getGeminiResponse
 * Sends a prompt and context to Gemini 2.5 Pro model
 * Returns the model's answer or a default message
 *
 * @param {string} prompt - User question
 * @param {string} context - Custom data (website content)
 * @returns {string} answer
 */
async function getGeminiResponse(prompt, context) {
  const API_KEY = process.env.GEMINI_API_KEY || "YOUR_API_KEY_HERE";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${API_KEY}`;

  const finalPrompt = `
You are an assistant with access ONLY to the following data:
${context || "No data available."}

Answer the user question ONLY using this data.
If the answer is not in the data, reply:
"Mujhe iske baare me information nahi hai."

User question: ${prompt}
`;

  try {
    const response = await axios.post(
      url,
      {
        contents: [
          {
            parts: [{ text: finalPrompt }],
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Return Gemini answer or default message
    return (
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Mujhe iske baare me information nahi hai."
    );
  } catch (err) {
    console.error(
      "❌ Gemini API Error:",
      err.response?.data || err.message
    );
    return "Error: Gemini API se jawab nahi mila.";
  }
}

module.exports = { getGeminiResponse };
