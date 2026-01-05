"""
Pydantic schemas for request/response validation.
"""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


# Tag Schemas
class TagBase(BaseModel):
    """Base schema for tag data."""
    name: str = Field(..., min_length=1, max_length=50)


class TagCreate(TagBase):
    """Schema for creating a new tag."""
    pass


class TagResponse(TagBase):
    """Schema for tag response."""
    id: int

    model_config = ConfigDict(from_attributes=True)


# Note Schemas
class NoteBase(BaseModel):
    """Base schema for note data."""
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(default="")


class NoteCreate(NoteBase):
    """Schema for creating a new note."""
    tags: List[str] = Field(default_factory=list, description="List of tag names")


class NoteUpdate(BaseModel):
    """Schema for updating an existing note."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    tags: Optional[List[str]] = Field(None, description="List of tag names")


class NoteResponse(NoteBase):
    """Schema for note response."""
    id: int
    created_at: datetime
    updated_at: datetime
    tags: List[TagResponse] = []

    model_config = ConfigDict(from_attributes=True)


class NoteListResponse(BaseModel):
    """Schema for paginated note list response."""
    notes: List[NoteResponse]
    total: int


# Search/Filter Schemas
class NoteSearchParams(BaseModel):
    """Schema for note search parameters."""
    search: Optional[str] = Field(None, description="Search term for title and content")
    tag: Optional[str] = Field(None, description="Filter by tag name")
    sort: str = Field(default="updated_at", description="Sort field")
    order: str = Field(default="desc", description="Sort order: asc or desc")
