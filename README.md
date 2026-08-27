# Props Boy

Props Boy is a lightweight web app for tracking exhibition props, display supports, and related inventory records. It is designed for fast data entry, searching, and basic status tracking, with photo uploads and spreadsheet export built in.

## Overview

This project is a simple Node.js + Express application backed by SQLite. It serves a browser-based inventory dashboard where staff can:

- add new props or display support items
- edit or delete existing records
- upload item photos
- search by catalogue number, title, location, notes, or other fields
- mark items as booked / on loan
- export the current inventory to Excel

The app stores its data in a local SQLite database file named `props.db` in the project root.

## Features

- Inventory form for new records
- Search and filter support across common fields
- Photo upload support for each item
- Booking / loan tracking using `booked_for` and `booked_by`
- Automatic catalogue numbering using a year + sequence format such as `X2026.1`
- Excel export for current records
- Simple themed front-end interface with default, semi-fun, and too-fun styles

## Tech Stack

- Node.js
- Express
- SQLite3
- Bootstrap
- XLSX for Excel export
- qrcodejs / QR-related UI support

## Project Structure

```text
propTracker/
├── public/
│   ├── index.html
│   ├── index.bak
│   └── css/
│       ├── semifun.css
│       └── toofun.css
├── server.js
├── package.json
├── props.db
├── README.md
└── package-lock.json
```

## Requirements

- Node.js 18+ recommended
- npm

## Installation

From the project root:

```bash
npm install
```

## Run the App

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

## GitHub Pages Test Branch

The `demo/local-storage-pages` branch is a static test version for GitHub Pages. It replaces the Express API and SQLite database with browser `localStorage`, so the app can be tested without running Node.js.

Data in this branch is stored only in the current browser and is not shared with other testers or devices. Photos are stored as data URLs in browser storage, so use small test images. The Express/SQLite version on `main` remains the version for shared or persistent data.

To publish the test branch:

1. Push the branch to GitHub:

```bash
git push -u origin demo/local-storage-pages
```

2. In the repository settings, open **Pages** and choose **GitHub Actions** as the source.
3. The included workflow deploys the `public/` folder whenever this branch is updated.

The resulting project-site URL will normally be:

```text
https://<github-user>.github.io/<repository-name>/
```

## How It Works

1. Open the app in a browser.
2. Fill in the form with the item details.
3. Add a photo if needed.
4. Click “Save Item”.
5. Use the search panel to find existing records.
6. Edit or delete records from the listing table.
7. Export the full list to Excel from the summary panel.

## API Endpoints

The server exposes a small REST API for managing props:

- `GET /api/props` — fetch all items
- `GET /api/props/search?q=...` — search items
- `GET /api/props/:id` — fetch one item
- `POST /api/props` — create a new item
- `PUT /api/props/:id` — update an item
- `DELETE /api/props/:id` — delete an item

## Database Notes

The application creates and uses the SQLite database file `props.db` automatically when the server starts. If the file does not yet exist, it is created for you.

## Notes

This is a practical internal-use inventory tool rather than a large production system. It is best suited for a small museum, collection, or exhibition team that needs a simple local tracking workflow.


