# DoseMates

A shared medicine tracker for families looking after a relative. Everyone can see what's due, who gave it and whose turn is next, so no dose is missed or given twice.

**Live app:** https://dose-mates.vercel.app

![Today screen on a laptop](docs/screenshots/laptop-today.png)

## What it does

- **Today:** shows the dose that's due now, what's been given and by whom, and what's coming up.
- **No double doses:** each dose can only be marked once. If two people tap at the same moment, the second one is told who got there first.
- **Week:** shows who gives each medicine every day. If nobody is down for a dose, anyone can cover it.
- **Flexible schedules:** up to 12 times a day, every day, every few days or on certain weekdays.
- **Set lengths:** no end date, a number of days, weeks or months, or a total number of doses.
- **Family invites:** relatives join with a code.
- **Reminders:** a notification when a dose is due or missed. They only appear while DoseMates is open.
- **Installable:** it's a PWA, so it can be installed on a phone or laptop like any other app.

## Screenshots

The people and medicines shown are made up.

### Phone

| Today | Dose | Week | Add a medicine |
|---|---|---|---|
| ![Today on a phone](docs/screenshots/phone-today.png) | ![One dose on a phone](docs/screenshots/phone-dose.png) | ![Week on a phone](docs/screenshots/phone-week.png) | ![Adding a medicine on a phone](docs/screenshots/phone-add.png) |

### Laptop

| Week | Medicines |
|---|---|
| ![Week on a laptop](docs/screenshots/laptop-week.png) | ![Medicines on a laptop](docs/screenshots/laptop-medicines.png) |

| Family | Welcome |
|---|---|
| ![Family on a laptop](docs/screenshots/laptop-family.png) | ![Welcome on a laptop](docs/screenshots/laptop-welcome.png) |

<details>
<summary>Original design mockups</summary>

These were drawn before the app was built, so some details differ from the finished screens.

| Today | Week |
|---|---|
| ![Today mockup](docs/design/laptop-today.png) | ![Week mockup](docs/design/laptop-week.png) |

| Medicines | Family |
|---|---|
| ![Medicines mockup](docs/design/laptop-medicines.png) | ![Family mockup](docs/design/laptop-family.png) |

</details>

## Screen sizes

| Width | Layout |
|---|---|
| Up to 800px | Navigation bar at the bottom. The week table scrolls sideways and keeps the medicine names in view. |
| 801 to 1060px | Navigation on the side, with the medicine form below the list |
| Above 1060px | Navigation on the side, with the medicine form beside the list |

Every screen was checked in Microsoft Edge at 16 sizes from 320px to 1920px wide, including a phone held sideways and very long names.

## Built with

| Part | Tools |
|---|---|
| Site (`client`) | React, React Router, Vite, vite-plugin-pwa |
| API (`server`) | Node.js, Express, JSON Web Tokens, bcrypt |
| Database | PostgreSQL on Supabase |
| Hosting | Vercel, one project for each folder |

## Run it locally

You need a recent version of Node.js (tested on 26) and a PostgreSQL database. The API expects its tables in a schema called `dosemates`. The table setup isn't in this repo yet, so a new database has to be prepared separately.

1. Create `server/.env`:

   ```
   POSTGRES_URL=postgres://user:password@localhost:5432/postgres
   JWT_SECRET=a-long-random-value
   ```

2. Start the API on port 5000:

   ```
   cd server
   npm install
   npm run dev
   ```

3. In a second terminal, start the site:

   ```
   cd client
   npm install
   npm run dev
   ```

Vite prints the site's address and passes `/api` requests to the API.

Databases that aren't on `localhost` must use Supabase's certificate, which the API checks on every connection.

## Please note

DoseMates helps a family stay organised. It isn't medical advice, and it shouldn't be the only reminder for important medicine.
