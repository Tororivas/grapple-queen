'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, Timestamp } from 'firebase/firestore';
import { encode as encodeGeohash } from 'ngeohash';

export default function SeedPage() {
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const seedDatabase = async () => {
    setLoading(true);
    setStatus('Starting seed...\n\n');

    try {
      // Venues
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
          address1: '1800 Ocean Front Walk',
          city: 'Los Angeles',
          state: 'CA',
          country: 'USA',
          postalCode: '90291',
          lat: 33.9850,
          lng: -118.4695,
          website: 'https://example.com/vbbjj',
          contactEmail: 'contact@example.com',
        },
        {
          id: 'venue-ny-1',
          name: 'Brooklyn Grappling Club',
          address1: '123 Bedford Ave',
          city: 'Brooklyn',
          state: 'NY',
          country: 'USA',
          postalCode: '11211',
          lat: 40.7178,
          lng: -73.9577,
          website: 'https://example.com/bgc',
          contactEmail: 'hello@example.com',
        },
        {
          id: 'venue-tx-1',
          name: 'Austin BJJ Collective',
          address1: '500 E 6th St',
          city: 'Austin',
          state: 'TX',
          country: 'USA',
          postalCode: '78701',
          lat: 30.2672,
          lng: -97.7431,
          website: 'https://example.com/abc',
          contactEmail: 'info@example.com',
        },
        {
          id: 'venue-wa-1',
          name: 'Seattle Women\'s Grappling',
          address1: '1400 1st Ave',
          city: 'Seattle',
          state: 'WA',
          country: 'USA',
          postalCode: '98101',
          lat: 47.6097,
          lng: -122.3331,
          website: 'https://example.com/swg',
          contactEmail: 'contact@example.com',
        },
      ];

      setStatus(prev => prev + '📍 Seeding venues...\n');
      for (const venue of venues) {
        const geoHash = encodeGeohash(venue.lat, venue.lng, 7);
        await setDoc(doc(db, 'venues', venue.id), {
          ...venue,
          geoHash,
        });
        setStatus(prev => prev + `  ✓ ${venue.name}\n`);
      }

      // Waivers
      setStatus(prev => prev + '\n📋 Seeding waivers...\n');
      const waivers = [
        {
          id: 'waiver-standard',
          title: 'Standard Liability Waiver',
          url: 'https://example.com/waiver-standard.pdf',
          required: true,
        },
      ];

      for (const waiver of waivers) {
        await setDoc(doc(db, 'waivers', waiver.id), waiver);
        setStatus(prev => prev + `  ✓ ${waiver.title}\n`);
      }

      // Organizer
      setStatus(prev => prev + '\n👤 Seeding organizer...\n');
      await setDoc(doc(db, 'organizers', 'org-grapple-queens'), {
        name: 'Grapple Queens',
        bio: 'Creating safe spaces for women to train and grow together.',
        instagramHandle: 'grapplequeens',
        website: 'https://www.instagram.com/grapplequeens/',
      });
      setStatus(prev => prev + '  ✓ Grapple Queens organizer\n');

      // Upcoming Events
      setStatus(prev => prev + '\n📅 Seeding upcoming events...\n');
      const now = new Date();
      const upcomingEvents = [
        {
          title: 'Sunday Morning Open Mat',
          venueId: 'venue-sf-1',
          duration: 2,
          description: 'All levels welcome! Bring your favorite partner drills or find new training partners.',
          tags: ['open-mat', 'all-levels'],
          capacity: 30,
          daysFromNow: 3,
        },
        {
          title: 'Women\'s Gi Training Session',
          venueId: 'venue-la-1',
          duration: 2,
          description: 'Gi training focused on fundamentals and positional sparring.',
          tags: ['gi', 'fundamentals'],
          capacity: 25,
          daysFromNow: 5,
        },
        {
          title: 'No-Gi Open Mat',
          venueId: 'venue-ny-1',
          duration: 2.5,
          description: 'No-gi rolling and technique exchange. All skill levels encouraged.',
          tags: ['no-gi', 'open-mat'],
          capacity: 20,
          daysFromNow: 7,
        },
        {
          title: 'Technique Workshop: Sweeps',
          venueId: 'venue-tx-1',
          duration: 3,
          description: 'Deep dive into sweep mechanics from guard. Limited spots!',
          tags: ['workshop', 'technique'],
          capacity: 15,
          daysFromNow: 10,
        },
        {
          title: 'Women\'s Grappling Social',
          venueId: 'venue-wa-1',
          duration: 2,
          description: 'Light rolling and community building. Perfect for beginners!',
          tags: ['social', 'beginner-friendly'],
          capacity: 25,
          daysFromNow: 14,
        },
      ];

      for (let i = 0; i < upcomingEvents.length; i++) {
        const event = upcomingEvents[i];
        const venue = venues.find(v => v.id === event.venueId)!;
        
        const startAt = new Date(now);
        startAt.setDate(now.getDate() + event.daysFromNow);
        startAt.setHours(10, 0, 0, 0);

        const endAt = new Date(startAt);
        endAt.setHours(startAt.getHours() + event.duration);

        const geoHash = encodeGeohash(venue.lat, venue.lng, 7);
        const searchText = `${event.title} ${event.description} ${venue.name} ${venue.city} ${venue.state}`.toLowerCase();

        await setDoc(doc(db, 'events', `event-upcoming-${i + 1}`), {
          title: event.title,
          startAt: Timestamp.fromDate(startAt),
          endAt: Timestamp.fromDate(endAt),
          timezone: 'America/Los_Angeles',
          venueRef: event.venueId,
          description: event.description,
          tags: event.tags,
          capacity: event.capacity,
          lat: venue.lat,
          lng: venue.lng,
          city: venue.city,
          state: venue.state,
          geoHash,
          hostOrgRef: 'org-grapple-queens',
          isWomenOnly: true,
          rsvpOpen: true,
          waiverRefs: ['waiver-standard'],
          imageUrl: `https://picsum.photos/seed/${i + 100}/800/600`,
          status: 'published',
          searchText,
          createdBy: 'system',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
        setStatus(prev => prev + `  ✓ ${event.title} (${venue.city})\n`);
      }

      // Past Events
      setStatus(prev => prev + '\n📚 Seeding past events...\n');
      const pastEvents = [
        { title: 'Holiday Open Mat', venueId: 'venue-sf-1', daysAgo: 5, duration: 2 },
        { title: 'Technique Exchange', venueId: 'venue-la-1', daysAgo: 12, duration: 2 },
        { title: 'Women\'s Gi Session', venueId: 'venue-ny-1', daysAgo: 18, duration: 2.5 },
        { title: 'Saturday Rolling', venueId: 'venue-tx-1', daysAgo: 25, duration: 2 },
        { title: 'Open Mat & Social', venueId: 'venue-wa-1', daysAgo: 30, duration: 2 },
        { title: 'Fundamentals Workshop', venueId: 'venue-sf-1', daysAgo: 40, duration: 3 },
        { title: 'No-Gi Training', venueId: 'venue-la-1', daysAgo: 50, duration: 2 },
        { title: 'Community Gathering', venueId: 'venue-ny-1', daysAgo: 60, duration: 2 },
      ];

      for (let i = 0; i < pastEvents.length; i++) {
        const event = pastEvents[i];
        const venue = venues.find(v => v.id === event.venueId)!;
        
        const startAt = new Date(now);
        startAt.setDate(now.getDate() - event.daysAgo);
        startAt.setHours(10, 0, 0, 0);

        const endAt = new Date(startAt);
        endAt.setHours(startAt.getHours() + event.duration);

        const geoHash = encodeGeohash(venue.lat, venue.lng, 7);
        const searchText = `${event.title} ${venue.name} ${venue.city} ${venue.state}`.toLowerCase();

        await setDoc(doc(db, 'events', `event-past-${i + 1}`), {
          title: event.title,
          startAt: Timestamp.fromDate(startAt),
          endAt: Timestamp.fromDate(endAt),
          timezone: 'America/Los_Angeles',
          venueRef: event.venueId,
          description: 'A great session with amazing training partners!',
          tags: ['open-mat'],
          capacity: 20,
          lat: venue.lat,
          lng: venue.lng,
          city: venue.city,
          state: venue.state,
          geoHash,
          hostOrgRef: 'org-grapple-queens',
          isWomenOnly: true,
          rsvpOpen: false,
          waiverRefs: ['waiver-standard'],
          imageUrl: `https://picsum.photos/seed/${i + 200}/800/600`,
          status: 'published',
          searchText,
          createdBy: 'system',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
        setStatus(prev => prev + `  ✓ ${event.title} (${venue.city})\n`);
      }

      setStatus(prev => prev + '\n✅ Database seeded successfully!\n');
      setStatus(prev => prev + '\nYou can now visit the home page to see the events.\n');
    } catch (error: any) {
      setStatus(prev => prev + `\n❌ Error: ${error.message}\n`);
      console.error('Seed error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Database Seed Tool</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <p className="text-gray-600 mb-4">
            This will populate your database with:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 mb-6">
            <li>5 venues (SF, LA, Brooklyn, Austin, Seattle)</li>
            <li>2 waivers</li>
            <li>1 organizer (Grapple Queens)</li>
            <li>5 upcoming events</li>
            <li>8 past events</li>
          </ul>
          
          <button
            onClick={seedDatabase}
            disabled={loading}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Seeding...' : 'Seed Database'}
          </button>
        </div>

        {status && (
          <div className="bg-gray-900 text-green-400 rounded-lg p-6 font-mono text-sm overflow-auto max-h-96">
            <pre className="whitespace-pre-wrap">{status}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
