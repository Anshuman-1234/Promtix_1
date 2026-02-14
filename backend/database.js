const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const XLSX = require('xlsx');

// Connect to SQLite database (use v2 just to be safe with schema)
const dbPath = path.resolve(__dirname, 'realestate_v2.db');
console.log(`Using database at: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');

        // We recreate the table to ensure schema matches the Excel data
        db.run("DROP TABLE IF EXISTS listings", () => {
            db.run(`CREATE TABLE listings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          listing_id TEXT,
          city TEXT,
          locality TEXT,
          property_type TEXT,
          price REAL,
          bhk INTEGER,
          bathrooms INTEGER,
          balconies INTEGER,
          furnishing TEXT,
          super_built_up_area INTEGER,
          built_up_area INTEGER,
          carpet_area INTEGER,
          floor INTEGER,
          total_floors INTEGER,
          parking TEXT,
          building_type TEXT,
          year_built INTEGER,
          age_years INTEGER,
          facing TEXT,
          amenities_count INTEGER,
          is_rera_registered INTEGER,
          rera_id TEXT,
          latitude REAL,
          longitude REAL,
          image_url TEXT
        )`, (err) => {
                if (err) {
                    console.error('Error creating table:', err.message);
                } else {
                    seedData();
                }
            });
        });
    }
});

function seedData() {
    console.log("Starting data import from data.xlsx...");
    try {
        const filePath = path.join(__dirname, '..', 'data.xlsx');
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        if (!rows || rows.length === 0) {
            console.log("No data found in excel file.");
            return;
        }

        const insert = db.prepare(`INSERT INTO listings (
            listing_id, city, locality, property_type, price, bhk, bathrooms, balconies, furnishing,
            super_built_up_area, built_up_area, carpet_area, floor, total_floors, parking,
            building_type, year_built, age_years, facing, amenities_count, is_rera_registered,
            rera_id, latitude, longitude, image_url
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

        let count = 0;

        // Random images for visual appeal since they differ
        const images = [
            "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1600596542815-22b4899975d2?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80"
        ];

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            rows.forEach((row) => {
                const randomImg = images[Math.floor(Math.random() * images.length)];

                // Clean data
                const price = typeof row.Price_INR === 'number' ? row.Price_INR : 0;
                const rera = (row.IsRERARegistered === 'Yes' || row.IsRERARegistered === true || row.IsRERARegistered === 1) ? 1 : 0;

                insert.run(
                    String(row.ListingID),
                    row.City,
                    row.Locality,
                    row.PropertyType,
                    price,
                    row.BHK,
                    row.Bathrooms,
                    row.Balconies,
                    row.Furnishing,
                    row.SuperBuiltUpArea_sqft,
                    row.BuiltUpArea_sqft,
                    row.CarpetArea_sqft,
                    row.Floor,
                    row.TotalFloors,
                    row.Parking,
                    row.BuildingType,
                    row.YearBuilt,
                    row.AgeYears,
                    row.Facing,
                    row.AmenitiesCount,
                    rera,
                    row.RERAID || null,
                    row.Latitude,
                    row.Longitude,
                    randomImg
                );
                count++;
            });

            db.run("COMMIT", (err) => {
                if (err) console.error("Transaction error:", err);
                else console.log(`Imported ${count} listings successfully from Excel.`);
            });
            insert.finalize();
        });

    } catch (error) {
        console.error("Error importing data:", error.message);
    }
}

module.exports = db;
