# PRD — Alervio (Based on Wireframes)

## 1. Elevator Pitch
Alervio helps people with dietary restrictions safely decide where to eat and what to order. The app combines an AI chatbot for discovery, a dedicated Scan Menu tool for quick dish checks, and partner restaurant detail pages with menu intelligence. Users create a dietary profile, generate an Alervio ID, and use structured feedback (like/dislike) to refine results. Navigation is clear with a top toggle across Discover, Scan Menu, and Chat.

## 2. Who is this app for
- **Primary**: Diners with allergies, conditions, or lifestyle diets  
- **Secondary**: Parents, caregivers, health-conscious diners  
- **Context**: Restaurant discovery and at-table decision-making  
- **Pain points**: Lack of clear safety signals, hidden ingredients, stress of ordering under time pressure

## 3. Functional Requirements

### Must have v1
1. **Entry & Profile Setup**
   - Sign up / Log in screen.  
   - Profile form: allergens (gluten, wheat, soy, etc.), custom dietary lifestyle (vegan, kosher, keto, etc.).  
   - Button: **Generate ID** → Alervio ID created after profile is complete.  
   - Copy/revoke Alervio ID available in profile.

2. **Navigation**
   - Top toggle bar with three sections:  
     - **Discover**  
     - **Scan Menu**  
     - **Chat**  

3. **Discover Section**
   - Shows a ranked list of restaurants (partner and non-partner).  
   - Cards: name, rating/review, distance, safety fit badge.  
   - Inline **like/dislike buttons** for feedback.  
   - Clicking partner restaurant → opens **Restaurant Detail**.  

4. **Chat Section**
   - Conversational AI assistant.  
   - Users can ask “Where can I eat near me?” or refine queries.  
   - Restaurant suggestions appear below chat with safety indicators.  
   - Inline **like/dislike feedback** and optional text.  

5. **Scan Menu Section**
   - Upload flow: photo, QR, or PDF of menu.  
   - OCR + classification into three buckets: **Safe, Avoid, Danger**.  
   - Results screen shows grouped dish cards under each bucket.  
   - Feedback button at bottom (like/dislike + issue type).  
   - Local history: last 10 scans stored with delete option.  
   - Disclaimer: “Indicative list — please confirm with restaurant staff.”  

6. **Restaurant Detail (for partners)**
   - Restaurant name, rating, contact info, hours.  
   - “Matched Profile Items” list showing dishes aligned to profile.  
   - Feedback button for restaurant-level accuracy.  
   - Entry point into **Menu View**.  

7. **Menu View (for partners)**
   - Category tabs (e.g., Starters, Mains, Desserts).  
   - Dish cards: name, classification (Safe/Caution/Unsafe), rationale.  
   - Dish detail drawer with ingredients/cross-contact notes.  
   - Inline like/dislike feedback.  

### Later
- POS integrations (Toast, Clover, Square).  
- Portable Alervio ID sharing across venues.  
- Nutrition analytics (macros, risk alerts).  
- Restaurant dashboards and crew alerts.  
- Community reviews, gamified trust signals.  
- Native iOS/Android and kiosk/tablet apps.

### Non Functional
- **Performance**: P95 under 3 seconds for search, chat, and scan results.  
- **Privacy**: GDPR/CCPA aligned, encrypted at rest and in transit.  
- **Reliability**: 99.9% monthly uptime target.  
- **Accessibility**: Color-safe, WCAG AA compliant, min 16px font.

### Integrations & Data
- Google Places API for location + search.  
- USDA FDC for baseline nutrition data.  
- Inputs: user profile, chat prompts, scans, feedback.  
- Outputs: analytics, Alervio ID export, feedback telemetry.

### Success Metrics
- 40–50% profile completion + Alervio ID generated in first session.  
- 3+ chat turns or restaurant searches per week.  
- 30–40% of users upload at least one menu scan.  
- 25% submit feedback via like/dislike.  
- Week-over-week retention growth in first 8 weeks.

## 4. User Stories

**Profile and ID**  
As a diner, I want to generate an Alervio ID after profile setup so I can reuse my preferences.  
- Given a completed profile, when I tap “Generate ID,” then an ID is created and shown with copy/revoke options.  

**Discover**  
As a diner, I want a ranked list of restaurants with clear safety signals so I can pick one quickly.  
- When I open Discover, I see a list of cards with safety badges and like/dislike feedback.  

**Chat**  
As a diner, I want to type natural queries so I can find safe restaurants without filters.  
- When I ask “Find me Thai near me, peanut allergy,” results appear below chat within 3 seconds.  

**Scan Menu**  
As a diner, I want to upload a menu photo so I can instantly see which dishes are safe or unsafe.  
- After upload, I see results bucketed into Safe, Avoid, and Danger within 3 seconds.  
- I can submit feedback if classifications are wrong.  

**Restaurant Detail**  
As a diner, I want to see matched profile dishes in partner restaurants so I know what’s safe for me.  
- When I open a partner restaurant, I see highlighted “Matched Profile Items” with feedback controls.  

**Menu View**  
As a diner, I want to see dish-level safety labels so I can order confidently.  
- When I open a menu, I see Safe/Caution/Unsafe labels with rationales.  

**Errors and Edges**  
- Location denied → prompt for manual entry.  
- Scan parse fails → retry option + manual note.  
- No data available → neutral results with staff disclaimer.  
- Offline → cached results with stale marker.

## 5. User Interface

### Entry Screen
- Login / Signup buttons.  
- Tagline: “Scan a menu or ask questions!”  
- Background: subtle chatbot visual cue.  

### Profile
- Allergens (checkboxes).  
- Dietary lifestyles (vegan, kosher, keto, etc.).  
- Generate ID button.  
- Submit button to save profile.  

### Discover
- Top toggle bar (Discover / Scan Menu / Chat).  
- Restaurant cards with rating, review, safety badge.  
- Like/dislike buttons under each card.  

### Chat
- Full-width chat window with sticky input.  
- Results rail below messages.  
- Feedback: like/dislike icons on each card.  

### Scan Menu
- Upload pic button (camera or file).  
- Results bucketed into Safe / Avoid / Danger columns.  
- Disclaimer banner at top.  
- Feedback button at bottom.  

### Restaurant Detail
- Header: restaurant name, rating, contact, hours.  
- Matched Profile Items list.  
- Feedback button.  

### Menu View
- Category tabs.  
- Dish cards with Safe/Caution/Unsafe tags.  
- Feedback and favorite actions.  

### Accessibility
- High contrast color palette.  
- Clear iconography for Safe/Avoid/Danger (not just colors).  
- Keyboard and screen reader support.  
