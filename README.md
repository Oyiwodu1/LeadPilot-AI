# LeadPilot

LeadPilot is an independent, mobile-friendly web application for researching, organising, and qualifying business prospects.

## Current version

The first application milestone is a personal lead manager. It currently supports:

- Saving business prospects with industry, location, website, public business contact, fit status, and research notes
- Viewing, searching, and filtering saved leads
- Editing and deleting lead records
- A first business-discovery interface backed by the Google Places API (requires a server-side API key)
- Exporting saved records to CSV
- A responsive dashboard for desktop and mobile browsers

**Current discovery status:** the Google Places search endpoint and browser interface are now in the codebase. Live searches are not ready until a Google Places API key is configured on the server and the application is tested. Search results are displayed for review and are not automatically copied into the saved-leads database. AI-powered website research and qualification are not implemented yet.

## Technology

- Python and FastAPI for the backend/API
- HTML, CSS, and JavaScript for the browser interface
- SQLite for the initial local development database
- Google Places API (New) for business discovery
- Render configuration included for a later deployment step

## Run locally

1. Install Python 3.11 or newer.
2. Create and activate a virtual environment.
3. Install dependencies:

   `pip install -r requirements.txt`

4. Start the application:

   `uvicorn app.main:app --reload`

5. Open http://127.0.0.1:8000 in your browser.

The API health check is available at `/api/health`.

## Business discovery setup

The discovery endpoint uses Google Places API (New) Text Search. Before enabling it:

1. Create or select a Google Cloud project.
2. Enable Places API (New) and configure billing.
3. Create an API key restricted to the Places API and to the server environment where possible.
4. Set the key as the `GOOGLE_MAPS_API_KEY` environment variable in the server configuration. Do not put the key in browser JavaScript or commit it to Git.
5. Set appropriate Google Cloud quotas and budget alerts before testing live searches.

The endpoint accepts a business type, location, and a result limit of up to 20. It requests only selected business fields. Search results are temporary and are not automatically stored as leads. Review Google's current Places policies, attribution requirements, and storage restrictions before adding any persistence or exporting provider-sourced data. A configured key and billing account may incur charges for searches.

Example local environment variable (keep the actual value private):

`GOOGLE_MAPS_API_KEY=your_key_here`

## Project structure

```
LeadPilot-AI/
├── app/
│   ├── __init__.py
│   └── main.py
├── static/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── docs/
├── requirements.txt
├── render.yaml
└── README.md
```

## Roadmap

1. Finish and test the personal lead manager.
2. Add a persistent production database before relying on hosted data.
3. Add a real business-discovery/search provider and retain source links.
4. Add evidence-based lead qualification and AI-assisted research.
5. Add secure accounts and workspaces if the app is opened to other users.

## Data and privacy

The initial local version uses a SQLite database file. Do not put private personal information into lead records. Store only appropriate business contact details and research notes. Before public deployment, configure durable database storage, authentication, and production security.

## Project status

Early development. This repository is the independent LeadPilot application, not an Agensi listing or approved Agensi integration.
