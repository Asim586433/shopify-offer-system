const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');
const WINDOW_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

app.use(cors());
app.use(express.json());
// Serve static frontend files for the demo
app.use(express.static(path.join(__dirname, '../frontend')));

// Helper to read DB
const readDB = () => {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        // Return structured default if file doesn't exist
        return { products: {} };
    }
};

// Helper to write DB
const writeDB = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
};

// Calculate median
const getMedian = (offers) => {
    if (!offers || offers.length === 0) return 0;
    const sorted = [...offers].map(o => o.offer_price).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 0) {
        return (sorted[mid - 1] + sorted[mid]) / 2;
    }
    return sorted[mid];
};

// Validate 24-hour window
const isWindowOpen = (windowStartTime) => {
    if (!windowStartTime) return true;
    const startTime = new Date(windowStartTime).getTime();
    const now = new Date().getTime();
    return (now - startTime) < WINDOW_DURATION_MS;
};


// 1. Submit an offer
app.post('/offer', (req, res) => {
    const { product_id, offer_price, user_id } = req.body;

    if (!product_id || !offer_price || !user_id) {
        return res.status(400).json({ error: 'Missing required fields: product_id, offer_price, user_id' });
    }

    const price = parseFloat(offer_price);
    if (isNaN(price) || price <= 0) {
        return res.status(400).json({ error: 'Invalid offer_price' });
    }

    const db = readDB();
    
    if (!db.products[product_id]) {
        // Initialize product if it doesn't exist
        db.products[product_id] = {
            id: product_id,
            name: `Product ${product_id}`,
            windowStartTime: new Date().toISOString(), // Window starts on the first offer
            offers: []
        };
    }

    const product = db.products[product_id];

    // Check if window is open
    if (!isWindowOpen(product.windowStartTime)) {
        return res.status(403).json({ 
            error: 'Offer window has closed.', 
            market_price: getMedian(product.offers) 
        });
    }

    // Add offer
    const newOffer = {
        offer_price: price,
        timestamp: new Date().toISOString(),
        user_id: user_id
    };

    product.offers.push(newOffer);
    writeDB(db);

    res.status(201).json({ message: 'Offer submitted successfully', offer: newOffer });
});


// 2. Get offers details
app.get('/offers', (req, res) => {
    const { product_id } = req.query;

    if (!product_id) {
        return res.status(400).json({ error: 'product_id is required' });
    }

    const db = readDB();
    const product = db.products[product_id];

    if (!product || !product.offers || product.offers.length === 0) {
        return res.status(200).json({
            product_id,
            total_offers: 0,
            lowest_offer: 0,
            highest_offer: 0,
            recent_offers: [],
            is_window_open: true
        });
    }

    const offers = product.offers;
    const prices = offers.map(o => o.offer_price);
    
    // Reverse offers array to get newest first, then slice last 20
    const recent_offers = [...offers].reverse().slice(0, 20).map(o => ({
        offer_price: o.offer_price,
        user_id: o.user_id, // Keep anonymous on frontend by obfuscating if needed
        timestamp: o.timestamp
    }));

    res.status(200).json({
        product_id,
        total_offers: offers.length,
        lowest_offer: Math.min(...prices),
        highest_offer: Math.max(...prices),
        recent_offers: recent_offers,
        is_window_open: isWindowOpen(product.windowStartTime),
        window_start_time: product.windowStartTime
    });
});


// 3. Get calculated market price
app.get('/market-price', (req, res) => {
    const { product_id } = req.query;

    if (!product_id) {
        return res.status(400).json({ error: 'product_id is required' });
    }

    const db = readDB();
    const product = db.products[product_id];

    if (!product || !product.offers || product.offers.length === 0) {
        return res.status(200).json({
            product_id,
            market_price: 0,
            is_final: false
        });
    }

    const isFinal = !isWindowOpen(product.windowStartTime);
    const median = getMedian(product.offers);

    res.status(200).json({
        product_id,
        market_price: median,
        is_final: isFinal
    });
});

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
});
