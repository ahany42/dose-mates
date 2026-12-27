# DoseMates

A shared medicine tracker for families looking after a relative and their pets. Everyone can see what's due, who gave it and whose turn is next, so no dose is missed or given twice.

**Live app:** https://dose-mates.vercel.app

![Today screen on a laptop](docs/screenshots/laptop-today.png)

## What it does

- **Today:** shows the dose that's due now, what's been given and by whom, and what's coming up. The faces at the top are the people giving medicine that day.
- **No double doses:** each dose can only be marked once. If two people tap at the same moment, the second one is told who got there first.
- **Week:** shows who gives each medicine every day. If nobody is down for a dose, anyone can cover it.
- **Flexible schedules:** up to 12 times a day, every day, every few days or on certain weekdays.
- **Set lengths:** no end date, a number of days, weeks or months, or a total number of doses.
- **Starting a family:** you only fill in your own details. The medicines you add are for you or one of your pets.
- **Family code:** the Family page always shows the code relatives use to join. The person who started the family can remove members, which also changes the code.
- **Pets:** a family can add up to 30 pets, each with its own medicines. Pets don't have accounts. There are 53 animal pictures, from dogs and cats to parrots, geckos, axolotls, tarantulas and llamas.
- **Pictures:** everyone picks one of 14 faces. You can change yours from the **You** menu at the top left, which also has **Sign out**.
- **Reminders:** a notification when a dose is due or missed. They only appear while DoseMates is open.
- **Installable:** it's a PWA. **Download now** installs it where the browser allows that, and shows drawn steps for the person's own phone or browser where it doesn't.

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

| Adding a pet | Before the first medicine is added |
|---|---|
| ![Choosing an animal for a new pet](docs/screenshots/laptop-pets.png) | ![Empty medicine list on a laptop](docs/screenshots/laptop-empty.png) |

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
| Above 800px | Navigation on the side |

Sections are stacked in one column at every width, and the medicine form has its own page. The screens were checked in Chromium at seven widths from 320px to 1920px.

## Sign-in and privacy

- After 8 tries on an email, sign-in is blocked for 15 minutes. Devices that have signed in to that account before get their own 8 tries, so a stranger can't lock the owner out of them.
- Signing out ends the session on the server too, so a copied cookie stops working.
- Each family can only see its own members, pets, medicines and doses.
- Sign-up still tells you when an email already has an account.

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
