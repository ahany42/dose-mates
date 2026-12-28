# Dose Mates

A shared medicine tracker for families looking after a relative and their pets. Everyone can see what's due, who gave it and whose turn is next, so no dose is missed or given twice.

**Live app:** https://dose-mates.vercel.app

![Today screen on a laptop](docs/screenshots/laptop-today.png)

## What it does

- **Today:** shows the dose that's due now, what's been given and by whom, and what's coming up. The faces at the top are the other people giving medicine that day.
- **No double doses:** each dose can only be marked once. If two people tap at the same moment, the second one is told who got there first.
- **Your own medicines:** Medicines has a **Mine** tab, and your own doses say **I took this**.
- **Week:** shows who gives each medicine every day. If nobody is down for a dose, anyone can cover it.
- **Flexible schedules:** up to 12 times a day, daily, at an interval of a few days, or weekly on the days you pick.
- **Set lengths:** ongoing, a number of days, weeks or months, or a total number of doses.
- **With or without food:** set it once and it shows on the dose, in Week and in Medicines.
- **Starting a family:** you only fill in your own details. Anyone who joins can add medicines too.
- **Medicines for everyone:** any member can add a medicine for any member or pet, and choose who gives each dose.
- **Family code:** the Family page always shows the code relatives use to join. The person who started the family can remove members, which also changes the code.
- **Pets:** a family can add up to 30 pets, each with its own medicines. Pets don't have accounts. There are 53 animal pictures, from dogs and cats to parrots, geckos, axolotls, tarantulas and llamas.
- **Pictures:** everyone picks one of 24 faces. You can change yours from the **You** menu at the top left, which also has **Sign out**.
- **Reminders:** a notification when a dose is due or missed. A missed one says who hasn't taken which medicine, and whose turn it was to give it. They arrive even when Dose Mates is closed. On an iPhone or iPad it has to be on the home screen first. The Today page offers **Enable notifications** until they're on.
- **Installable:** it's a PWA. **Download now** installs it where the browser allows that, and shows drawn steps for the person's own phone or browser where it doesn't.

## Screenshots

The people and medicines shown are made up.

### Phone

| Today | Dose | Week | Add a medicine |
|---|---|---|---|
| ![Today on a phone](docs/screenshots/phone-today.png) | ![One dose on a phone](docs/screenshots/phone-dose.png) | ![Week on a phone](docs/screenshots/phone-week.png) | ![Adding a medicine on a phone](docs/screenshots/phone-add.png) |

| Your menu | Download steps | Starting a family |
|---|---|---|
| ![The You menu on a phone](docs/screenshots/phone-menu.png) | ![Steps for installing on an iPhone](docs/screenshots/phone-download.png) | ![Starting a family on a phone](docs/screenshots/phone-start.png) |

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

## Built with

| Part | Tools |
|---|---|
| Site (`client`) | React, React Router, Vite, vite-plugin-pwa |
| API (`server`) | Node.js, Express, JSON Web Tokens, bcrypt |
| Database | PostgreSQL on Supabase |
| Hosting | Vercel, one project for each folder |

## Run it locally

You need a recent version of Node.js (tested on 26) and a PostgreSQL database. The API expects its tables in a schema called `dosemates`. The table setup isn't in this repo yet, so a new database has to be prepared separately. Changes to those tables are in `server/migrations`; run them before deploying. The exception is `push_schedule.sql`, which makes Supabase ask the API every 5 minutes to send reminders: run it after deploying the API, with your own API address in it.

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

Dose Mates helps a family stay organised. It isn't medical advice, and it shouldn't be the only reminder for important medicine.
