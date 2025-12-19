'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import type { EventData, Venue } from '@/types';

interface EventCardProps {
  event: EventData;
  venue?: Venue;
  showRsvpCount?: boolean;
  rsvpCount?: number;
  isPastEvent?: boolean;
}

export function EventCard({ event, venue, showRsvpCount = false, rsvpCount = 0, isPastEvent = false }: EventCardProps) {
  const formattedDate = format(event.startAt, 'EEEE, MMMM d, yyyy');
  const formattedTime = `${format(event.startAt, 'h:mm a')} - ${format(event.endAt, 'h:mm a')}`;
  
  return (
    <article className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Event Image */}
      {event.imageUrl && (
        <div className="aspect-video w-full overflow-hidden">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-6">
        {/* Women-Only Badge */}
        {event.isWomenOnly && (
          <span className="inline-block px-3 py-1 bg-primary-100 text-primary-800 text-xs font-semibold rounded-full mb-3">
            Women-Only
          </span>
        )}
        
        {/* Title */}
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          <Link 
            href={`/open-mats/detail?id=${event.id}`}
            className="hover:text-primary-700 transition-colors"
          >
            {event.title}
          </Link>
        </h3>
        
        {/* Date & Time */}
        <div className="flex items-start space-x-2 text-gray-600 mb-2">
          <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <div>
            <p className="font-medium">{formattedDate}</p>
            <p className="text-sm">{formattedTime} {event.timezone}</p>
          </div>
        </div>
        
        {/* Location */}
        {venue && (
          <div className="flex items-start space-x-2 text-gray-600 mb-4">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div>
              <p className="font-medium">{venue.name}</p>
              <p className="text-sm">{venue.city}, {venue.state}</p>
            </div>
          </div>
        )}
        
        {/* Tags */}
        {event.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {event.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        
        {/* Description Preview */}
        {event.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {event.description}
          </p>
        )}
        
        {/* RSVP Count */}
        {showRsvpCount && event.capacity && (
          <div className="text-sm text-gray-600 mb-4">
            <span className="font-semibold">{rsvpCount}</span> / {event.capacity} spots filled
          </div>
        )}
        
        {/* CTA - Only show for upcoming events */}
        {!isPastEvent && (
          <div className="flex gap-3 mt-4">
            <Link
              href={`/open-mats/detail?id=${event.id}`}
              className="flex-1 bg-primary-600 text-white text-center px-4 py-3 rounded-md font-semibold hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-600 focus:ring-offset-2"
            >
              {event.rsvpOpen ? 'View Details & RSVP' : 'View Details'}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
