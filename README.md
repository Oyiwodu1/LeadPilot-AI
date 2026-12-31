# LeadPilot

LeadPilot is an independent, mobile-friendly web application for researching, organising, and qualifying business prospects.

## Current version

The first application milestone is a personal lead manager. It currently supports:

- Saving business prospects with industry, location, website, public business contact, fit status, and research notes
- Viewing, searching, and filtering saved leads
- Editing and deleting lead records
- Exporting saved records to CSV
- A responsive dashboard for desktop and mobile browsers

**Important:** automated business discovery and AI-powered research are not implemented yet. The current version does not pretend that manually saved leads were discovered or verified automatically.

## Technology

- Python and FastAPI for the backend/API
- HTML, CSS, and JavaScript for the browser interface
- SQLite for the initial local development database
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
