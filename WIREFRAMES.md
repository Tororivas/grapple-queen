# Wireframes - Grapple Queens MVP

## Mobile-First Design (320px - 768px)

### Home Page (/)
```
┌─────────────────────────┐
│ [☰] Grapple Queens      │ ← Sticky nav
├─────────────────────────┤
│                         │
│  Women-Only BJJ &       │ ← Hero (purple gradient)
│  Grappling Open Mats    │
│                         │
│  Safe, empowering...    │
│                         │
│ [View Upcoming Events]  │ ← CTA
│ [Learn More]            │
│                         │
├─────────────────────────┤
│                         │
│ 🥋 Women-Only Training  │ ← Badge section
│ Spaces                  │
│                         │
│ All Grapple Queens...   │
│                         │
├─────────────────────────┤
│                         │
│ Upcoming Open Mats      │ ← Events preview
│ Join us at one of our...│
│                         │
│ ┌─────────────────────┐ │
│ │ [Event Image]       │ │
│ │ Women-Only Badge    │ │
│ │ Event Title         │ │
│ │ 📅 Date & Time      │ │
│ │ 📍 Location         │ │
│ │ [gi] [nogi] [tags]  │ │
│ │ [View Details]      │ │
│ └─────────────────────┘ │
│                         │
│ (2 more event cards)    │
│                         │
│ [View All Events →]     │
│                         │
├─────────────────────────┤
│                         │
│ Follow Our Journey      │ ← Instagram section
│ @grapplequeens          │
│                         │
│ ┌────┬────┬────┬────┐  │
│ │[IG]│[IG]│[IG]│[IG]│  │ ← 2x4 grid
│ ├────┼────┼────┼────┤  │
│ │[IG]│[IG]│[IG]│[IG]│  │
│ └────┴────┴────┴────┘  │
│                         │
├─────────────────────────┤
│                         │
│ Ready to Roll?          │ ← CTA section
│ Find an open mat...     │
│                         │
│ [Browse Events]         │
│ [View Map]              │
│                         │
├─────────────────────────┤
│ Grapple Queens          │ ← Footer
│ Quick Links | Legal     │
│ © 2025 All rights...    │
└─────────────────────────┘
```

### Upcoming Events (/open-mats)
```
┌─────────────────────────┐
│ [☰] Grapple Queens      │
├─────────────────────────┤
│                         │
│ Upcoming Open Mats      │ ← Page header
│ Women-only BJJ and...   │
│                         │
├─────────────────────────┤
│ ┌─────────────────────┐ │
│ │ Filter by City     ▾│ │ ← Filters section
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Filter by Type     ▾│ │
│ └─────────────────────┘ │
│ [Clear filters]         │
├─────────────────────────┤
│                         │
│ ┌─────────────────────┐ │
│ │ [Event Card]        │ │ ← Event grid
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ [Event Card]        │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ [Event Card]        │ │
│ └─────────────────────┘ │
│                         │
└─────────────────────────┘
```

### Event Detail (/open-mats/[id])
```
┌─────────────────────────┐
│ [☰] Grapple Queens      │
├─────────────────────────┤
│                         │
│ [Event Hero Image]      │ ← Full-width image
│ [Women-Only Badge]      │
│                         │
├─────────────────────────┤
│                         │
│ Event Title             │ ← Event header
│ [gi] [nogi] [tags]      │
│                         │
│ 📅 Friday, Dec 20, 2025 │
│    10:00 AM - 12:00 PM  │
│                         │
│ 📍 Mission Grappling... │
│    San Francisco, CA    │
│                         │
├─────────────────────────┤
│                         │
│ [Map Preview]           │ ← Interactive map
│ [Get Directions →]      │
│                         │
├─────────────────────────┤
│                         │
│ About This Event        │
│ Join us for a welcoming │
│ open mat session for... │
│                         │
├─────────────────────────┤
│                         │
│ Required Waivers        │
│ ┌─────────────────────┐ │
│ │ 📄 General Waiver ↗ │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 📄 COVID Waiver   ↗ │ │
│ └─────────────────────┘ │
│                         │
├─────────────────────────┤
│                         │
│ 15 / 30 spots filled    │ ← RSVP status
│                         │
│ [RSVP Now]              │ ← RSVP button (44px)
│                         │
├─────────────────────────┤
│ Hosted by               │
│ Grapple Queens          │
│ @grapplequeens          │
└─────────────────────────┘
```

