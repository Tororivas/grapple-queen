# Grapple Queens MVP

A Firebase-hosted website for Grapple Queens — an Instagram community for women-only Brazilian Jiu-Jitsu and grappling open mats.

## 🎯 Purpose

Central hub to:
- Highlight Instagram content from the community
- List past open mats with photos and recaps
- Promote upcoming open mats with locations, RSVP, and waiver links

## 🏗️ Tech Stack

- **Framework**: Next.js 14 (App Router) with static export
- **Styling**: TailwindCSS with custom high-contrast theme
- **Backend**: Firebase (Hosting, Firestore, Auth, Functions, Storage)
- **Maps**: Leaflet with OpenStreetMap (no API keys needed)
- **Forms**: React Hook Form + Zod validation
- **UI Components**: Radix UI for accessible primitives

### Why Next.js?

- **Static Export**: Deploy pre-rendered pages to Firebase Hosting for fast performance
- **App Router**: Modern routing with server components where beneficial
- **Zero Config**: Works out of the box with minimal configuration
- **SEO Friendly**: Excellent meta tag and social sharing support
- **Developer Experience**: TypeScript, fast refresh, great tooling

## 📁 Project Structure

```
grapple-queen/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions CI/CD
├── functions/
│   ├── src/
│   │   └── index.ts            # Cloud Functions (RSVP, publish, Instagram sync)
│   ├── package.json
│   └── tsconfig.json
├── public/
│   └── marker-icon.png         # Leaflet map markers
├── scripts/
│   └── seed.ts                 # Database seed script
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx        # Home page
│   │   │   ├── about/
│   │   │   ├── safety/
│   │   │   ├── locations/
│   │   │   └── waiver/
│   │   ├── open-mats/
│   │   │   ├── page.tsx        # Upcoming events list
│   │   │   ├── past/
│   │   │   │   └── page.tsx    # Past events archive
│   │   │   └── [id]/
│   │   │       └── page.tsx    # Event detail page
│   │   ├── admin/              # Admin dashboard
│   │   ├── auth/               # Authentication pages
│   │   ├── layout.tsx          # Root layout
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── EventCard.tsx
│   │   ├── RsvpDrawer.tsx
│   │   ├── WaiverChip.tsx
│   │   ├── Map.tsx
│   │   ├── InstagramGrid.tsx
│   │   ├── Navigation.tsx
│   │   ├── Footer.tsx
│   │   └── AuthProvider.tsx
│   ├── lib/
│   │   ├── firebase.ts         # Firebase initialization
│   │   └── firestore.ts        # Firestore helper functions
│   └── types/
│       └── index.ts            # TypeScript type definitions
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── next.config.js
├── tailwind.config.js
└── package.json
```

## 🗄️ Data Model

### Firestore Collections

#### `events`
```typescript
{
  id: string;
  title: string;
  startAt: Timestamp;
  endAt: Timestamp;
  timezone: string;
  venueRef: string;              // Reference to venue doc
  description: string;
  hostOrgRef?: string;           // Reference to organizer doc
  isWomenOnly: boolean;          // Always true
  waiverRefs: string[];          // Array of waiver doc IDs
  rsvpOpen: boolean;
  capacity?: number;
  imageUrl?: string;
  tags: string[];                // ['gi', 'nogi', 'beginner-friendly', etc.]
  createdBy: string;             // User ID
  createdAt: Timestamp;
  updatedAt: Timestamp;
  status: 'draft' | 'published' | 'archived';
  searchText: string;            // Lowercase for client-side search
  geoHash: string;               // For location queries
  lat: number;
  lng: number;
  city: string;
  state: string;
}
```

#### `venues`
```typescript
{
  id: string;
  name: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  lat: number;
  lng: number;
  geoHash: string;
  website?: string;
  contactEmail?: string;
  phone?: string;
}
```

#### `waivers`
```typescript
{
  id: string;
  title: string;
  url: string;
  provider: 'googleForms' | 'jotform' | 'docuSign' | 'other';
  requiresAuth: boolean;
}
```

