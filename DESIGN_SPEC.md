# Modern AI-Assisted Indian Real-Estate Discovery System - Design Specification

## 1. Executive Summary
This document outlines the design and architecture for a premium, AI-driven real estate discovery platform tailored for the Indian market. The system leverages structured data to provide intelligent recommendations, distinct from traditional listing sites.

---

## 2. User Interface & User Experience (UI/UX)

### Design Philosophy
- **Aesthetic**: Minimalist, premium, "AirBnb-style" clean lines.
- **Typography**: `Inter` for UI elements (clean, legible), `Playfair Display` for headings (premium feel).
- **Color Palette**:
    - **Primary**: Deep Emerald Green (`#0F4C3A`) - Trust, growth, premium nature.
    - **Secondary**: Gold Accent (`#D4AF37`) - Luxury highlights (used sparingly).
    - **Background**: Off-white/Cream (`#FAFAFA`) - Warmth, readability.
    - **Surface**: Pure White (`#FFFFFF`) with subtle shadows.
    - **Text**: Charcoal Grey (`#1A1A1A`) instead of pure black.
    - **Success/RERA**: Teel Green (`#2E8B57`).

### Wireframes & Screen Descriptions

#### A. Landing Page
- **Hero Section**: Full-width high-quality lifestyle image (modern Indian apartment interior).
    - **Center Overlay**: "Find Your Perfect Home in India."
    - **Smart Search Bar**: Floating blurred glass container.
        - Inputs: "City/Locality" (Autosuggest), "Budget Range", "BHK".
        - Button: "Search" (Primary Color).
- **Trust Strip**: Logos/Icons for "RERA Registered", "Verified Listings", "AI-Matched".
- **Featured Cities**: Circular cards for Mumbai, Bangalore, Delhi, Hyderabad.

#### B. Search & Filter UI (Sidebar/Modal)
- **Layout**: Split screen (Desktop) - Filters on Left (25%), Results on Right (75%).
- **Filters**:
    - **Location**: Multi-select pill box for localities.
    - **Budget**: Dual-handle slider (e.g., ₹20L - ₹5Cr+).
    - **Configuration**: Chips for [1 BHK] [2 BHK] [3 BHK] [3+ BHK].
    - **Property Type**: Checkboxes (Apartment, Villa, Plot).
    - **Area**: Slider for Carpet Area (sqft).
    - **Toggles**: [x] RERA Registered Only, [x] Ready to Move.

#### C. Results Page
- **View Options**: Grid View / Map View toggle.
- **Property Card**:
    - Image Carousel (lazy loaded).
    - **Header**: Price (₹1.5 Cr) | location icon locality.
    - **Specs**: 3 BHK • 1500 sqft • 5th Floor.
    - **Badges**: "RERA Verified" (Green outline).
    - **AI Insight**: "15% below market price" (Small highlight).
- **Sorting**: Dropdown (Price: Low-High, Recommendation Match, Newest).

#### D. Property Detail Page
- **Hero**: Large image grid (1 main + 4 smaller).
- **Main Content**:
    - **Title**: "Luxury 3BHK in Indiranagar, Bangalore".
    - **Price**: ₹2.1 Cr (₹14,000/sqft).
    - **Key Specs**: Grid with icons (Bathrooms, Balcony, Furnishing status).
- **AI Insight Panel (Distinct Section)**:
    - *Header*: "Why this matches you"
    - *Content*: "This property fits your preference for high-floor apartments and is within 2km of your office hub. The price per sqft is reasonable for Indiranagar."
- **Data Tables**: Amenities list, Floor plan placeholder, RERA ID.
- **Map**: Interactive leaflet map showing property location.

#### E. AI Recommendation Layout
- A dedicated section "Recommended for You" appearing after 3-4 search results or on the dashboard.
- **Card**: "Top Pick" badge. Gold border.
- **Explanation**: "Selected because it matches your 3 BHK requirement and aligns with your budget optimizations."

---

## 3. Backend Architecture

### Tech Stack
- **Language**: Node.js (TypeScript) or Python (FastAPI). *Recommendation: Node.js for scalable I/O.*
- **Datastore**: PostgreSQL (Relational data + GeoSpatial extensions `PostGIS`).
- **AI Engine**: OpenAI GPT-4o-mini or Local LLM (via Ollama) wrapper.
- **Caching**: Redis (for search query results).

### Architecture Diagram (Textual)
```mermaid
graph TD
    Client[Web Client (React/Next.js)] <-->|REST API| LB[Load Balancer]
    LB <--> API[API Gateway / Backend Service]
    
    subgraph Data Layer
        API <--> DB[(PostgreSQL + PostGIS)]
        API <--> Redis[(Redis Cache)]
    end
    
    subgraph AI Layer
        API -->|Context + Candidate IDs| AI_Service[AI Inference Engine]
        AI_Service -->|Ranking + Explanations| API
    end
```