### RSVP Drawer (Modal)
```
┌─────────────────────────┐
│ [×]                     │ ← Close button
│                         │
│ RSVP for Event Title    │ ← Drawer header
│ Reserve your spot for...│
│                         │
├─────────────────────────┤
│                         │
│ Email Address *         │
│ ┌─────────────────────┐ │
│ │ you@example.com     │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ □ I agree to        │ │ ← Checkbox (20px)
│ │   complete the      │ │
│ │   required waivers  │ │
│ └─────────────────────┘ │
│                         │
│ [Cancel]  [Submit RSVP] │ ← Actions (44px)
│                         │
└─────────────────────────┘
```

### Past Events (/open-mats/past)
```
┌─────────────────────────┐
│ [☰] Grapple Queens      │
├─────────────────────────┤
│                         │
│ Past Open Mats          │
│ Relive the memories...  │
│                         │
├─────────────────────────┤
│ ┌─────────────────────┐ │
│ │ [Search events...]  │ │ ← Search bar
│ └─────────────────────┘ │
├─────────────────────────┤
│                         │
│ December 2025           │ ← Month grouping
│                         │
│ ┌─────────────────────┐ │
│ │ [Event Card]        │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ [Event Card]        │ │
│ └─────────────────────┘ │
│                         │
│ November 2025           │
│                         │
│ ┌─────────────────────┐ │
│ │ [Event Card]        │ │
│ └─────────────────────┘ │
│                         │
└─────────────────────────┘
```

## Desktop Hints (1024px+)

### Home Page - Desktop
```
┌──────────────────────────────────────────────────────┐
│ Grapple Queens    Home  Events  Locations  About  [Sign In] │
├──────────────────────────────────────────────────────┤
│                                                      │
│         Women-Only BJJ & Grappling Open Mats        │
│                                                      │
│         Safe, empowering spaces for women...        │
│                                                      │
│         [View Upcoming Events]  [Learn More]        │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│              Upcoming Open Mats                      │
│                                                      │
│ ┌──────────┬──────────┬──────────┐                  │
│ │ Event 1  │ Event 2  │ Event 3  │ ← 3-column grid │
│ │ [Card]   │ [Card]   │ [Card]   │                  │
│ └──────────┴──────────┴──────────┘                  │
│                                                      │
├──────────────────────────────────────────────────────┤
│              Follow Our Journey                      │
│                                                      │
│ ┌────┬────┬────┬────┬────┬────┬────┬────┐          │
│ │ IG │ IG │ IG │ IG │ IG │ IG │ IG │ IG │ ← 4x2   │
│ └────┴────┴────┴────┴────┴────┴────┴────┘          │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### Upcoming Events - Desktop
```
┌──────────────────────────────────────────────────────┐
│ [Navigation]                                         │
├──────────────────────────────────────────────────────┤
│                  Upcoming Open Mats                  │
│                                                      │
├──────────────────────────────────────────────────────┤
│ Filter by City ▾    Filter by Type ▾   [Clear]      │
├──────────────────────────────────────────────────────┤
│                                                      │
│ ┌──────────┬──────────┬──────────┐                  │
│ │ Event 1  │ Event 2  │ Event 3  │ ← 3-col grid    │
│ └──────────┴──────────┴──────────┘                  │
│ ┌──────────┬──────────┬──────────┐                  │
│ │ Event 4  │ Event 5  │ Event 6  │                  │
│ └──────────┴──────────┴──────────┘                  │
│                                                      │
└──────────────────────────────────────────────────────┘
```

## Key Design Principles

1. **Mobile-First**: All layouts start at 320px
2. **Touch Targets**: Minimum 44px for buttons/links
3. **High Contrast**: WCAG AA compliant colors
4. **Clear Hierarchy**: Size/weight indicate importance
5. **Women-Only Badge**: Always visible on event content
6. **Accessibility**: Focus indicators, semantic HTML, ARIA labels
7. **Performance**: Static pages, optimized images
8. **Progressive Enhancement**: Works without JS, better with it

## Color Palette

- **Primary**: Purple (#c026d3) - Brand, CTAs
- **Secondary**: Teal (#14b8a6) - Accents
- **Success**: Green - Confirmations
- **Warning**: Yellow - Alerts
- **Error**: Red - Errors, required fields
- **Neutrals**: Gray scale for text/backgrounds

## Typography

- **Headings**: Bold, large (text-4xl → text-6xl)
- **Body**: Regular, readable (text-base → text-lg)
- **Small**: Details, labels (text-sm → text-xs)
- **Font**: Inter (system fallback)

## Spacing

- **Mobile**: 16px (px-4), 24px (py-6)
- **Desktop**: 24px (px-6), 32px (py-8), 48px (py-12)
- **Max Width**: 1280px (max-w-7xl)