#### `rsvps`
```typescript
{
  id: string;
  eventRef: string;
  userRef: string;               // User ID
  email: string;
  createdAt: Timestamp;
  status: 'going' | 'waitlist' | 'canceled';
}
```

#### `media`
```typescript
{
  id: string;
  eventRef?: string;             // Optional - for event-specific media
  caption?: string;
  type: 'image' | 'video' | 'instagram';
  url: string;
  instagramEmbedHtml?: string;
  createdAt: Timestamp;
}
```

#### `users`
```typescript
{
  uid: string;
  email: string;
  role: 'member' | 'admin';
  displayName?: string;
  createdAt: Timestamp;
}
```

## 🔐 Security Rules

### Firestore

- **Public Read**: Events, venues, waivers, media (published only)
- **Authenticated Write**: Users can create/update their own RSVPs
- **Admin Write**: Full CRUD access to events, venues, waivers, media
- **Validation**: Schema validation for all write operations

### Storage

- **Public Read**: All uploaded images and media
- **Admin Write**: Only admins can upload event images
- **User Write**: Users can upload their own avatars

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- Firebase CLI: `npm install -g firebase-tools`
- Firebase project created

### Installation

1. **Clone and install**:
   ```bash
   cd grapple-queen
   npm install
   ```

2. **Configure Firebase**:
   ```bash
   firebase login
   firebase init
   # Select: Hosting, Firestore, Functions, Storage
   ```

3. **Set environment variables**:
   ```bash
   cp .env.example .env.local
   # Fill in your Firebase config values
   ```

4. **Install Functions dependencies**:
   ```bash
   cd functions
   npm install
   cd ..
   ```

### Development

```bash
# Run Next.js dev server
npm run dev

# Run Firebase emulators (optional)
firebase emulators:start

# Seed the database
npm run seed
```

Visit http://localhost:3000

### Build & Deploy

```bash
# Build Next.js for production
npm run build

# Deploy everything
npm run deploy

# Deploy specific services
npm run deploy:hosting
npm run deploy:functions
npm run deploy:rules
```

## 🔧 Cloud Functions

### `createRsvp`
Callable function to create an RSVP for an event.

**Input**:
```typescript
{ eventId: string, email: string }
```

**Validations**:
- User must be authenticated
- Event must exist and be published
- RSVP must be open
- Event must be in the future
- User hasn't already RSVP'd
- Checks capacity (assigns to waitlist if full)

### `publishEvent`
Callable function to publish a draft event (admin only).

**Input**:
```typescript
{ eventId: string }
```

**Actions**:
- Validates event data
- Fetches venue details
- Generates searchText for client-side filtering
- Generates geoHash for location queries
- Sets status to 'published'

### `syncInstagramFeed`
Scheduled function (runs every 6 hours) to fetch Instagram posts.

**Requirements**:
- Instagram Basic Display API access token
- Configured via Firebase config: `firebase functions:config:set instagram.access_token="YOUR_TOKEN"`

**Actions**:
- Fetches 25 most recent posts
- Saves to `media` collection
- Skips duplicates

### `syncInstagramFeedManual`
Callable function for manual Instagram sync (admin only).

## 📱 Instagram Integration

### Option 1: Embed (Recommended for MVP)

Use Instagram's oEmbed API to embed individual posts:

```typescript
const embedHtml = await fetch(
  `https://api.instagram.com/oembed?url=${postUrl}`
).then(r => r.json());
```

**Pros**:
- No authentication required
- Official embeds with Instagram's styling
- Automatic updates

**Cons**:
- Requires manual post URLs
- Limited to individual posts

### Option 2: Basic Display API

Use Instagram Basic Display API via Cloud Functions:

**Setup**:
1. Create Facebook Developer App
2. Add Instagram Basic Display product
3. Get long-lived access token
4. Store in Firebase config

**Pros**:
- Automated feed sync
- Access to captions, timestamps
- Batch import

**Cons**:
- Requires Facebook app approval
- Token refresh needed every 60 days
- Rate limits

## 🗺️ Site Map

```
/ (Home)
├── /open-mats (Upcoming events)
│   ├── /open-mats/[id] (Event detail)
│   └── /open-mats/past (Past events archive)
├── /locations (Map view)
├── /about (About Grapple Queens)
├── /safety (Safety policy)
├── /waiver (Waiver information)
├── /privacy (Privacy policy)
├── /terms (Terms of service)
├── /admin (Admin dashboard)
│   ├── /admin/events
│   ├── /admin/venues
│   └── /admin/media
└── /auth
    └── /auth/sign-in
