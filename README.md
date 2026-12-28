# Job Board – insiderOne Work Sample

A simple job board application where users can browse jobs, search for opportunities, save jobs they are interested in, and remove saved jobs.

The jobs and companies in this project are fictional.

## Requirements

- Node.js 20 or newer.
- No external packages required.

## How to Run

Start the application:

```bash
npm start
```

Open http://localhost:3000 in your browser.

Run the tests:

```bash
npm test
```

## What I Built

- Added a Save button to each job.
- Added a Saved Jobs section on the same page.
- Added the ability to remove saved jobs.
- Implemented APIs to save, list, and remove jobs.
- Prevented duplicate jobs from being saved.
- Added error handling for unknown job IDs and invalid request bodies.
- Stored saved job IDs in a JSON file so they remain saved after refreshing the page.
- Added automated tests using Node.js's built-in test runner.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs` | Get and search jobs |
| POST | `/api/saved` | Save a job |
| GET | `/api/saved` | Get saved jobs |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

## Project Structure

- `server.js` – HTTP server and API routes.
- `lib/jobs.js` – Loading and searching jobs.
- `lib/saved.js` – Saving, listing, and removing jobs.
- `jobs.json` – Fictional job data.
- `data/saved-jobs.json` – Stores saved job IDs.
- `public/` – HTML, CSS, and JavaScript frontend.
- `test/` – Automated tests.

## One Technical Decision

I chose to store saved job IDs in a JSON file instead of using a database because the assignment required simple persistence. This keeps the application lightweight and avoids additional dependencies.

## Tests

I added tests for:
- Getting saved jobs.
- Saving a valid job.
- Preventing duplicate saves.
- Handling unknown job IDs.
- Removing saved jobs.

The existing job tests are also included.

**Test result: 8 tests passed, 0 failed.**

## What I Would Do Next

- Improve the user interface.
- Add better loading and error messages.
- Add user authentication.
- Use a database if the application needs to support more users and data.

## AI Tool Usage

I used ChatGPT for guidance during implementation and testing. I reviewed and tested the changes locally.
