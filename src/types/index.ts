import { Timestamp } from 'firebase/firestore';

// ===== ENUMS =====
export type EventStatus = 'draft' | 'published' | 'archived';
export type RsvpStatus = 'going' | 'waitlist' | 'canceled';
export type UserRole = 'member' | 'admin';
export type MediaType = 'image' | 'video' | 'instagram';
export type WaiverProvider = 'googleForms' | 'jotform' | 'docuSign' | 'other';

// ===== EVENT =====
export interface Event {
  id: string;
  title: string;
  startAt: Timestamp;
  endAt: Timestamp;
  timezone: string;
  venueRef: string; // Reference to venue document ID
  description: string;
  hostOrgRef?: string; // Reference to organizer document ID
  isWomenOnly: boolean;
  waiverRefs: string[]; // Array of waiver document IDs
  waiverUrl?: string; // Direct URL to event-specific waiver
  rsvpOpen: boolean;
  capacity?: number;
  imageUrl?: string;
  tags: string[]; // e.g., ['gi', 'nogi', 'beginner-friendly', 'all-levels']
  createdBy: string; // User ID
  createdAt: Timestamp;
  updatedAt: Timestamp;
  status: EventStatus;
  searchText: string; // Lowercase concatenation for search
  geoHash?: string; // For geoqueries
  lat: number;
  lng: number;
  city: string;
  state: string;
}

// ===== VENUE =====
export interface Venue {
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

// ===== WAIVER =====
export interface Waiver {
  id: string;
  title: string;
  url: string;
  provider: WaiverProvider;
  requiresAuth: boolean;
}

// ===== ORGANIZER =====
export interface Organizer {
  id: string;
  name: string;
  instagram?: string;
  site?: string;
  email?: string;
}

// ===== RSVP =====
export interface Rsvp {
  id: string;
  eventRef: string; // Event document ID
  userRef: string; // User ID
  email: string;
  createdAt: Timestamp;
  status: RsvpStatus;
}

// ===== MEDIA =====
export interface Media {
  id: string;
  eventRef?: string; // Optional - for event-specific media
  caption?: string;
  type: MediaType;
  url: string;
  instagramEmbedHtml?: string; // For embedded Instagram posts
  createdAt: Timestamp;
}

// ===== USER =====
export interface User {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
  createdAt: Timestamp;
}

// ===== CLIENT-SIDE TYPES (with Date instead of Timestamp) =====
export interface EventData extends Omit<Event, 'startAt' | 'endAt' | 'createdAt' | 'updatedAt'> {
  startAt: Date;
  endAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface RsvpData extends Omit<Rsvp, 'createdAt'> {
  createdAt: Date;
}

export interface MediaData extends Omit<Media, 'createdAt'> {
  createdAt: Date;
}

export interface UserData extends Omit<User, 'createdAt'> {
  createdAt: Date;
}

// ===== FORM TYPES =====
export interface RsvpFormData {
  email: string;
  agreedToWaiver: boolean;
}

export interface EventFormData {
  title: string;
  startAt: Date;
  endAt: Date;
  timezone: string;
  venueRef: string;
  description: string;
  hostOrgRef?: string;
  capacity?: number;
  imageUrl?: string;
  tags: string[];
  waiverRefs: string[];
  waiverUrl?: string;
}

// ===== API TYPES =====
export interface CreateRsvpRequest {
  eventId: string;
  email: string;
}

export interface PublishEventRequest {
  eventId: string;
}

export interface SyncInstagramResponse {
  success: boolean;
  count: number;
  errors?: string[];
}