### Data Flow
1.  **Search**: User submits filters -> SQL Query executes with `WHERE` clauses -> Returns raw rows (Limit 50).
2.  **Enrichment**: Backend calculates `PricePerSqft`, `Age`, `ValueScore` (heuristic).
3.  **AI Processing**:
    - Top 10 results are sent to AI Service prompt as JSON.
    - AI generates a natural language summary and "Match Reason" for the top 3.
4.  **Response**: Merged JSON (Listing Data + AI Annotations) sent to frontend.

---

## 4. Database Schema (PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE listings (
    listing_id VARCHAR(50) PRIMARY KEY,
    city VARCHAR(50) NOT NULL,
    locality VARCHAR(100) NOT NULL,
    
    -- Price & Area
    price_inr DECIMAL(15, 2) NOT NULL,
    price_per_sqft DECIMAL(10, 2), -- Derived/Cached
    carpet_area_sqft INT,
    built_up_area_sqft INT,
    super_built_up_area_sqft INT,
    
    -- Config
    property_type VARCHAR(50), -- Apartment, Villa
    bhk INT,
    bathrooms INT,
    balconies INT,
    furnishing VARCHAR(50), -- Fully, Semi, Unfurnished
    
    -- Physical Attributes
    floor_num INT,
    total_floors INT,
    facing VARCHAR(20), -- North, East...
    parking VARCHAR(50),
    amenities_count INT DEFAULT 0,
    
    -- Building Details
    building_type VARCHAR(50),
    year_built INT,
    age_years INT,
    
    -- Verification
    is_rera_registered BOOLEAN DEFAULT FALSE,
    rera_id VARCHAR(50),
    
    -- Location
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    geom GEOGRAPHY(POINT, 4326), -- For geospatial search
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_listings_location ON listings (city, locality);
CREATE INDEX idx_listings_price ON listings (price_inr);
CREATE INDEX idx_listings_bhk ON listings (bhk);
CREATE INDEX idx_listings_geom ON listings USING GIST (geom);
```

---

## 5. API Contract Examples

### 1. Structure Search
**POST** `/api/v1/properties/search`
**Request:**
```json
{
  "city": "Bangalore",
  "locality": ["Whitefield", "Marathahalli"],
  "budget_min": 5000000,
  "budget_max": 15000000,
  "bhk": [2, 3],
  "min_carpet_area": 1000
}
```
**Response:**
```json
{
  "total": 45,
  "page": 1,
  "data": [
    {
      "listing_id": "L12345",
      "price": 8500000,
      "loc": "Whitefield",
      "specs": { "bhk": 2, "area": 1200 },
      "metrics": { "price_per_sqft": 7083 }
    }
    // ...
  ]
}
```

### 2. AI Recommendation
**POST** `/api/v1/ai/recommend`
**Request:**
```json
{
  "user_preferences": "I need a quiet place near IT parks, good for a family of 4.",
  "candidate_listing_ids": ["L12345", "L67890"]
}
```
**Response:**
```json
{
  "recommendations": [
    {
      "listing_id": "L12345",
      "match_score": 0.95,
      "reason": "Located in Whitefield (IT Hub), this 2BHK has high amenities count suitable for families and is priced competitively."
    }
  ]
}
```

---

## 6. AI Prompt Strategy

**Goal**: The AI should act as a "Real Estate Consultant", not just a data regurgitator.

**System Prompt:**
```text
You are an expert Indian Real Estate Consultant. Your goal is to analyze specific property listings against user requirements and provide helpful, honest, and persuasive advice.
You do not have access to real-time data; rely ONLY on the property JSON provided in the context.
Output must be strictly valid JSON.
```

**Task Prompt Template:**
```text
User Preferences: "{user_query}"

Analyze the following top 3 property candidates:
[
  { "id": "L1", "loc": "Indiranagar", "price": 2.5Cr, "amenities": 15, "bhk": 3, "rera": true },
  ...
]

For each candidate, generate:
1. "selling_point": A one-sentence hook.
2. "pros": List of top 3 advantages tailored to user.
3. "cons": Potential downsides based on data (e.g., if price_per_sqft is high, or floor is 0).

Output JSON format: { "L1": { ... }, "L2": { ... } }
```

---

## 7. End-to-End User Flow

1.  **Onboarding**: User lands on standard home page. No login required initially.
2.  **Discovery**: User enters "3 BHK in Pune under 1 Cr".
3.  **Refinement**: System shows broad results. User toggles "RERA Only". Result count updates.
4.  **Deep Dive**: User clicks a property. Sees map, amenities.
5.  **AI Assist**: User clicks "Compare with similar". AI generates a comparison table highlighting distinct features (e.g., "Property A has a larger carpet area, but Property B is new construction").
6.  **Action**: User clicks "Contact Seller" or "Schedule Visit".
