'use client';

import { useState, useEffect } from 'react';
import { getPastEvents, getAllVenues } from '@/lib/firestore';
import { EventCard } from '@/components/EventCard';
import type { EventData, Venue } from '@/types';
import { timestampToDate } from '@/lib/firestore';

export default function PastEventsPage() {
  const [events, setEvents] = useState<EventData[]>([]);
  const [venues, setVenues] = useState<Record<string, Venue>>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadData() {
      const [eventsData, venuesData] = await Promise.all([
        getPastEvents(100),
        getAllVenues(),
      ]);

      const eventsWithDates = eventsData.map((event: any) => ({
        ...event,
        startAt: timestampToDate(event.startAt),
        endAt: timestampToDate(event.endAt),
        createdAt: timestampToDate(event.createdAt),
        updatedAt: timestampToDate(event.updatedAt),
      }));

      setEvents(eventsWithDates);
      
      const venuesMap: Record<string, Venue> = {};
      venuesData.forEach((venue) => {
        venuesMap[venue.id] = venue;
      });
      setVenues(venuesMap);
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredEvents = events.filter((event) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      event.title.toLowerCase().includes(query) ||
      event.city.toLowerCase().includes(query) ||
      event.description?.toLowerCase().includes(query)
    );
  });

  // Group by year and month
  const eventsByMonth: Record<string, EventData[]> = {};
  filteredEvents.forEach((event) => {
    const key = event.startAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    if (!eventsByMonth[key]) {
      eventsByMonth[key] = [];
    }
    eventsByMonth[key].push(event);
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Past Open Mats
          </h1>
          <p className="text-xl text-gray-600">
            Relive the memories from our previous women-only grappling sessions
          </p>
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search events
          </label>
          <input
            id="search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, city, or description..."
            className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-600 focus:border-transparent"
          />
        </div>

        {/* Events by Month */}
        {loading ? (
          <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="bg-white rounded-lg shadow-sm h-96" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : Object.keys(eventsByMonth).length > 0 ? (
          <div className="space-y-12">
            {Object.entries(eventsByMonth)
              .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
              .map(([month, monthEvents]) => (
                <div key={month}>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">{month}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {monthEvents.map((event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        venue={venues[event.venueRef]}
                        isPastEvent={true}
                      />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg">
            <p className="text-gray-500 text-lg mb-4">
              {searchQuery
                ? 'No events match your search. Try different keywords.'
                : 'No past events to display yet.'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
