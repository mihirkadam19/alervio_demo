# Alervio UI Design Document (Updated with Wireframes)

## Layout Structure
- **Entry Screen**:  
  - App logo + tagline.  
  - Login / Signup buttons.  
  - Background with chatbot visual cue to set AI-first expectation.  

- **Top Navigation Toggle**:  
  - Persistent across app: **Discover | Scan Menu | Chat**.  
  - Highlights the current active section.  

- **Core Screens**:  
  - **Discover**: Ranked restaurant cards with feedback.  
  - **Chat**: Conversational assistant with results rail.  
  - **Scan Menu**: Upload + bucketed results view.  
  - **Restaurant Detail**: Partner restaurant info and matched items.  
  - **Menu View**: Category-based dish cards with safety labels.  
  - **Profile**: Allergens, dietary lifestyles, Generate ID.  

## Core Components
- **Auth**: Login, Signup, Profile setup.  
- **Profile Builder**: Allergen checkboxes, dietary lifestyle chips, Generate ID, Copy/Revoke.  
- **Restaurant Cards**: Name, rating, review count, distance, safety fit badge.  
- **Feedback Controls**: Like/Dislike buttons under every card, dish, or scan result.  
- **Scan Tool**: Upload photo, QR, or file → OCR → classification buckets.  
- **Safety Labels**: Safe, Avoid, Danger with rationale.  
- **Matched Profile Items**: Partner-only feature highlighting dishes relevant to user profile.  

## Interaction Patterns
- **Entry Flow**: Signup/Login → Profile completion → Generate ID.  
- **Discover Flow**: Browse cards → Give feedback → Click partner card → Detail → Menu.  
- **Chat Flow**: Type natural query → Get restaurant cards inline → Provide feedback.  
- **Scan Flow**: Upload menu → OCR results → Buckets (Safe, Avoid, Danger) → Feedback.  
- **Feedback Loop**: Like/dislike icons always visible. Submissions immediately influence session results.  
- **Error Handling**: Retry for OCR, manual location entry if denied, cached results offline.  

## Visual Design Elements & Color Scheme
- **Colors**:  
  - Primary: Deep Blue (#2C3988)  
  - Accent: Light Blue (#09C1F3)  
  - Safe: Green (#6CBE45)  
  - Avoid: Amber  
  - Danger: Red (#EF5C55)  
  - Neutral: Gray tones (#B4CCD3, #9AB7C1)  
- **Safety Buckets**: Distinct icons + colors (not color-only).  
- **Cards**: White surface with shadow for elevation.  
- **Navigation Toggle**: High-contrast highlight of active section.  

## Mobile, Web App, Desktop Considerations
- **Mobile**: Single-column, sticky bottom navigation, pull-to-refresh.  
- **Web App**: Two-column restaurant layout in Discover, chat on left, results on right.  
- **Desktop**: Three-column wide: filters left, content center, extra detail right.  

## Typography
- **Headings/CTAs**: Lab Grotesque Bold.  
- **Body/Labels**: Plus Jakarta Sans.  
- **Minimum sizes**: 16 px body, 14 px metadata.  
- **Rationale text**: concise with allergen highlights.  

## Accessibility
- **Contrast**: WCAG AA or better.  
- **Labels**: Each status bucket (Safe/Avoid/Danger) has text + icon + color.  
- **Navigation**: Full keyboard control with visible focus states.  
- **Screen Reader**: Clear ARIA roles for cards, buttons, feedback.  
- **Motion**: Reduced motion toggle for animated transitions.  
- **Tap Targets**: Large, >44px for mobile.  

---
