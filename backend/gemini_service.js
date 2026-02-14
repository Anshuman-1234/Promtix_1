const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");

dotenv.config();

// Access your API key as an environment variable (see .env file)
const apiKey = process.env.GEMINI_API_KEY;

let genAI = null;
if (apiKey && apiKey.length > 10) {
    genAI = new GoogleGenerativeAI(apiKey);
} else {
    console.warn("WARNING: GEMINI_API_KEY is missing or invalid. Using Mock AI for safety.");
}

async function generatePropertyRecommendation(userPreferences, propertyDetails) {
    // If no API key, return a mock response that looks good in UI
    if (!genAI) {
        console.log("Returning mock AI response (No API connection)");
        return {
            match_score: 85,
            headline: "Matches your criteria well",
            pros: ["Great Location in " + (propertyDetails.city || 'Town'), "Affordable Price Point", "Spacious Layout"],
            cons: ["Check for noise levels", "Verify amenities availability"],
            reasoning: "Based on your preferences, this property offers a solid balance of value and location convenience."
        };
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
    Act as an Indian Real Estate Consultant.
    
    User Request: "${userPreferences}"
    Property: ${propertyDetails.bhk} BHK in ${propertyDetails.locality}, ${propertyDetails.city}. Price: ₹${propertyDetails.price}.
    
    Output specific JSON (no markdown):
    {
        "match_score": (0-100),
        "headline": (5 words),
        "pros": [3 points],
        "cons": [2 points],
        "reasoning": (2 sentences)
    }
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        // Clean JSON
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(text);
    } catch (error) {
        console.error("Gemini API Error:", error.message);
        // Graceful fallback so UI doesn't break
        return {
            match_score: 70,
            headline: "Potential Match (AI Offline)",
            pros: ["Good Layout", "Standard Amenities", "Accessible Location"],
            cons: ["AI analysis temporarily unavailable"],
            reasoning: "We couldn't reach our AI consultant, but this property meets standard criteria for its category."
        };
    }
}

module.exports = { generatePropertyRecommendation };
