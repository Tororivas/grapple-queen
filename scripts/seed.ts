import * as admin from 'firebase-admin';
import { encode as encodeGeohash } from 'ngeohash';

// Initialize Firebase Admin
// Try to use service account first, fall back to application default credentials
try {
  const serviceAccount = require('../firebase-service-account.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
} catch (error) {
  // If service account key doesn't exist, use application default credentials
  // This works when authenticated via Firebase CLI
  admin.initializeApp({
    projectId: 'grapple-queens',
  });
}

const db = admin.firestore();

// ===== SEED DATA =====

const venues = [
  {
    id: 'venue-sf-1',
    name: 'Mission Grappling Academy',
    address1: '2850 Mission St',
    address2: 'Suite 200',
    city: 'San Francisco',
    state: 'CA',
    country: 'USA',
    postalCode: '94110',
    lat: 37.7516,
    lng: -122.4187,
    website: 'https://example.com/mga',
    contactEmail: 'info@example.com',
  },
  {
    id: 'venue-la-1',
    name: 'Venice Beach BJJ',
    address1: '1515 Pacific Ave',
    address2: '',
    city: 'Los Angeles',
    state: 'CA',
    country: 'USA',
    postalCode: '90291',
    lat: 33.9850,
    lng: -118.4695,
    website: 'https://example.com/vbbjj',
  },
  {
    id: 'venue-ny-1',
    name: 'Brooklyn Grappling Club',
    address1: '123 Bedford Ave',
    address2: '3rd Floor',
    city: 'Brooklyn',
    state: 'NY',
    country: 'USA',
    postalCode: '11249',
    lat: 40.7192,
    lng: -73.9573,
  },
  {
    id: 'venue-austin-1',
    name: 'South Austin BJJ',
    address1: '4500 S Congress Ave',
    address2: '',
    city: 'Austin',
    state: 'TX',
    country: 'USA',
    postalCode: '78745',
    lat: 30.2127,
    lng: -97.7785,
  },
  {
    id: 'venue-seattle-1',
    name: 'Capitol Hill Martial Arts',
    address1: '1420 12th Ave',
    address2: '',
    city: 'Seattle',
    state: 'WA',
    country: 'USA',
    postalCode: '98122',
    lat: 47.6155,
    lng: -122.3166,
  },
];

const waivers = [
  {
    id: 'waiver-general',
    title: 'General Liability Waiver',
    url: 'https://forms.gle/example-general-waiver',
    provider: 'googleForms' as const,
    requiresAuth: false,
  },
];

const organizers = [
  {
    id: 'org-gq',
    name: 'Grapple Queens',
    instagram: '@grapplequeens',
    site: 'https://grapplequeens.com',
    email: 'hello@grapplequeens.com',
  },
];

// Generate upcoming events
const upcomingEvents = [
  {
    title: 'Women-Only Open Mat - Mission District',
    venueRef: 'venue-sf-1',
    description: 'Join us for a welcoming open mat session for all skill levels. Gi and nogi rolling available. This is a safe space for women and non-binary folks to train together.',
    tags: ['gi', 'nogi', 'all-levels', 'beginner-friendly'],
    daysFromNow: 7,
    duration: 2,
  },
  {
    title: 'Sunday Morning Rolls - Venice Beach',
    venueRef: 'venue-la-1',
    description: 'Start your Sunday with some light rolling by the beach! Open to all experience levels. Nogi only.',
    tags: ['nogi', 'all-levels', 'morning'],
    daysFromNow: 10,
    duration: 2.5,
  },
  {
    title: 'Women\'s Gi Open Mat - Brooklyn',
    venueRef: 'venue-ny-1',
    description: 'Gi-focused open mat with optional technique sharing. Great for working on your fundamentals in a supportive environment.',
    tags: ['gi', 'all-levels', 'technique'],
    daysFromNow: 14,
    duration: 2,
  },
  {
    title: 'Beginner-Friendly Open Mat - Austin',
    venueRef: 'venue-austin-1',
    description: 'New to BJJ? This open mat is perfect for beginners! Experienced practitioners will be available to help with basics. Gi and nogi welcome.',
    tags: ['gi', 'nogi', 'beginner-friendly', 'fundamentals'],
    daysFromNow: 21,
    duration: 2,
  },
  {
    title: 'Advanced Women\'s Training - Seattle',
    venueRef: 'venue-seattle-1',
    description: 'For blue belt and above. Higher intensity rolling with competition prep mindset. Nogi only.',
    tags: ['nogi', 'advanced', 'competition-prep'],
    daysFromNow: 28,
    duration: 2,
  },
];

// Generate past events
const pastEvents = [
  {
    title: 'Summer Open Mat Celebration - SF',
    venueRef: 'venue-sf-1',
    description: 'Our biggest open mat of the summer with potluck afterwards!',
    tags: ['gi', 'nogi', 'all-levels', 'social'],
    daysAgo: 30,
    duration: 3,
  },
  {
    title: 'Women\'s Grappling Workshop - LA',
    venueRef: 'venue-la-1',
    description: 'Special workshop focusing on escapes and defensive techniques.',
    tags: ['gi', 'workshop', 'defense'],
    daysAgo: 45,
    duration: 2.5,
  },
  {
    title: 'Monthly Brooklyn Open Mat',
    venueRef: 'venue-ny-1',
    description: 'Our regular monthly gathering for NYC grapplers.',
    tags: ['gi', 'nogi', 'all-levels'],
    daysAgo: 60,
    duration: 2,
  },
  {
    title: 'Spring Training Camp - Austin',
    venueRef: 'venue-austin-1',
    description: 'Full day training camp with multiple sessions.',
    tags: ['gi', 'nogi', 'all-levels', 'intensive'],
    daysAgo: 90,
    duration: 6,
  },
  {
    title: 'Seattle Women\'s Open Mat',
    venueRef: 'venue-seattle-1',
    description: 'Inaugural women-only open mat in Seattle!',
    tags: ['gi', 'nogi', 'all-levels'],
    daysAgo: 120,
    duration: 2,
  },
  {
    title: 'Holiday Open Mat - San Francisco',
    venueRef: 'venue-sf-1',
    description: 'End of year celebration with rolling and gift exchange.',
    tags: ['gi', 'nogi', 'all-levels', 'social'],
    daysAgo: 150,
    duration: 3,
  },
  {
    title: 'Competition Prep - LA',
    venueRef: 'venue-la-1',
    description: 'Focused training for upcoming IBJJF tournament.',
    tags: ['gi', 'competition-prep', 'advanced'],
    daysAgo: 180,
    duration: 2,
  },
  {
    title: 'Fundamentals Workshop - Brooklyn',
    venueRef: 'venue-ny-1',
    description: 'Back to basics workshop for all levels.',
    tags: ['gi', 'fundamentals', 'all-levels'],
    daysAgo: 210,
    duration: 2.5,
  },
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...\n');

    // Seed venues
    console.log('📍 Seeding venues...');
    for (const venue of venues) {
      const geoHash = encodeGeohash(venue.lat, venue.lng, 7);
      await db.collection('venues').doc(venue.id).set({
        ...venue,
        geoHash,
      });
      console.log(`  ✓ ${venue.name}`);
    }

    // Seed waivers
    console.log('\n📄 Seeding waivers...');
    for (const waiver of waivers) {
      await db.collection('waivers').doc(waiver.id).set(waiver);
      console.log(`  ✓ ${waiver.title}`);
    }

    // Seed organizers
    console.log('\n👥 Seeding organizers...');
    for (const org of organizers) {
      await db.collection('organizers').doc(org.id).set(org);
      console.log(`  ✓ ${org.name}`);
    }

    // Seed upcoming events
    console.log('\n📅 Seeding upcoming events...');
    for (const eventTemplate of upcomingEvents) {
      const venue = venues.find((v) => v.id === eventTemplate.venueRef)!;
      const startAt = new Date();
      startAt.setDate(startAt.getDate() + eventTemplate.daysFromNow);
      startAt.setHours(10, 0, 0, 0); // 10 AM

      const endAt = new Date(startAt);
      endAt.setHours(startAt.getHours() + eventTemplate.duration);

      const geoHash = encodeGeohash(venue.lat, venue.lng, 7);

      const eventData = {
        title: eventTemplate.title,
        startAt: admin.firestore.Timestamp.fromDate(startAt),
        endAt: admin.firestore.Timestamp.fromDate(endAt),
        timezone: 'America/Los_Angeles',
        venueRef: eventTemplate.venueRef,
        description: eventTemplate.description,
        hostOrgRef: 'org-gq',
        isWomenOnly: true,
        waiverRefs: ['waiver-general', 'waiver-covid'],
        rsvpOpen: true,
        capacity: 30,
        tags: eventTemplate.tags,
        createdBy: 'seed-script',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        status: 'published',
        searchText: `${eventTemplate.title} ${eventTemplate.description} ${venue.city}`.toLowerCase(),
        geoHash,
        lat: venue.lat,
        lng: venue.lng,
        city: venue.city,
        state: venue.state,
      };

      await db.collection('events').add(eventData);
      console.log(`  ✓ ${eventTemplate.title} (in ${eventTemplate.daysFromNow} days)`);
    }

    // Seed past events
    console.log('\n📚 Seeding past events...');
    for (const eventTemplate of pastEvents) {
      const venue = venues.find((v) => v.id === eventTemplate.venueRef)!;
      const startAt = new Date();
      startAt.setDate(startAt.getDate() - eventTemplate.daysAgo);
      startAt.setHours(10, 0, 0, 0);

      const endAt = new Date(startAt);
      endAt.setHours(startAt.getHours() + eventTemplate.duration);

      const geoHash = encodeGeohash(venue.lat, venue.lng, 7);

      const eventData = {
        title: eventTemplate.title,
        startAt: admin.firestore.Timestamp.fromDate(startAt),
        endAt: admin.firestore.Timestamp.fromDate(endAt),
        timezone: 'America/Los_Angeles',
        venueRef: eventTemplate.venueRef,
        description: eventTemplate.description,
        hostOrgRef: 'org-gq',
        isWomenOnly: true,
        waiverRefs: ['waiver-general'],
        rsvpOpen: false,
        tags: eventTemplate.tags,
        createdBy: 'seed-script',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        status: 'published',
        searchText: `${eventTemplate.title} ${eventTemplate.description} ${venue.city}`.toLowerCase(),
        geoHash,
        lat: venue.lat,
        lng: venue.lng,
        city: venue.city,
        state: venue.state,
      };

      await db.collection('events').add(eventData);
      console.log(`  ✓ ${eventTemplate.title} (${eventTemplate.daysAgo} days ago)`);
    }

    console.log('\n✅ Database seed completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
