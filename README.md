# Promoter Connect

**Built by a promoter, for promoters.** A web platform that connects event companies with promoters, from posting a gig to rating each other after the event.

**Live site:** [promoterconnect.site](https://promoterconnect.site)

![Promoter Connect homepage](docs/screenshots/home.png)

## The problem

Hiring promoters for sampling drives, brand activations, store launches and exhibitions is usually done through scattered WhatsApp groups and phone calls.

- **Promoters** struggle to find genuine gigs, have no single professional profile, and find it hard to build a track record.
- **Companies** spend hours finding reliable people, coordinate everything by hand, and have no way to check someone's history.
- **There is no dedicated place** where both sides can find each other, apply, hire and rate in one flow.

Promoter Connect turns that informal process into a quick, structured booking.

## Features

**For promoters**
- Profile with photo, city, skills, languages, experience and a portfolio
- Browse and search open gigs by area, category, date and pay
- Apply to regular gigs in one tap, or book urgent spots instantly
- See the venue's distance and a rough travel time
- Check in at the venue with a photo and location
- Upcoming and completed bookings, earnings and ratings on the dashboard

**For companies**
- Company profile with logo and contact details
- Post regular gigs, or urgent gigs that stay open for 60 minutes with a live countdown
- Review applications and accept them one by one or all at once
- Edit a posted gig; booked and waiting promoters are told what changed
- See who checked in, with photo and location
- Search promoters by city, skills and rating
- Mark the event as done, then rate each promoter

**For everyone**
- Email or Google sign-in with separate promoter and company accounts
- Two-way ratings and reviews after every event
- Notifications for new gigs, applications, bookings and changes
- Share any gig to WhatsApp, Facebook, X, LinkedIn, Telegram or email, with a link that opens it directly
- Invite codes with sign-up counts
- Contact and payment details shown only to a company that has booked the promoter
- Brand partners, brands worked with, and a past events photo gallery on the homepage
- Light and dark themes, built mobile-first

**For admins**
- Dashboard with sign-up numbers and the user list
- Manage the past events photo gallery

## Screenshots

| About page | Sign up | Phone |
|---|---|---|
| ![About page](docs/screenshots/about.png) | ![Sign up](docs/screenshots/sign-up.png) | ![Homepage on a phone](docs/screenshots/home-mobile.png) |

## How it works

1. **Sign up** with email or Google and choose promoter or company.
2. **Build a profile**: photo, phone and city are required.
3. **Post or find a gig**: regular (apply and get accepted) or urgent (book directly).
4. **Apply or book**: companies accept applicants, or promoters take urgent spots.
5. **Work the event**: promoters check in from the venue.
6. **Rate each other** once the company marks the event done.

### Urgent hiring

- An urgent post is open for 60 minutes (`urgentDeadlineMs = now + 60 min`) and shows at the top of the gig list with a countdown.
- Booking runs a Firestore transaction on the booking id `${eventId}_${promoterId}`, so two promoters can't both take the last spot.
- When the last spot fills, the same transaction marks the gig `fulfilled`. If the hour runs out first, it becomes `window_ended`, and the company can reopen it for another hour or cancel.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS and JavaScript (ES modules), no framework and no build step |
| Authentication | Firebase Authentication (email/password and Google) |
| Database | Cloud Firestore, protected by [`firestore.rules`](firestore.rules) |
| Image storage | Supabase Storage |
| Hosting | Vercel (each push to `main` deploys to production) |

## Project structure

```
index.html              Homepage
about.html              About us
auth/                   Sign up, log in, finish an interrupted sign-up
promoter/               Dashboard, find gigs, bookings, booking detail, profile, ratings
company/                Dashboard, post or edit event, events list, event detail, find promoters, profile
shared/                 Public promoter and company profiles
admin/                  Admin dashboard and a demo-data seeder
css/                    main.css (design tokens, layout, pages), components.css, dashboard.css
js/                     Shared modules (see below)
firestore.rules         Database security rules
vercel.json             Clean URLs, redirects and security headers
docs/screenshots/       Images used in this README
```

| Module | What it does |
|---|---|
| `auth.js` | Sign-up, login, Google sign-in, page guards, admin check |
| `events.js` | Post, edit, list, watch, cancel and reopen events; urgent windows |
| `booking.js` | Booking a spot (transaction), applications, completing an event |
| `checkin.js` | Check-in photo and location |
| `ratings.js`, `rating-form.js` | Two-way ratings, running averages and the star form |
| `notifications.js` | Notification inbox and the navbar bell |
| `db.js` | Promoter and company profiles, portfolio, promoter search |
| `contacts.js`, `payouts.js` | Phone numbers and payment details, shown only after a booking |
| `referrals.js` | Invite codes and sign-up counts |
| `share.js` | Sharing gigs to other apps |
| `brands.js`, `showcase.js` | Brand partners, brands worked with, past events gallery |
| `geo.js` | Location and rough travel-time estimates |
| `storage.js` | Image uploads, with images shrunk before upload |
| `render.js`, `ui.js`, `icons.js`, `layout.js` | Shared UI: cards, formatting, modals, toasts, icons, navbar and footer |

## Security

- **Database rules** check every write: who can create or change each document, which fields, and that values make sense. For example, ratings and completed-event counts can't be edited by hand, and a booking must match its event.
- **Private details** (phone number, payment method) are readable only by a company that has actually booked that promoter.
- **Security headers** in `vercel.json`: Content Security Policy, X-Frame-Options, nosniff, Referrer-Policy and Permissions-Policy.
- **Public keys only.** The Firebase and Supabase keys in `js/` are public browser keys by design; access is controlled by the rules above.

## Running it yourself

1. **Firebase:** create a project, enable Email/Password and Google sign-in, create a Firestore database, and put the web app config in [`js/firebase-config.js`](js/firebase-config.js). Paste [`firestore.rules`](firestore.rules) into Firestore → Rules and publish. Rules aren't deployed with the site, so publish again whenever that file changes.
2. **Supabase:** create a project, add a public bucket called `promoter-connect-uploads` with a policy that allows uploads, and put the project URL and publishable key in [`js/supabase-config.js`](js/supabase-config.js). Free projects pause after a week without activity; restore them from the Supabase dashboard.
3. **Admins:** create a Firestore document at `admins/{uid}` for each admin's user ID.
4. **Run locally** with any static server (ES modules need `http://`, not `file://`):

   ```bash
   python3 -m http.server 5500
   ```

`/admin/seed` writes sample data (ids start with `demo_`) for testing. Don't run it against the live database.

## Known limitations

There's no backend server, so a few jobs a server would normally do are handled by the browser:

- Expired urgent windows are closed by the first signed-in visitor who sees them, not by a scheduled job.
- Rating averages and completed-event counts on a profile are updated by the other party's browser. The rules only allow a step of one, but a scheduled Cloud Function would be the proper fix.
- Image storage isn't scoped per user. A small server that checks the Firebase sign-in before uploading would fix this.
- Profiles (without phone or payment details) are visible to any signed-in user, because search needs them.

## Future scope

- Smart gig recommendations based on skills, location and event needs
- In-app chat between companies and promoters
- Analytics dashboards for companies and promoters
- Scheduled server jobs for urgent windows and rating averages

## Tools used

- **Development:** Visual Studio Code, Git and GitHub, Vercel, the Firebase console and the Supabase dashboard.
- **AI assistance:** Claude, an AI assistant by Anthropic, helped write and test code, refine the design and draft documentation. Commits it worked on carry a `Co-Authored-By: Claude` line. The idea, requirements, product decisions, content and brand partnerships are the team's own.

## Team

Khushboo Yadav
