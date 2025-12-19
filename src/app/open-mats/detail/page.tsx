'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { doc, getDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/AuthProvider';
import { timestampToDate } from '@/lib/firestore';
import type { EventData, Venue, Waiver, Rsvp } from '@/types';
import { format } from 'date-fns';

function EventDetailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [event, setEvent] = useState<EventData | null>(null);
  const [venue, setVenue] = useState<Venue | null>(null);
  const [waivers, setWaivers] = useState<Waiver[]>([]);
  const [userRsvp, setUserRsvp] = useState<Rsvp | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRsvpForm, setShowRsvpForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    belt: '',
    acceptedWaivers: [] as string[],
  });

  const eventId = searchParams.get('id');

  useEffect(() => {
    if (eventId) {
      loadEventData();
    }
  }, [eventId]);

  useEffect(() => {
    if (user && event) {
      checkExistingRsvp();
    }
  }, [user, event]);

  async function loadEventData() {
    if (!eventId) return;

    try {
      setLoading(true);
      
      // Load event
      const eventDoc = await getDoc(doc(db, 'events', eventId));
      if (!eventDoc.exists()) {
        alert('Event not found');
        router.push('/open-mats');
        return;
      }

      const eventData = {
        id: eventDoc.id,
        ...eventDoc.data(),
        startAt: timestampToDate(eventDoc.data().startAt),
        endAt: timestampToDate(eventDoc.data().endAt),
        createdAt: timestampToDate(eventDoc.data().createdAt),
        updatedAt: timestampToDate(eventDoc.data().updatedAt),
      } as EventData;

      setEvent(eventData);

      // Load venue
      if (eventData.venueRef) {
        const venueDoc = await getDoc(doc(db, 'venues', eventData.venueRef));
        if (venueDoc.exists()) {
          setVenue({ id: venueDoc.id, ...venueDoc.data() } as Venue);
        }
      }

      // Load waivers
      if (eventData.waiverRefs && eventData.waiverRefs.length > 0) {
        const waiverPromises = eventData.waiverRefs.map(async (waiverId) => {
          const waiverDoc = await getDoc(doc(db, 'waivers', waiverId));
          return waiverDoc.exists() ? { id: waiverDoc.id, ...waiverDoc.data() } as Waiver : null;
        });
        const loadedWaivers = (await Promise.all(waiverPromises)).filter(Boolean) as Waiver[];
        setWaivers(loadedWaivers);
      }
    } catch (error) {
      console.error('Error loading event:', error);
      alert('Failed to load event');
    } finally {
      setLoading(false);
    }
  }

  async function checkExistingRsvp() {
    if (!user || !event) return;

    try {
      const q = query(
        collection(db, 'rsvps'),
        where('eventRef', '==', event.id),
        where('userId', '==', user.uid)
      );
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        setUserRsvp({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Rsvp);
      }
    } catch (error) {
      console.error('Error checking RSVP:', error);
    }
  }

  async function handleRsvpSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (!event || !user) {
      router.push('/auth/signin');
      return;
    }

    // Calculate total required waivers
    const totalWaivers = waivers.length + (event.waiverUrl ? 1 : 0);
    
    // Validate waivers
    if (totalWaivers > 0 && formData.acceptedWaivers.length !== totalWaivers) {
      alert('Please accept all waivers to RSVP');
      return;
    }

    try {
      setSubmitting(true);

      const rsvpData = {
        eventRef: event.id,
        userId: user.uid,
        displayName: formData.displayName || user.displayName || user.email,
        email: formData.email || user.email,
        belt: formData.belt,
        acceptedWaivers: formData.acceptedWaivers,
        status: 'confirmed' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await addDoc(collection(db, 'rsvps'), rsvpData);
      
      alert('RSVP confirmed! See you there! 🥋');
      setShowRsvpForm(false);
      await checkExistingRsvp();
    } catch (error) {
      console.error('Error submitting RSVP:', error);
      alert('Failed to submit RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function toggleWaiver(waiverId: string) {
    setFormData(prev => ({
      ...prev,
      acceptedWaivers: prev.acceptedWaivers.includes(waiverId)
        ? prev.acceptedWaivers.filter(id => id !== waiverId)
        : [...prev.acceptedWaivers, waiverId]
    }));
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Event not found</p>
          <Link href="/open-mats" className="text-primary-600 hover:text-primary-700">
            ← Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const isPastEvent = new Date(event.endAt) < new Date();
  const isCapacityReached = event.capacity && (event.capacity <= 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link href="/open-mats" className="text-primary-600 hover:text-primary-700 text-sm mb-4 inline-block">
          ← Back to Events
        </Link>

        {/* Event Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
          {event.imageUrl && (
            <div className="aspect-video bg-gray-100">
              <img
                src={event.imageUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{event.title}</h1>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                  {event.isWomenOnly && (
                    <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium">
                      👭 Women Only
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">📅 Date & Time</p>
                <p className="text-gray-900">
                  {format(new Date(event.startAt), 'EEEE, MMMM d, yyyy')}
                </p>
                <p className="text-gray-600">
                  {format(new Date(event.startAt), 'h:mm a')} - {format(new Date(event.endAt), 'h:mm a')}
                </p>
                <p className="text-sm text-gray-500">{event.timezone}</p>
              </div>

              {venue && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">📍 Location</p>
                  <p className="text-gray-900 font-medium">{venue.name}</p>
                  <p className="text-gray-600">{venue.address1}</p>
                  {venue.address2 && <p className="text-gray-600">{venue.address2}</p>}
                  <p className="text-gray-600">
                    {venue.city}, {venue.state} {venue.postalCode}
                  </p>
                </div>
              )}
            </div>

            {/* Description */}
            {event.description && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">About This Event</h2>
                <p className="text-gray-700 whitespace-pre-line">{event.description}</p>
              </div>
            )}

            {/* Capacity */}
            {event.capacity && event.capacity > 0 && (
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  {event.capacity} spots available
                </p>
              </div>
            )}

            {/* Waiver Information */}
            {(event.waiverUrl || waivers.length > 0) && (
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">📋 Waiver Required</h3>
                {event.waiverUrl && (
                  <div className="mb-2">
                    <a
                      href={event.waiverUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary-600 hover:text-primary-700 underline"
                    >
                      View Event Waiver →
                    </a>
                  </div>
                )}
                {waivers.length > 0 && (
                  <div className="space-y-1">
                    {waivers.map((waiver) => (
                      <div key={waiver.id}>
                        <a
                          href={waiver.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary-600 hover:text-primary-700 underline"
                        >
                          {waiver.title} →
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-600 mt-2">
                  You'll need to accept the waiver prior to event.
                </p>
              </div>
            )}

            {/* RSVP Section */}
            {!isPastEvent && event.rsvpOpen && (
              <div className="border-t border-gray-200 pt-6">
                {userRsvp ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-800 font-medium">✓ You're RSVPed for this event!</p>
                    <p className="text-green-700 text-sm mt-1">See you there! 🥋</p>
                  </div>
                ) : isCapacityReached ? (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800 font-medium">Event is at capacity</p>
                    <p className="text-yellow-700 text-sm mt-1">Check back later for cancellations</p>
                  </div>
                ) : !user ? (
                  <div>
                    <p className="text-gray-700 mb-4">Sign in to RSVP for this event</p>
                    <Link
                      href="/auth/signin"
                      className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
                    >
                      Sign In to RSVP
                    </Link>
                  </div>
                ) : showRsvpForm ? (
                  <form onSubmit={handleRsvpSubmit} className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">RSVP for This Event</h3>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Display Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.displayName}
                        onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
                        placeholder="How should we list your name?"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-1">
                        Belt Level
                      </label>
                      <select
                        value={formData.belt}
                        onChange={(e) => setFormData({ ...formData, belt: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 text-gray-900"
                      >
                        <option value="">Select belt level</option>
                        <option value="White">White</option>
                        <option value="Blue">Blue</option>
                        <option value="Purple">Purple</option>
                        <option value="Brown">Brown</option>
                        <option value="Black">Black</option>
                      </select>
                    </div>

                    {/* Waivers */}
                    {(waivers.length > 0 || event.waiverUrl) && (
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-900">Required Waivers *</p>
                        
                        {/* Event-specific waiver URL */}
                        {event.waiverUrl && (
                          <div className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <input
                                type="checkbox"
                                id="waiver-url"
                                checked={formData.acceptedWaivers.includes('event-waiver-url')}
                                onChange={() => toggleWaiver('event-waiver-url')}
                                className="mt-1"
                              />
                              <div className="flex-1">
                                <label htmlFor="waiver-url" className="text-sm font-medium text-gray-900 cursor-pointer">
                                  Event Waiver
                                </label>
                                <a
                                  href={event.waiverUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-primary-600 hover:text-primary-700 ml-2"
                                >
                                  View Waiver →
                                </a>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* System waivers */}
                        {waivers.map((waiver) => (
                          <div key={waiver.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              <input
                                type="checkbox"
                                id={`waiver-${waiver.id}`}
                                checked={formData.acceptedWaivers.includes(waiver.id)}
                                onChange={() => toggleWaiver(waiver.id)}
                                className="mt-1"
                              />
                              <div className="flex-1">
                                <label htmlFor={`waiver-${waiver.id}`} className="text-sm font-medium text-gray-900 cursor-pointer">
                                  {waiver.title}
                                </label>
                                <a
                                  href={waiver.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-primary-600 hover:text-primary-700 ml-2"
                                >
                                  View Waiver →
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setShowRsvpForm(false)}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 font-medium"
                      >
                        {submitting ? 'Submitting...' : 'Confirm RSVP'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setShowRsvpForm(true)}
                    className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium text-lg"
                  >
                    RSVP for This Event
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EventDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    }>
      <EventDetailContent />
    </Suspense>
  );
}
