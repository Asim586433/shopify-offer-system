# Simple Shopify Offer System MVP

This project contains everything needed to run a simple, MVP-level offer system for a Shopify store. It consists of a lightweight Node.js/Express backend API using a simple JSON database, and a Shopify Liquid snippet for the frontend.

## Features Included
1. **Submit Offer**: Users can submit a price offer for a specific product.
2. **Display Stats**: The frontend fetches and displays the Lowest Offer, Highest Offer, Total Offers, and Current Market Price (Median).
3. **Recent Offers List**: Shows the last 20 anonymous offers (obscured user IDs and timestamps).
4. **24-Hour Window Logic**: 
   - A window for a product starts when the first offer is made.
   - After 24 hours (calculated server-side), the `/offer` endpoint rejects new submissions.
   - The frontend locks down, entirely removing the form and replacing it with just the "Final Market Price".

---

## 1. Setup Instructions (Backend API)

1. Ensure [Node.js](https://nodejs.org/) is installed on your server (or locally for testing).
2. Open terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
3. Install the dependencies (Express and CORS):
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   node server.js
   ```
5. The API will start on `http://localhost:3000`. 
   > **Note**: For production, you will need to host this backend on a service like Heroku, Render, or Vercel, and update the `API_BASE_URL` in your `.liquid` file to match your live domain.

## Database Schema (MVP)
The backend uses a simple `database.json` file. It structure:
```json
{
  "products": {
    "101": {
      "id": "101",
      "name": "Product 101",
      "windowStartTime": "2026-04-02T00:00:00.000Z",
      "offers": [
        { "offer_price": 10, "timestamp": "2026-04-02T00:10:00.000Z", "user_id": "anon-1" }
      ]
    }
  }
}
```
- `windowStartTime` dictates when the product's 24-hour limit began.
- The dummy data for product ID 101 has been pre-seeded.

---

## 2. Setup Instructions (Shopify Frontend)

1. Open your Shopify Admin panel.
2. Go to **Online Store > Themes > Actions > Edit code**.
3. Under the **Snippets** folder, click **Add a new snippet**:
   - Name it: `offer-form.liquid`
4. Copy and paste the entire contents of `frontend/offer-form.liquid` into this new snippet and save.
5. In your `product.liquid` or `main-product.liquid` (under the **Sections** folder, depending on your theme), locate where you want the offer box to appear (e.g., right under the 'Add to Cart' button).
6. Add the following Liquid render tag:
   ```liquid
   {% render 'offer-form' %}
   ```
7. *Important:* Inside the snippet, the URL is currently targeting localhost (`const API_BASE_URL = 'http://localhost:3000';`). Change this when you launch the actual backend.

---

## Project Timeline & Estimate

Based on this fixed-scope MVP implementation:
* **Estimated Timeline in Days:** Developed and delivered within 1 day (Rapid MVP creation). Full manual production deployment and testing support by a developer would take 2-3 Days.
* **Fixed Price Suggestion for MVP:** For the scope delivered in this repository, standard freelance pricing would suggest roughly **$800 - $1,200**. This reflects building, styling, and architecting an isolated system from scratch, plus integration consulting for standard Shopify themes.
