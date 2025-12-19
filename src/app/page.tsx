'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getUpcomingEvents, getAllVenues } from '@/lib/firestore';
import type { EventData, Venue } from '@/types';
import { timestampToDate } from '@/lib/firestore';

export default function HomePage() {
  const [events, setEvents] = useState<EventData[]>([]);
  const [venues, setVenues] = useState<Record<string, Venue>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [eventsData, venuesData] = await Promise.all([
          getUpcomingEvents(3), // Get only 3 events for the homepage preview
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
      } catch (error) {
        console.error('Error loading events:', error);
        setLoading(false);
      }
    }
    loadData();
  }, []);
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Women-Only BJJ & Grappling Open Mats
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8">
              Safe, empowering spaces for women to train, grow, and connect through Brazilian Jiu-Jitsu.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/open-mats"
                className="inline-block bg-white text-primary-700 px-8 py-4 rounded-md font-semibold text-lg hover:bg-gray-100 transition-colors text-center min-h-[44px] flex items-center justify-center"
              >
                View Upcoming Events
              </Link>
              <Link
                href="/about"
                className="inline-block border-2 border-white text-white px-8 py-4 rounded-md font-semibold text-lg hover:bg-white/10 transition-colors text-center min-h-[44px] flex items-center justify-center"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Women-Only Statement */}
      <section className="bg-secondary-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              🥋 Women-Only Training Spaces
            </h2>
            <p className="text-lg text-gray-700">
              All Grapple Queens events are exclusively for women and non-binary individuals. 
              We create safe, supportive environments where you can train confidently and build 
              community with fellow grapplers.
            </p>
          </div>
        </div>
      </section>

      {/* Upcoming Events Preview */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Upcoming Open Mats
              </h2>
              <p className="text-gray-600">
                Join us at one of our upcoming women-only grappling sessions
              </p>
            </div>
            <Link
              href="/open-mats"
              className="hidden md:block text-primary-600 hover:text-primary-700 font-semibold"
            >
              View All →
            </Link>
          </div>
          
          {/* Events List */}
          <div className="space-y-4">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 animate-pulse"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 bg-gray-200 rounded"></div>
                    <div className="flex-1">
                      <div className="h-5 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : events.length === 0 ? (
              // No events state
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No upcoming events at the moment.</p>
                <Link
                  href="/open-mats/past"
                  className="text-primary-600 hover:text-primary-700 font-semibold"
                >
                  View Past Events →
                </Link>
              </div>
            ) : (
              // Display events as simplified list
              events.map((event) => {
                const venue = venues[event.venueRef];
                const eventDate = new Date(event.startAt);
                const dateStr = eventDate.toLocaleDateString('en-US', { 
                  weekday: 'short',
                  month: 'short', 
                  day: 'numeric' 
                });
                const timeStr = eventDate.toLocaleTimeString('en-US', { 
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true 
                });
                
                return (
                  <div
                    key={event.id}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-4">
                      {/* Date Box */}
                      <div className="flex-shrink-0 bg-primary-50 rounded-lg p-3 text-center min-w-[80px]">
                        <div className="text-xs font-semibold text-primary-600 uppercase">
                          {eventDate.toLocaleDateString('en-US', { month: 'short' })}
                        </div>
                        <div className="text-2xl font-bold text-primary-700">
                          {eventDate.getDate()}
                        </div>
                        <div className="text-xs text-gray-600">
                          {timeStr}
                        </div>
                      </div>
                      
                      {/* Event Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {event.title}
                        </h3>
                        {venue && (
                          <p className="text-gray-600 text-sm">
                            📍 {venue.name} • {venue.city}, {venue.state}
                          </p>
                        )}
                      </div>

                      {/* View Details Button */}
                      <div className="flex-shrink-0">
                        <Link
                          href={`/open-mats/detail?id=${event.id}`}
                          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                      
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {events.length > 0 && (
            <div className="text-center mt-8">
              <Link
                href="/open-mats"
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                View All Events →
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Instagram Feed */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Follow Our Journey
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            See photos from our events, meet our community, and stay updated on Instagram
          </p>
          
          {/* Instagram Embed Widget - No Token Required */}
          <div className="max-w-md mx-auto mb-8">
            <iframe
              src="https://www.instagram.com/grapplequeens/embed"
              width="100%"
              height="480"
              frameBorder="0"
              scrolling="no"
              allowTransparency={true}
              className="rounded-lg shadow-lg"
            />
          </div>
          
          <a
            href="https://www.instagram.com/grapplequeens/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-primary-600 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
            View More on Instagram
          </a>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Roll?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Find an open mat near you and join a community of women who love grappling.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/open-mats"
              className="inline-block bg-white text-primary-700 px-8 py-4 rounded-md font-semibold text-lg hover:bg-gray-100 transition-colors min-h-[44px] flex items-center justify-center"
            >
              Browse Events
            </Link>
            <Link
              href="/locations"
              className="inline-block border-2 border-white text-white px-8 py-4 rounded-md font-semibold text-lg hover:bg-white/10 transition-colors min-h-[44px] flex items-center justify-center"
            >
              View Map
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
