# Alervio MVP - Safe Dining for Everyone

**Scan a menu or ask questions!** Alervio helps people with dietary restrictions safely decide where to eat and what to order.

## 🍽️ About Alervio

Alervio is an AI-powered app that combines restaurant discovery, menu scanning, and conversational assistance to help people with dietary restrictions find safe places to eat. The app features:

- **Restaurant Discovery** - Find restaurants with safety ratings for your dietary needs
- **Menu Scanning** - Upload photos of menus and get instant safety analysis
- **AI Chat Assistant** - Ask natural language questions about safe dining options
- **Alervio ID** - Portable dietary profile for sharing with restaurants

## 🚀 Current Status

This is the **MVP frontend prototype** built in **design mode**. Currently implemented:

✅ **Entry Flow Complete**
- Welcome screen with branding
- Login/Signup authentication forms
- Comprehensive profile builder (allergies + dietary lifestyles)
- Alervio ID generation and success screen

🚧 **Next: Main App Sections**
- Top navigation toggle (Discover | Scan Menu | Chat)
- Restaurant discovery with safety ratings
- Menu scanning with safety buckets
- Conversational AI interface

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18.18 or later** - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

## 🛠️ Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd MVP_V1/alerviomvp1
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Open in Browser
Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

## 🧪 Testing the Entry Flow

The current prototype includes a complete user onboarding experience:

1. **Welcome Screen** - Click "Get Started" or "I Have an Account"
2. **Authentication** - Sign up with any email/password (mock authentication)
3. **Profile Builder** - Select allergies and dietary lifestyles through 3-step wizard
4. **Alervio ID Generation** - Receive your unique dietary profile ID
5. **Success Screen** - Copy your ID and continue to main app


## 📁 Project Structure

```
alerviomvp1/
├── documentation/           # Product requirements and UI design docs
│   ├── product_requirements_doc.md
│   └── ui_design_doc.md
├── src/
│   ├── app/                # Next.js App Router pages
│   ├── components/         # React components
│   │   ├── ui/            # shadcn/ui components
│   │   ├── EntryScreen.tsx
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   ├── ProfileBuilder.tsx
│   │   └── AlervioIdSuccess.tsx
│   ├── data/              # Mock data and profile options
│   ├── lib/               # Utilities
│   └── types/             # TypeScript type definitions
├── public/                # Static assets
└── package.json
```

## 🎨 Design System

The app uses a custom design system based on the requirements:

### Colors
- **Primary**: Deep Blue (#2C3988)
- **Accent**: Light Blue (#09C1F3)
- **Safe**: Green (#6CBE45)
- **Avoid**: Amber
- **Danger**: Red (#EF5C55)

### Components
- Built with [shadcn/ui](https://ui.shadcn.com/) for consistency and accessibility
- Custom components following Alervio design guidelines
- Mobile-first responsive design

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📖 Documentation

Detailed project documentation is available in the `/documentation` folder:

- **Product Requirements Document** - Complete feature specifications and user stories
- **UI Design Document** - Visual design guidelines, components, and interaction patterns

## 🎯 Development Roadmap

### Phase 1: Entry Flow ✅ COMPLETE
- Welcome screen and authentication
- Profile builder with allergen selection
- Alervio ID generation

### Phase 2: Navigation Shell 🚧 NEXT
- Top navigation toggle (Discover | Scan Menu | Chat)
- Basic routing between sections

### Phase 3: Core Features 📅 PLANNED
- Restaurant discovery with cards and feedback
- Menu scanning with safety analysis
- Chat interface with AI assistant

### Phase 4: Enhancements 📅 FUTURE
- Mobile responsive optimizations
- Advanced filtering options
- Enhanced scan functionality

## 🤝 Contributing

This is a design mode prototype. To contribute:

1. Review the documentation in `/documentation`
2. Follow the existing component patterns
3. Maintain the Alervio design system
4. Test all user flows thoroughly

## 🔒 Privacy & Data

This is a frontend prototype with mock authentication and data. In production:
- User data will be encrypted at rest and in transit
- GDPR and CCPA compliance will be implemented
- Alervio IDs will be securely generated and managed

## 📞 Support

For questions about this prototype:
- Review the product requirements document
- Check the UI design guidelines
- Examine existing component implementations

## 🏗️ Built With

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **shadcn/ui** - Component library
- **React 19** - UI library

---

**Status**: MVP Frontend Prototype (Entry Flow Complete)  
**Last Updated**: September 2024  
**Design Mode**: Frontend only, no backend integration
