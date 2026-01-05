"""
CRUD operations for notes and tags.
"""

from typing import List, Optional
from sqlalchemy import or_, desc, asc
from sqlalchemy.orm import Session

from .models import Note, Tag
from .schemas import NoteCreate, NoteUpdate


# Tag Operations
def get_or_create_tag(db: Session, tag_name: str) -> Tag:
    """
    Get an existing tag by name or create a new one.
    """
    tag = db.query(Tag).filter(Tag.name == tag_name.strip().lower()).first()
    if not tag:
        tag = Tag(name=tag_name.strip().lower())
        db.add(tag)
        db.commit()
        db.refresh(tag)
    return tag


def get_all_tags(db: Session) -> List[Tag]:
    """
    Get all tags ordered by name.
    """
    return db.query(Tag).order_by(Tag.name).all()


def get_tag_by_id(db: Session, tag_id: int) -> Optional[Tag]:
    """
    Get a single tag by ID.
    """
    return db.query(Tag).filter(Tag.id == tag_id).first()


def get_tag_by_name(db: Session, tag_name: str) -> Optional[Tag]:
    """
    Get a single tag by name.
    """
    return db.query(Tag).filter(Tag.name == tag_name.strip().lower()).first()


def delete_orphan_tags(db: Session) -> int:
    """
    Delete tags that are not associated with any notes.
    Returns the number of deleted tags.
    """
    orphan_tags = db.query(Tag).filter(~Tag.notes.any()).all()
    count = len(orphan_tags)
    for tag in orphan_tags:
        db.delete(tag)
    db.commit()
    return count


# Note Operations
def create_note(db: Session, note_data: NoteCreate) -> Note:
    """
    Create a new note with optional tags.
    """
    # Create the note
    note = Note(
        title=note_data.title,
        content=note_data.content
    )
    
    # Add tags
    for tag_name in note_data.tags:
        tag = get_or_create_tag(db, tag_name)
        note.tags.append(tag)
    
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


def get_note_by_id(db: Session, note_id: int) -> Optional[Note]:
    """
    Get a single note by ID.
    """
    return db.query(Note).filter(Note.id == note_id).first()


def get_notes(
    db: Session,
    search: Optional[str] = None,
    tag_name: Optional[str] = None,
    sort: str = "updated_at",
    order: str = "desc"
) -> List[Note]:
    """
    Get all notes with optional filtering and sorting.
    
    Args:
        db: Database session
        search: Search term for title and content
        tag_name: Filter by tag name
        sort: Field to sort by (created_at or updated_at)
        order: Sort order (asc or desc)
    """
    query = db.query(Note)
    
    # Apply search filter
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Note.title.ilike(search_term),
                Note.content.ilike(search_term)
            )
        )
    
    # Apply tag filter
    if tag_name:
        query = query.filter(Note.tags.any(Tag.name == tag_name.strip().lower()))
    
    # Apply sorting
    sort_field = Note.updated_at if sort == "updated_at" else Note.created_at
    if order == "asc":
        query = query.order_by(asc(sort_field))
    else:
        query = query.order_by(desc(sort_field))
    
    return query.all()


def update_note(db: Session, note_id: int, note_data: NoteUpdate) -> Optional[Note]:
    """
    Update an existing note.
    """
    note = get_note_by_id(db, note_id)
    if not note:
        return None
    
    # Update fields if provided
    if note_data.title is not None:
        note.title = note_data.title
    if note_data.content is not None:
        note.content = note_data.content
    
    # Update tags if provided
    if note_data.tags is not None:
        # Clear existing tags
        note.tags = []
        # Add new tags
        for tag_name in note_data.tags:
            tag = get_or_create_tag(db, tag_name)
            note.tags.append(tag)
    
    db.commit()
    db.refresh(note)
    
    # Clean up orphan tags
    delete_orphan_tags(db)
    
    return note


def delete_note(db: Session, note_id: int) -> bool:
    """
    Delete a note by ID.
    Returns True if the note was deleted, False if not found.
    """
    note = get_note_by_id(db, note_id)
    if not note:
        return False
    
    db.delete(note)
    db.commit()
    
    # Clean up orphan tags
    delete_orphan_tags(db)
    
    return True


def get_notes_by_tag(db: Session, tag_id: int) -> List[Note]:
    """
    Get all notes with a specific tag.
    """
    tag = get_tag_by_id(db, tag_id)
    if not tag:
        return []
    return tag.notes
