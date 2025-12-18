# Grapple Queens - Quick Setup Guide

## ✅ Prerequisites Installed

Before starting, make sure you have:
- ✅ Node.js 20+ installed
- ✅ npm or yarn package manager
- ✅ Git (for version control)
- ✅ Firebase CLI (`npm install -g firebase-tools`)
- ✅ A code editor (VS Code recommended)

## 🚀 Initial Setup (5 minutes)

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install Cloud Functions dependencies
cd functions
npm install
cd ..
```

### 2. Create Firebase Project

1. Go to https://console.firebase.google.com
2. Click "Add project"
3. Name it (e.g., "grapple-queens")
4. Enable Google Analytics (optional)
5. Create project

### 3. Initialize Firebase

```bash
# Login to Firebase
firebase login

# Initialize Firebase in this directory
firebase init

# Select these services:
# ☑ Firestore
# ☑ Functions
# ☑ Hosting
# ☑ Storage

# When prompted:
# - Choose "Use an existing project" → select your project
# - Firestore rules: Use existing firestore.rules
# - Firestore indexes: Use existing firestore.indexes.json
# - Functions language: TypeScript (already configured)
# - Install dependencies: No (we already did)
# - Public directory: out
# - Configure as single-page app: Yes
# - Storage rules: Use existing storage.rules
```

### 4. Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env.local
```

Now edit `.env.local` with your Firebase project details:

1. Go to Firebase Console → Project Settings → General
2. Scroll to "Your apps" → click "Web app" (</> icon)
3. Register app (name: "Grapple Queens Web")
4. Copy the config values into `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-ABC123XYZ
```

### 5. Download Service Account Key (for seeding)

1. Firebase Console → Project Settings → Service Accounts
2. Click "Generate new private key"
3. Save as `firebase-service-account.json` in project root
4. **⚠️ DO NOT commit this file** (already in .gitignore)

### 6. Deploy Firestore Rules & Indexes

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### 7. Seed the Database

```bash
npm run seed
```

This creates:
- 5 venues (SF, LA, Brooklyn, Austin, Seattle)
- 2 waivers
- 1 organizer
- 5 upcoming events
- 8 past events

### 8. Create Admin User

After seeding, you need to manually create an admin user in Firestore:

1. Go to Firebase Console → Firestore Database
2. Click "Start collection" → Name it "users"
3. Click "Add document"
4. Document ID: (your Firebase Auth UID - you'll get this after first sign-in)
5. Add fields:
   - `email` (string): your@email.com
   - `role` (string): admin
   - `displayName` (string): Your Name
   - `createdAt` (timestamp): (auto)
   - `uid` (string): (same as document ID)

### 9. Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000 🎉

## 📝 Next Steps

### Test the Site
- ✅ Browse upcoming events
- ✅ View event details
- ✅ Check past events archive
- ✅ View locations map
- ✅ Sign in (email magic link)
- ✅ RSVP to an event (requires auth)
- ✅ Access admin panel (requires admin role)

### Configure Instagram (Optional)

To enable Instagram feed sync:

1. Create a Facebook Developer account
2. Create an app with Instagram Basic Display
3. Get a long-lived access token
4. Configure Firebase function:
   ```bash
   firebase functions:config:set instagram.access_token="YOUR_TOKEN"
   ```
5. Test manually:
   ```bash
   firebase functions:call syncInstagramFeedManual
   ```

### Deploy to Production

```bash
# Build and deploy everything
npm run build
firebase deploy

# Or deploy individually:
npm run deploy:hosting     # Just the website
npm run deploy:functions   # Just Cloud Functions
npm run deploy:rules       # Just Firestore/Storage rules
```

## 🎨 Customization

### Update Branding

Edit these files:
- `tailwind.config.js` - Colors and theme
- `src/app/layout.tsx` - Meta tags and title
- `public/` - Add favicon, logo images

### Instagram Handle

Search for `@grapplequeens` and replace with your handle:
```bash
grep -r "grapplequeens" src/
```

### Google Analytics

Already configured! Just add your measurement ID to `.env.local`

## 🆘 Troubleshooting

### "Cannot find module 'firebase'"
```bash
npm install
```

### "Permission denied" on Firebase deploy
```bash
firebase login --reauth
```

### TypeScript errors
These are expected until you run `npm install`. After installation, restart your editor.

### Map not loading
Make sure Leaflet CSS is imported in `globals.css` and marker images are in `/public`.

### Admin panel shows "Access Denied"
Make sure your user document in Firestore has `role: "admin"`.

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [React Hook Form](https://react-hook-form.com/)
- [Leaflet Maps](https://leafletjs.com/)

## 💬 Need Help?

- Check the [full README](./README.md)
- Open an issue on GitHub
- Email: hello@grapplequeens.com

---

**Ready to roll! 🥋** Your Grapple Queens MVP is set up and ready for development.
