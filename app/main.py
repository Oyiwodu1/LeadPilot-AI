from pathlib import Path
import os
import sqlite3
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
import httpx
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"
DB_PATH = BASE_DIR / "leadpilot.db"

app = FastAPI(title="LeadPilot", version="0.1.0")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialise_database():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                business_name TEXT NOT NULL,
                industry TEXT DEFAULT '',
                location TEXT DEFAULT '',
                website TEXT DEFAULT '',
                contact TEXT DEFAULT '',
                fit_status TEXT DEFAULT 'Needs review',
                notes TEXT DEFAULT '',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


initialise_database()


class BusinessSearchRequest(BaseModel):
    business_type: str = Field(min_length=2, max_length=100)
    location: str = Field(default="Nigeria", min_length=2, max_length=120)
    max_results: int = Field(default=10, ge=1, le=20)


@app.post("/api/discover")
async def discover_businesses(request: BusinessSearchRequest):
    """Search Google Places without automatically saving returned place data."""
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Business search is not configured yet. Add GOOGLE_MAPS_API_KEY to the server environment.",
        )

    query = f"{request.business_type.strip()} in {request.location.strip()}"
    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": api_key,
        "X-Goog-FieldMask": (
            "places.id,places.displayName,places.formattedAddress,"
            "places.websiteUri,places.googleMapsUri,places.types,"
            "places.businessStatus"
        ),
    }
    payload = {"textQuery": query, "pageSize": request.max_results}

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                "https://places.googleapis.com/v1/places:searchText",
                headers=headers,
                json=payload,
            )
        if response.status_code == 400:
            raise HTTPException(status_code=400, detail="Google Places rejected the search. Check the search terms and API configuration.")
        if response.status_code == 403:
            raise HTTPException(status_code=502, detail="Google Places access was denied. Check API enablement, key restrictions, and billing settings.")
        if response.status_code == 429:
            raise HTTPException(status_code=429, detail="The business search provider rate limit was reached. Please try again later.")
        response.raise_for_status()
        data = response.json()
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Business search timed out. Please try again.")
    except httpx.HTTPStatusError:
        raise HTTPException(status_code=502, detail="The business search provider returned an error.")

    results = []
    for place in data.get("places", []):
        results.append({
            "place_id": place.get("id"),
            "name": (place.get("displayName") or {}).get("text", "Unnamed business"),
            "address": place.get("formattedAddress", ""),
            "website": place.get("websiteUri", ""),
            "maps_url": place.get("googleMapsUri", ""),
            "types": place.get("types", []),
            "business_status": place.get("businessStatus", "UNKNOWN"),
        })
    return {"query": query, "results": results, "count": len(results)}


class LeadCreate(BaseModel):
    business_name: str = Field(min_length=1, max_length=160)
    industry: str = Field(default="", max_length=120)
    location: str = Field(default="", max_length=160)
    website: str = Field(default="", max_length=300)
    contact: str = Field(default="", max_length=200)
    fit_status: str = Field(default="Needs review", max_length=40)
    notes: str = Field(default="", max_length=2000)


class LeadUpdate(LeadCreate):
    pass


@app.get("/")
def home():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "LeadPilot", "version": "0.1.0"}


@app.get("/api/leads")
def list_leads(
    search: str = Query(default="", max_length=160),
    fit_status: str = Query(default="", max_length=40),
):
    sql = "SELECT * FROM leads WHERE 1=1"
    values = []
    if search.strip():
        term = f"%{search.strip()}%"
        sql += " AND (business_name LIKE ? OR industry LIKE ? OR location LIKE ?)"
        values.extend([term, term, term])
    if fit_status.strip():
        sql += " AND fit_status = ?"
        values.append(fit_status.strip())
    sql += " ORDER BY created_at DESC, id DESC"

    with get_connection() as connection:
        rows = connection.execute(sql, values).fetchall()
    return [dict(row) for row in rows]


@app.post("/api/leads", status_code=201)
def create_lead(lead: LeadCreate):
    if not lead.business_name.strip():
        raise HTTPException(status_code=422, detail="Business name is required.")

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO leads
            (business_name, industry, location, website, contact, fit_status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                lead.business_name.strip(), lead.industry.strip(), lead.location.strip(),
                lead.website.strip(), lead.contact.strip(), lead.fit_status, lead.notes.strip()
            ),
        )
        row = connection.execute(
            "SELECT * FROM leads WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
    return dict(row)


@app.put("/api/leads/{lead_id}")
def update_lead(lead_id: int, lead: LeadUpdate):
    with get_connection() as connection:
        existing = connection.execute(
            "SELECT id FROM leads WHERE id = ?", (lead_id,)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Lead not found.")

        connection.execute(
            """
            UPDATE leads SET business_name=?, industry=?, location=?, website=?,
                contact=?, fit_status=?, notes=? WHERE id=?
            """,
            (
                lead.business_name.strip(), lead.industry.strip(), lead.location.strip(),
                lead.website.strip(), lead.contact.strip(), lead.fit_status,
                lead.notes.strip(), lead_id
            ),
        )
        row = connection.execute(
            "SELECT * FROM leads WHERE id = ?", (lead_id,)
        ).fetchone()
    return dict(row)


@app.delete("/api/leads/{lead_id}", status_code=204)
def delete_lead(lead_id: int):
    with get_connection() as connection:
        cursor = connection.execute("DELETE FROM leads WHERE id = ?", (lead_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Lead not found.")
    return None


@app.get("/api/leads/export")
def export_leads():
    import csv
    import io
    from fastapi.responses import StreamingResponse

    with get_connection() as connection:
        rows = connection.execute(
            "SELECT business_name, industry, location, website, contact, fit_status, notes, created_at FROM leads ORDER BY id"
        ).fetchall()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Business", "Industry", "Location", "Website", "Public contact", "Fit status", "Notes", "Created"])
    writer.writerows([tuple(row) for row in rows])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=leadpilot-leads.csv"},
    )
