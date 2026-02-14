# Indian Real Estate Discovery Platform

## Project Overview
This project is a modern, AI-assisted real estate discovery platform meant for the Indian market. It leverages a structured dataset to provide intelligent property recommendations, focusing on data accuracy, premium UX, and trust.

## Key Features
- **Smart Search**: Filter by location, budget, configuration, and more.
- **AI Recommendations**: Explains *why* a property is a good match based on your preferences.
- **Data-Driven Insights**: Price per sqft analysis, RERA verification status, and amenities scoring.
- **Premium UI**: Designed with a clean, modern aesthetic inspired by top-tier real estate platforms.

## Tech Stack
- **Frontend**: Next.js / React
- **Backend**: Node.js (Express/NestJS) or Python (FastAPI)
- **Database**: PostgreSQL with PostGIS
- **AI**: Integration with OpenAI/Ollama for property analysis

## Setup Instructions

1.  **Prerequisites**:
    - Node.js (v18+)
    - PostgreSQL
    - Python (optional, for data processing)

2.  **Installation**:
    ```bash
    git clone <repo-url>
    cd project-root
    npm install
    ```

3.  **Running the App**:
    ```bash
    npm run dev
    ```

## Project Structure
- `/backend`: API server and business logic.
- `/frontend`: Next.js web application.
- `/data`: Dataset file (`train_part2.json` / `data.xlsx`).
- `/scripts`: Data processing and import scripts.

## Documentation
See [DESIGN_SPEC.md](./DESIGN_SPEC.md) for detailed architecture, UI wireframes, and API specifications.