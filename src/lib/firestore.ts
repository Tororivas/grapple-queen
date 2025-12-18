import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  WhereFilterOp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Event, Venue, Waiver, Organizer, Rsvp, Media, User } from '@/types';

// ===== GENERIC HELPERS =====
export async function getDocument<T>(collectionName: string, docId: string): Promise<T | null> {
  const docRef = doc(db, collectionName, docId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T) : null;
}

export async function getDocuments<T>(
  collectionName: string,
  conditions: Array<{ field: string; operator: WhereFilterOp; value: any }> = [],
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'asc',
  limitCount?: number
): Promise<T[]> {
  const collectionRef = collection(db, collectionName);
  let q = query(collectionRef);

  conditions.forEach(({ field, operator, value }) => {
    q = query(q, where(field, operator, value));
  });

  if (orderByField) {
    q = query(q, orderBy(orderByField, orderDirection));
  }

  if (limitCount) {
    q = query(q, limit(limitCount));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as T));
}

// ===== EVENTS =====
export async function getEvent(eventId: string): Promise<Event | null> {
  return getDocument<Event>('events', eventId);
}

export async function getUpcomingEvents(limitCount: number = 10): Promise<Event[]> {
  // Simplified query without compound index requirement
  const events = await getDocuments<Event>(
    'events',
    [{ field: 'status', operator: '==', value: 'published' }],
    'startAt',
    'asc',
    100 // Get more to filter client-side
  );
  
  // Filter for upcoming events client-side
  const now = new Date();
  return events
    .filter(event => {
      const startDate = timestampToDate(event.startAt);
      return startDate >= now;
    })
    .slice(0, limitCount);
}

export async function getPastEvents(limitCount: number = 20): Promise<Event[]> {
  // Simplified query without compound index requirement
  const events = await getDocuments<Event>(
    'events',
    [{ field: 'status', operator: '==', value: 'published' }],
    'startAt',
    'desc',
    100 // Get more to filter client-side
  );
  
  // Filter for past events client-side
  const now = new Date();
  return events
    .filter(event => {
      const startDate = timestampToDate(event.startAt);
      return startDate < now;
    })
    .slice(0, limitCount);
}

export async function getEventsByCity(city: string): Promise<Event[]> {
  return getDocuments<Event>(
    'events',
    [
      { field: 'status', operator: '==', value: 'published' },
      { field: 'city', operator: '==', value: city },
    ],
    'startAt',
    'asc'
  );
}

// ===== VENUES =====
export async function getVenue(venueId: string): Promise<Venue | null> {
  return getDocument<Venue>('venues', venueId);
}

export async function getAllVenues(): Promise<Venue[]> {
  return getDocuments<Venue>('venues', [], 'name', 'asc');
}

// ===== WAIVERS =====
export async function getWaiver(waiverId: string): Promise<Waiver | null> {
  return getDocument<Waiver>('waivers', waiverId);
}

export async function getWaivers(waiverIds: string[]): Promise<Waiver[]> {
  const waivers = await Promise.all(waiverIds.map((id) => getWaiver(id)));
  return waivers.filter((w): w is Waiver => w !== null);
}

// ===== ORGANIZERS =====
export async function getOrganizer(organizerId: string): Promise<Organizer | null> {
  return getDocument<Organizer>('organizers', organizerId);
}

// ===== RSVPS =====
export async function getRsvpsForEvent(eventId: string): Promise<Rsvp[]> {
  return getDocuments<Rsvp>('rsvps', [{ field: 'eventRef', operator: '==', value: eventId }]);
}

export async function getRsvpCountForEvent(eventId: string): Promise<number> {
  const rsvps = await getDocuments<Rsvp>('rsvps', [
    { field: 'eventRef', operator: '==', value: eventId },
    { field: 'status', operator: '==', value: 'going' },
  ]);
  return rsvps.length;
}

export async function getUserRsvp(userId: string, eventId: string): Promise<Rsvp | null> {
  const rsvps = await getDocuments<Rsvp>('rsvps', [
    { field: 'userRef', operator: '==', value: userId },
    { field: 'eventRef', operator: '==', value: eventId },
  ]);
  return rsvps[0] || null;
}

// ===== MEDIA =====
export async function getMediaForEvent(eventId: string): Promise<Media[]> {
  return getDocuments<Media>(
    'media',
    [{ field: 'eventRef', operator: '==', value: eventId }],
    'createdAt',
    'desc'
  );
}

export async function getRecentInstagramPosts(limitCount: number = 12): Promise<Media[]> {
  return getDocuments<Media>(
    'media',
    [{ field: 'type', operator: '==', value: 'instagram' }],
    'createdAt',
    'desc',
    limitCount
  );
}

// ===== USER =====
export async function getUser(userId: string): Promise<User | null> {
  return getDocument<User>('users', userId);
}

export async function createUser(userData: Omit<User, 'createdAt'>): Promise<string> {
  const userDoc = {
    ...userData,
    createdAt: Timestamp.now(),
  };
  const docRef = await addDoc(collection(db, 'users'), userDoc);
  return docRef.id;
}

// ===== TIMESTAMP CONVERTERS =====
export function timestampToDate(timestamp: Timestamp): Date {
  return timestamp.toDate();
}

export function dateToTimestamp(date: Date): Timestamp {
  return Timestamp.fromDate(date);
}
