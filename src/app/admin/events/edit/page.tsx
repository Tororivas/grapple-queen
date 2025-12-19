'use client';

import { useAuth } from '@/components/AuthProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { collection, doc, getDoc, getDocs, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { timestampToDate } from '@/lib/firestore';
import * as geohash from 'ngeohash';
import Link from 'next/link';
import type { Venue, Waiver, Organizer, EventData } from '@/types';

interface EventFormData {
  title: string;
  startAt: string;
  endAt: string;
  timezone: string;
  venueRef: string;
  description: string;
  hostOrgRef: string;
  isWomenOnly: boolean;
  waiverRefs: string[];
  waiverUrl: string;
  rsvpOpen: boolean;
  capacity: string;
  imageUrl: string;
  tags: string;
  status: 'draft' | 'published' | 'archived';
}

function EditEventForm() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = searchParams.get('id') || '';
  
  const [venues, setVenues] = useState<Venue[]>([]);
  const [waivers, setWaivers] = useState<Waiver[]>([]);
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [event, setEvent] = useState<EventData | null>(null);
  
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    startAt: '',
    endAt: '',
    timezone: 'America/Los_Angeles',
    venueRef: '',
    description: '',
    hostOrgRef: '',
    isWomenOnly: true,
    waiverRefs: [],
    waiverUrl: '',
    rsvpOpen: true,
    capacity: '',
    imageUrl: '',
    tags: '',
    status: 'draft',
  });

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/auth/signin');
    }
  }, [isAdmin, authLoading, router]);

  useEffect(() => {
    if (eventId) {
      loadData();
    }
  }, [eventId]);

  async function loadData() {
    try {
      const [eventSnap, venuesSnap, waiversSnap, organizersSnap] = await Promise.all([
        getDoc(doc(db, 'events', eventId)),
        getDocs(collection(db, 'venues')),
        getDocs(collection(db, 'waivers')),
        getDocs(collection(db, 'organizers')),
      ]);

      if (!eventSnap.exists()) {
        alert('Event not found');
        router.push('/admin/events');
        return;
      }

      const eventData = eventSnap.data();
      const event: EventData = {
        id: eventSnap.id,
        ...eventData,
        startAt: timestampToDate(eventData.startAt),
        endAt: timestampToDate(eventData.endAt),
        createdAt: timestampToDate(eventData.createdAt),
        updatedAt: timestampToDate(eventData.updatedAt),
      } as EventData;

      setEvent(event);

      // Convert dates to datetime-local format
      const formatDateTimeLocal = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
      };

      setFormData({
        title: event.title,
        startAt: formatDateTimeLocal(event.startAt),
        endAt: formatDateTimeLocal(event.endAt),
        timezone: event.timezone,
        venueRef: event.venueRef,
        description: event.description,
        hostOrgRef: event.hostOrgRef || '',
        isWomenOnly: event.isWomenOnly,
        waiverRefs: event.waiverRefs || [],
        waiverUrl: event.waiverUrl || '',
        rsvpOpen: event.rsvpOpen,
        capacity: event.capacity ? String(event.capacity) : '',
        imageUrl: event.imageUrl || '',
        tags: event.tags.join(', '),
        status: event.status,
      });

      setVenues(venuesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Venue)));
      setWaivers(waiversSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Waiver)));
      setOrganizers(organizersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Organizer)));
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load event');
      router.push('/admin/events');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!user) return;

    setSubmitting(true);

    try {
      // Find selected venue to get location data
      const selectedVenue = venues.find(v => v.id === formData.venueRef);
      if (!selectedVenue) {
        alert('Please select a venue');
        setSubmitting(false);
        return;
      }

      // Parse dates
      const startAt = new Date(formData.startAt);
      const endAt = new Date(formData.endAt);

      if (endAt <= startAt) {
        alert('End time must be after start time');
        setSubmitting(false);
        return;
      }

      // Parse tags
      const tags = formData.tags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      // Create search text
      const searchText = [
        formData.title,
        formData.description,
        selectedVenue.name,
        selectedVenue.city,
        selectedVenue.state,
        ...tags,
      ].join(' ').toLowerCase();

      // Create geohash
      const geoHash = geohash.encode(selectedVenue.lat, selectedVenue.lng);

      const eventData = {
        title: formData.title,
        startAt: Timestamp.fromDate(startAt),
        endAt: Timestamp.fromDate(endAt),
        timezone: formData.timezone,
        venueRef: formData.venueRef,
        description: formData.description,
        hostOrgRef: formData.hostOrgRef || null,
        isWomenOnly: formData.isWomenOnly,
        waiverRefs: formData.waiverRefs,
        waiverUrl: formData.waiverUrl || null,
        rsvpOpen: formData.rsvpOpen,
        capacity: formData.capacity ? parseInt(formData.capacity) : null,
        imageUrl: formData.imageUrl || null,
        tags,
        status: formData.status,
        updatedAt: Timestamp.now(),
        searchText,
        geoHash,
        lat: selectedVenue.lat,
        lng: selectedVenue.lng,
        city: selectedVenue.city,
        state: selectedVenue.state,
      };

      await updateDoc(doc(db, 'events', eventId), eventData);
      router.push('/admin/events');
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event');
      setSubmitting(false);
    }
  }

  function handleWaiverToggle(waiverId: string) {
    setFormData(prev => ({
      ...prev,
      waiverRefs: prev.waiverRefs.includes(waiverId)
        ? prev.waiverRefs.filter(id => id !== waiverId)
        : [...prev.waiverRefs, waiverId],
    }));
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAdmin || !event) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin/events" className="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">
            ← Back to Events
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Edit Event</h1>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              placeholder="Women's Open Mat"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Start Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={formData.startAt}
                onChange={(e) => setFormData({ ...formData, startAt: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                End Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={formData.endAt}
                onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              />
            </div>
          </div>

          {/* Timezone */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Timezone *
            </label>
            <select
              required
              value={formData.timezone}
              onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
            >
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/New_York">Eastern Time (ET)</option>
            </select>
          </div>

          {/* Venue */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Venue *
            </label>
            <select
              required
              value={formData.venueRef}
              onChange={(e) => setFormData({ ...formData, venueRef: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
            >
              <option value="">Select a venue</option>
              {venues.map(venue => (
                <option key={venue.id} value={venue.id}>
                  {venue.name} - {venue.city}, {venue.state}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Description *
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              placeholder="Join us for an all-levels women's open mat..."
            />
          </div>

          {/* Host Organization */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Host Organization
            </label>
            <select
              value={formData.hostOrgRef}
              onChange={(e) => setFormData({ ...formData, hostOrgRef: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
            >
              <option value="">None</option>
              {organizers.map(org => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              placeholder="gi, nogi, beginner-friendly, all-levels"
            />
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Capacity (optional)
            </label>
            <input
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              placeholder="Leave blank for unlimited"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Image URL (optional)
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Waivers */}
          {waivers.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Required Waivers
              </label>
              <div className="space-y-2">
                {waivers.map(waiver => (
                  <label key={waiver.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.waiverRefs.includes(waiver.id)}
                      onChange={() => handleWaiverToggle(waiver.id)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-900">{waiver.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Event-Specific Waiver URL */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Event-Specific Waiver URL (optional)
            </label>
            <input
              type="text"
              value={formData.waiverUrl}
              onChange={(e) => setFormData({ ...formData, waiverUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
              placeholder="https://example.com/waiver or Google Forms link"
            />
            <p className="mt-1 text-xs text-gray-500">
              Use this for event-specific waivers, Google Forms, or external waiver links
            </p>
          </div>

          {/* Checkboxes */}
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isWomenOnly}
                onChange={(e) => setFormData({ ...formData, isWomenOnly: e.target.checked })}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-900">Women Only Event</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.rsvpOpen}
                onChange={(e) => setFormData({ ...formData, rsvpOpen: e.target.checked })}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-900">RSVP Open</span>
            </label>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Status *
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="draft"
                  checked={formData.status === 'draft'}
                  onChange={() => setFormData({ ...formData, status: 'draft' })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-900">Draft (not visible to public)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="published"
                  checked={formData.status === 'published'}
                  onChange={() => setFormData({ ...formData, status: 'published' })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-900">Published (visible to public)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="archived"
                  checked={formData.status === 'archived'}
                  onChange={() => setFormData({ ...formData, status: 'archived' })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-900">Archived</span>
              </label>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-6">
            <Link
              href="/admin/events"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-center text-gray-900"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditEventPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    }>
      <EditEventForm />
    </Suspense>
  );
}
