# FreshCart — Smart Grocery Delivery Platform

> Built for Amazon Hackathon 2026 | 10-30 min delivery | AI-powered shopping

## Live Demo

- **Frontend**: [amzon-final-project.vercel.app](https://amzon-final-project.vercel.app)
- **Backend API**: [whh6e7mwda.execute-api.ap-south-1.amazonaws.com](https://whh6e7mwda.execute-api.ap-south-1.amazonaws.com/debug)

---

## Problem Statement

Online grocery shopping lacks personalization, accessibility for elderly users, and social trust signals. FreshCart solves this with AI-powered smart features that make grocery shopping faster, smarter, and more inclusive.

---

## Key Features

### 1. Smart Cart — Occasion-Based Auto-Fill
Users describe what they're planning (movie night, breakfast, dinner party) and the system auto-generates a cart with relevant items, adjusted for number of people, budget, and urgency. Supports healthy/junk/mix modes for snack occasions.

### 2. Elder Mode — Voice-Powered WhatsApp-Style Ordering
A simplified interface for elderly family members to order groceries via voice. Uses Web Speech API for Hindi/English speech recognition + Groq LLaMA 3.1 AI for natural language understanding. Items are auto-added to the family delegate's cart with a "Mom asked for this" tag and confirm/reject buttons.

### 3. Cross-Platform Intelligence (Amazon Now + All Categories)
When a user buys electronics on the "All Categories" page (e.g., HP Laptop), then searches on Amazon Now, the AI suggests compatible quick-delivery accessories (USB cables, laptop stands). Powered by Groq AI with dynamic, non-hardcoded suggestions.

### 4. Social Commerce — Friends System
- Add friends by email (Google Auth)
- When a friend orders a product 3+ times, you see a heart badge on that product
- Leave comments/reviews visible only to friends
- "Popular with Friends" section on homepage

### 5. Allergy & Dietary Preferences
- Set allergies: gluten, lactose, nuts, egg, soy, shellfish, peanuts + custom
- Set dietary preferences: vegetarian, vegan, jain
- Warning popup when adding conflicting products with "Add Anyway" / "Don't Add" options

### 6. Split Cart
- Toggle split mode on the cart page
- Add roommates/family members by name
- Assign each item to a person or mark as "Shared" (split equally)
- Live per-person cost breakdown at checkout and in order history

### 7. Discount Progress Bar
- Visual progress indicator showing milestones:
  - ₹199 → Free delivery unlocked
  - ₹499 → 10% bulk discount unlocked
- Encourages households to consolidate orders

### 8. Frequently Bought Together
- Product pairing suggestions (add butter → suggests bread)
- Toast notification with quick-add buttons

### 9. Google Authentication
- One-click Google Sign In directly in navbar
- No separate login page — seamless UX
- User name and picture auto-populated

### 10. Location-Based Delivery
- Browser geolocation on login
- Reverse geocoding via OpenStreetMap Nominatim
- Shows real city name in navbar

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite 5 | Fast SPA with HMR |
| Styling | Tailwind CSS | Utility-first responsive design |
| Routing | React Router v6 | Client-side navigation |
| State | React Context + localStorage | Cart persistence, cross-tab sync |
| Auth | Google OAuth 2.0 (@react-oauth/google) | Secure authentication |
| AI | Groq (LLaMA 3.1 8B Instant) | Elder mode NLU, cross-platform suggestions |
| Speech | Web Speech API | Browser-native Hindi/English STT |
| Location | Geolocation API + Nominatim | Real-time city detection |
| Backend | Express.js on AWS Lambda | Serverless API |
| Database | DynamoDB (production) / JSON file (dev) | Users, orders, friendships, comments |
| IaC | AWS SAM (template.yaml) | One-command infrastructure deployment |
| Hosting | Vercel (frontend) + AWS (backend) | Global CDN + serverless |

---

## Architecture

```
User Browser
    ↓
Vercel CDN (React SPA)
    ↓ API calls
AWS API Gateway
    ↓
AWS Lambda (Express.js)
    ↓
DynamoDB (users, orders, friendships, comments)
    ↓
Groq AI API (NLU, cross-platform suggestions)
```

---

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── Navbar.jsx              # Search, categories dropdown, auth
│   │   ├── ProductCard.jsx         # Product grid cards with friend recs
│   │   ├── SmartCart.jsx           # Occasion-based cart builder
│   │   ├── AllergyWarning.jsx     # Dietary conflict popup
│   │   ├── CrossSuggestBanner.jsx # AI cross-platform suggestions
│   │   ├── ElderNotification.jsx  # "Mom added item" banner
│   │   ├── SuggestionToast.jsx    # Frequently bought together
│   │   └── StarRating.jsx         # Rating display
│   ├── context/
│   │   ├── AuthContext.jsx        # Google Auth + location + preferences
│   │   └── CartContext.jsx        # Cart state, split, allergy checks
│   ├── pages/
│   │   ├── Home.jsx               # Main store with deals, friends, products
│   │   ├── ProductDetail.jsx      # Product page with friend comments
│   │   ├── Cart.jsx               # Cart with split, discount bar
│   │   ├── Checkout.jsx           # Address, payment, order placement
│   │   ├── Orders.jsx             # Order history with prices, splits
│   │   ├── Friends.jsx            # Add/manage friends by email
│   │   ├── Preferences.jsx        # Allergy & dietary settings
│   │   ├── Elder.jsx              # WhatsApp-style voice ordering
│   │   ├── AllCategories.jsx      # Electronics/appliances store
│   │   ├── AllCategoryDetail.jsx  # Electronics product + checkout
│   │   └── Login.jsx              # Google Auth component
│   ├── data/
│   │   ├── products.json          # 36 grocery products with nutrition
│   │   ├── allCategoryProducts.json # Electronics catalog
│   │   └── elderProducts.json     # Elder mode product mappings
│   └── utils/
│       └── smartCart.js           # Smart cart recommendation engine
├── server/
│   ├── index.js                   # Express API (Lambda-compatible)
│   ├── lambda.js                  # AWS Lambda handler
│   ├── db-dynamo.js              # DynamoDB adapter
│   ├── template.yaml            # SAM CloudFormation template
│   └── package.json
├── vercel.json                   # Vercel deployment config
└── tailwind.config.js
```

---

## Local Development

```bash
# Frontend
npm install
npm run dev                    # → http://localhost:5173

# Backend (separate terminal)
cd server
npm install
node index.js                  # → http://localhost:3001
```

Create `server/.env`:
```
GROQ_API_KEY=your_groq_key_here
```

---

## Deployment

### Frontend → Vercel
1. Import repo on vercel.com
2. Set `VITE_API_URL` environment variable to your AWS API URL
3. Deploy

### Backend → AWS
```bash
cd server
sam build
sam deploy --guided
# Stack: freshcart-backend
# Region: ap-south-1
# GroqApiKey: your_key
```

---

## Scalability

| Current (Prototype) | Production |
|-------|-----------|
| JSON file DB | DynamoDB (infinite scale) |
| Single Lambda | Auto-scaling Lambda fleet |
| Static products | Real product catalog API |
| Browser speech | Amazon Transcribe |
| localStorage cart | Redis (cross-device sync) |
| Alert OTP | SMS via MSG91/Twilio |

The architecture supports millions of users with zero code changes — just swap the data layer (already abstracted in `db-dynamo.js`).

---

## Routes

| Path | Description |
|------|-------------|
| `/` | Homepage — products, deals, friend favorites |
| `/product/:id` | Product detail with reviews |
| `/cart` | Cart with split, discount progress |
| `/checkout` | Address + payment + order |
| `/orders` | Order history with price breakdown |
| `/friends` | Add/manage friends |
| `/preferences` | Allergy & dietary settings |
| `/all-categories` | Electronics store |
| `/all-categories/:id` | Electronics product + checkout |
| `/elder` | Elder voice ordering mode |

---

## Team

Built by Daras Kaur for Amazon ML Summer School Hackathon 2026.
