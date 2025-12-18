'use client';

import { useState, useEffect } from 'react';
import { getUpcomingEvents, getAllVenues } from '@/lib/firestore';
import { EventCard } from '@/components/EventCard';
import type { EventData, Venue } from '@/types';
import { timestampToDate } from '@/lib/firestore';

export default function OpenMatsPage() {
  const [events, setEvents] = useState<EventData[]>([]);
  const [venues, setVenues] = useState<Record<string, Venue>>({});
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState<string>('');
  const [tagFilter, setTagFilter] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      try {
        const [eventsData, venuesData] = await Promise.all([
          getUpcomingEvents(50),
          getAllVenues(),
        ]);

        console.log('Raw events data:', eventsData);
        console.log('Venues data:', venuesData);

        // Convert Firestore Timestamps to Dates
        const eventsWithDates = eventsData.map((event: any) => ({
          ...event,
          startAt: timestampToDate(event.startAt),
          endAt: timestampToDate(event.endAt),
          createdAt: timestampToDate(event.createdAt),
          updatedAt: timestampToDate(event.updatedAt),
        }));

        console.log('Events with dates:', eventsWithDates);

        setEvents(eventsWithDates);
        
        const venuesMap: Record<string, Venue> = {};
        venuesData.forEach((venue) => {
          venuesMap[venue.id] = venue;
        });
        setVenues(venuesMap);
        setLoading(false);
      } catch (error) {
        console.error('Error loading events:', error);
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const cities = Array.from(new Set(events.map((e) => e.city))).sort();
  const allTags = Array.from(new Set(events.flatMap((e) => e.tags))).sort();

  const filteredEvents = events.filter((event) => {
    if (cityFilter && event.city !== cityFilter) return false;
    if (tagFilter && !event.tags.includes(tagFilter)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Upcoming Open Mats
          </h1>
          <p className="text-xl text-gray-600">
            Women-only BJJ and grappling sessions across the country
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* City Filter */}
            <div>
              <label htmlFor="city-filter" className="block text-sm font-medium text-gray-700 mb-2">
                Filter by City
              </label>
              <select
                id="city-filter"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-600 focus:border-transparent text-gray-900"
              >
                <option value="">All Cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Tag Filter */}
            <div>
              <label htmlFor="tag-filter" className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Type
              </label>
              <select
                id="tag-filter"
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-600 focus:border-transparent text-gray-900"
              >
                <option value="">All Types</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(cityFilter || tagFilter) && (
            <button
              onClick={() => {
                setCityFilter('');
                setTagFilter('');
              }}
              className="mt-4 text-primary-600 hover:text-primary-700 font-medium text-sm"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm h-96 animate-pulse" />
            ))}
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                venue={venues[event.venueRef]}
                showRsvpCount={true}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg">
            <p className="text-gray-500 text-lg mb-4">
              {cityFilter || tagFilter
                ? 'No events match your filters. Try adjusting your search.'
                : 'No upcoming events scheduled yet. Check back soon!'}
            </p>
            {(cityFilter || tagFilter) && (
              <button
                onClick={() => {
                  setCityFilter('');
                  setTagFilter('');
                }}
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
