"""
FastAPI application entry point for the note-taking app.
"""

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import os

from .database import get_db, init_db
from .schemas import (
    NoteCreate, NoteUpdate, NoteResponse, NoteListResponse,
    TagResponse
)
from . import crud

# Create FastAPI app
app = FastAPI(
    title="Note-Taking App",
    description="A simple note-taking application with markdown support and tags",
    version="1.0.0"
)

# Get paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")


# Initialize database on startup
@app.on_event("startup")
def startup_event():
    """Initialize database tables on startup."""
    init_db()


# API Routes - Notes
@app.get("/api/notes", response_model=NoteListResponse, tags=["Notes"])
def list_notes(
    search: Optional[str] = Query(None, description="Search in title and content"),
    tag: Optional[str] = Query(None, description="Filter by tag name"),
    sort: str = Query("updated_at", description="Sort by: created_at or updated_at"),
    order: str = Query("desc", description="Sort order: asc or desc"),
    db: Session = Depends(get_db)
):
    """
    List all notes with optional search and filtering.
    """
    notes = crud.get_notes(db, search=search, tag_name=tag, sort=sort, order=order)
    return NoteListResponse(notes=notes, total=len(notes))


@app.get("/api/notes/{note_id}", response_model=NoteResponse, tags=["Notes"])
def get_note(note_id: int, db: Session = Depends(get_db)):
    """
    Get a single note by ID.
    """
    note = crud.get_note_by_id(db, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@app.post("/api/notes", response_model=NoteResponse, status_code=201, tags=["Notes"])
def create_note(note_data: NoteCreate, db: Session = Depends(get_db)):
    """
    Create a new note.
    """
    note = crud.create_note(db, note_data)
    return note


@app.put("/api/notes/{note_id}", response_model=NoteResponse, tags=["Notes"])
def update_note(note_id: int, note_data: NoteUpdate, db: Session = Depends(get_db)):
    """
    Update an existing note.
    """
    note = crud.update_note(db, note_id, note_data)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@app.delete("/api/notes/{note_id}", status_code=204, tags=["Notes"])
def delete_note(note_id: int, db: Session = Depends(get_db)):
    """
    Delete a note by ID.
    """
    success = crud.delete_note(db, note_id)
    if not success:
        raise HTTPException(status_code=404, detail="Note not found")
    return None


# API Routes - Tags
@app.get("/api/tags", response_model=List[TagResponse], tags=["Tags"])
def list_tags(db: Session = Depends(get_db)):
    """
    List all tags.
    """
    return crud.get_all_tags(db)


@app.get("/api/tags/{tag_id}/notes", response_model=NoteListResponse, tags=["Tags"])
def get_notes_by_tag(tag_id: int, db: Session = Depends(get_db)):
    """
    Get all notes with a specific tag.
    """
    tag = crud.get_tag_by_id(db, tag_id)
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    notes = crud.get_notes_by_tag(db, tag_id)
    return NoteListResponse(notes=notes, total=len(notes))


# Mount static files for frontend
if os.path.exists(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


# Serve frontend
@app.get("/", tags=["Frontend"])
def serve_frontend():
    """
    Serve the frontend HTML page.
    """
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Welcome to Note-Taking App API. Visit /docs for API documentation."}


# Health check endpoint
@app.get("/health", tags=["Health"])
def health_check():
    """
    Health check endpoint.
    """
    return {"status": "healthy"}
