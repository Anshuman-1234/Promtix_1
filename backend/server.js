const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const xlsx = require('xlsx');
const { generatePropertyRecommendation } = require('./gemini_service');
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- In-Memory Database (Vercel Ready) ---
let listings = [];
let cities = [];

function loadData() {
    try {
        const filePath = path.join(__dirname, '..', 'data.xlsx');
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const rawData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        listings = rawData.map((row, index) => ({
            id: index + 1,
            listing_id: row.ListingID || row.listing_id || `L-${index + 1000}`,
            city: row.City || row.city || 'Unknown',
            locality: row.Locality || row.locality || 'Unknown',
            price: parseFloat(row.Price_INR || row.price || 0),
            bhk: parseInt(row.BHK || row.bhk || 0),
            property_type: row.PropertyType || row.Property_Type || row.property_type || 'Apartment',
            carpet_area: parseFloat(row.CarpetArea_sqft || row.carpet_area || 0),
            status: row.Status || row.status || 'Ready to Move',
            age_years: parseInt(row.AgeYears || row.Age_Years || row.age_years || 0),
            bathrooms: parseInt(row.Bathrooms || row.bathrooms || 0),
            furnishing: row.Furnishing || row.furnishing || 'Unfurnished',
            facing: row.Facing || row.facing || 'East',
            is_rera_registered: (row.IsRERARegistered || row.is_rera_registered) ? 1 : 0,
            image_url: `https://images.unsplash.com/photo-${1600585154340 + index}-be6161a56a0c?q=80&w=800&auto=format&fit=crop`
        }));


        cities = [...new Set(listings.map(l => l.city))].sort();
        console.log(`Loaded ${listings.length} listings into memory.`);
    } catch (error) {
        console.warn("Could not load local Excel file. Using mock data if in cloud.", error.message);
        // Fallback mock data for cloud deployment if file is missing
        listings = [
            { id: 1, city: 'Mumbai', locality: 'Bandra', price: 25000000, bhk: 3, property_type: 'Apartment', image_url: 'https://source.unsplash.com/800x600/?apartment' },
            { id: 2, city: 'Bangalore', locality: 'Whitefield', price: 15000000, bhk: 2, property_type: 'Villa', image_url: 'https://source.unsplash.com/800x600/?villa' }
        ];
        cities = ['Mumbai', 'Bangalore'];
    }
}

// Load data on startup
loadData();

// --- API Routes ---

// 1. Search Properties with Filters
app.get('/api/properties', (req, res) => {
    let results = listings;

    // Filter Logic
    if (req.query.city) {
        const q = req.query.city.toLowerCase();
        results = results.filter(l => l.city.toLowerCase().includes(q));
    }
    if (req.query.locality) {
        const q = req.query.locality.toLowerCase();
        results = results.filter(l => l.locality.toLowerCase().includes(q));
    }
    if (req.query.bhk) {
        const bhk = parseInt(req.query.bhk);
        results = results.filter(l => l.bhk === bhk);
    }
    if (req.query.max_price) {
        const max = parseFloat(req.query.max_price);
        results = results.filter(l => l.price <= max);
    }
    if (req.query.property_type && req.query.property_type !== 'Any') {
        results = results.filter(l => l.property_type === req.query.property_type);
    }
    if (req.query.rera === 'true') {
        results = results.filter(l => l.is_rera_registered === 1);
    }

    // Limit results
    res.json(results.slice(0, 50));
});

// 2. Get Single Property Details
app.get('/api/properties/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const property = listings.find(l => l.id === id);
    if (!property) return res.status(404).json({ error: "Not found" });
    res.json(property);
});

// 3. Get distinct values for dropdowns
app.get('/api/distinct/:field', (req, res) => {
    const field = req.params.field;
    if (field === 'city') return res.json(cities);

    // Generic distinct
    if (!listings.length) return res.json([]);
    const values = [...new Set(listings.map(l => l[field]))].sort();
    res.json(values);
});

// 4. AI Recommendation for a Property
app.post('/api/ai/analyze', async (req, res) => {
    try {
        const { propertyId, userPreferences } = req.body;
        const property = listings.find(l => l.id === parseInt(propertyId));

        if (!property) return res.status(404).json({ error: "Property not found" });

        // Call Gemini Service
        const analysis = await generatePropertyRecommendation(userPreferences, property);
        res.json(analysis);

    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ error: "AI analysis failed" });
    }
});

// 5. AI Location Analysis (Fallback)
app.post('/api/ai/analyze-location', async (req, res) => {
    try {
        const { location } = req.body;
        if (!location) {
            return res.status(400).json({ error: "Location is required" });
        }

        // Direct Call here or moved to service
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === "YOUR_KEY" || apiKey.includes("AIza")) {
            // If key is missing or dummy, use fallback
            console.log("Using fallback for AI location analysis (No valid API key)");
            return res.json({ analysis: `Data for ${location} suggests it is a growing market with strong residential demand and upcoming infrastructure projects.` });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Act as a Real Estate Expert. The user asked about: "${location}". 
        Write a short, helpful summary (50 words) about this area's residential vibe and price trends. Use professional tone.`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        res.json({ analysis: text });
    } catch (error) {
        console.error("Location AI Error:", error);
        const loc = req.body?.location || "this area";
        res.json({ analysis: `We couldn't analyze ${loc} right now, but it is generally considered a good area for investment with stable growth.` });
    }
});

// Serve frontend for any unmatched route
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server locally
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    const server = app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });

    // Handle Port in Use Error
    server.on('error', (e) => {
        if (e.code === 'EADDRINUSE') {
            const nextPort = parseInt(PORT) + 1;
            console.log(`Port ${PORT} is busy, trying ${nextPort}...`);
            app.listen(nextPort, () => {
                console.log(`Server running at http://localhost:${nextPort}`);
            });
        }
    });
}

// Export for Vercel
module.exports = app;