```

## ♿ Accessibility

- **WCAG AA Compliant**: High contrast colors, 44px minimum touch targets
- **Keyboard Navigation**: All interactive elements accessible via keyboard
- **Screen Reader Support**: Semantic HTML, ARIA labels, skip links
- **Focus Indicators**: Clear, high-contrast focus rings
- **Reduced Motion**: Respects `prefers-reduced-motion`

## 🔒 Privacy & Safety

### Women-Only Policy

All events are women-only. The site reinforces this through:
- Prominent women-only badges on all event cards
- Clear statement in hero section
- Safety policy page

### Privacy

- **No Public Attendee Lists**: RSVP lists only visible to admins
- **Email Privacy**: User emails never exposed in UI
- **Analytics Consent**: Firebase Analytics with opt-in consent gate

## 📊 Analytics

Firebase Analytics tracks:
- `view_event`: Event detail page views
- `rsvp_submit`: RSVP form submissions
- `waiver_click`: Waiver link clicks

## 🧪 Testing

### Seed Data

Run the seed script to populate your Firestore with test data:

```bash
npm run seed
```

This creates:
- 5 venues across US cities
- 2 waivers
- 1 organizer
- 5 upcoming events
- 8 past events

### Manual Testing Checklist

- [ ] View upcoming events list with filters
- [ ] View event detail page
- [ ] Submit RSVP (authenticated)
- [ ] View past events archive
- [ ] Search past events
- [ ] View locations map
- [ ] Sign in with email (magic link)
- [ ] Admin: Create/edit/publish event
- [ ] Admin: Upload event image
- [ ] Responsive on mobile, tablet, desktop

## 🚢 Deployment

### Prerequisites

1. **Firebase Project**: Create at https://console.firebase.google.com
2. **GitHub Secrets**: Add to repository settings:
   - `FIREBASE_SERVICE_ACCOUNT`: Service account JSON
   - `FIREBASE_TOKEN`: Firebase CI token (`firebase login:ci`)
   - `FIREBASE_PROJECT_ID`: Your project ID
   - All `NEXT_PUBLIC_FIREBASE_*` variables

### CI/CD Workflow

The GitHub Action deploys on push to `main`:
1. Builds Next.js static export
2. Builds Cloud Functions
3. Deploys to Firebase Hosting
4. Deploys Functions
5. Updates Firestore and Storage rules

## 🗺️ Roadmap

### v1.0 MVP (Current)
- [x] Event listing and detail pages
- [x] RSVP functionality
- [x] Venue management
- [x] Instagram grid
- [x] Basic admin dashboard
- [x] Firestore security rules
- [x] Passwordless auth

### v1.1 Enhancements
- [ ] Faceted search (multiple filters)
- [ ] Event calendar view
- [ ] Email notifications for RSVPs
- [ ] Event reminders (24 hours before)
- [ ] Organizer portal (submit events for approval)
- [ ] User profiles with RSVP history

### v2.0 Community Features
- [ ] Community submissions (moderated)
- [ ] Event ratings and reviews (admins only)
- [ ] Private event photos (RSVP'd users only)
- [ ] Event check-in system
- [ ] Waitlist management
- [ ] Stripe integration for paid events

## 🙏 Contributing

This is a community project. Contributions welcome!

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Support

For questions or support:
- Email: hello@grapplequeens.com
- Instagram: [@grapplequeens](https://instagram.com/grapplequeens)

---

Built with 💜 for the women-only grappling community
