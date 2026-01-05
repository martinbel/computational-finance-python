# Note-Taking App

A simple, single-user note-taking application with markdown support and tag organization.

## Features

- **Create, Read, Update, Delete (CRUD)** - Full note management
- **Markdown Support** - Write notes in markdown with live preview
- **Tags** - Organize notes with tags for easy filtering
- **Search** - Search notes by title and content
- **Responsive Design** - Works on desktop and mobile devices
- **Automatic API Documentation** - Swagger UI at `/docs`

## Tech Stack

- **Backend**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Markdown**: marked.js with highlight.js for code syntax

## Project Structure

```
note-taking-app/
├── backend/
│   ├── __init__.py
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # SQLite connection & session
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   ├── crud.py              # Database operations
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── index.html           # Main HTML page
│   ├── css/
│   │   └── styles.css       # Application styles
│   └── js/
│       ├── app.js           # Main application logic
│       ├── api.js           # API client functions
│       └── markdown.js      # Markdown rendering
├── data/
│   └── notes.db             # SQLite database (created at runtime)
└── README.md
```

## Installation

### Prerequisites

- Python 3.9 or higher
- pip (Python package manager)

### Setup

1. Navigate to the note-taking-app directory:
   ```bash
   cd note-taking-app
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

4. Run the application:
   ```bash
   uvicorn backend.main:app --reload
   ```

5. Open your browser and navigate to:
   - **App**: http://localhost:8000
   - **API Docs**: http://localhost:8000/docs

## API Endpoints

### Notes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notes` | List all notes (with optional search/tag filter) |
| `GET` | `/api/notes/{id}` | Get a single note by ID |
| `POST` | `/api/notes` | Create a new note |
| `PUT` | `/api/notes/{id}` | Update an existing note |
| `DELETE` | `/api/notes/{id}` | Delete a note |

### Tags

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tags` | List all tags |
| `GET` | `/api/tags/{id}/notes` | Get all notes with a specific tag |

### Query Parameters for GET /api/notes

- `search`: Search term for title and content
- `tag`: Filter by tag name
- `sort`: Sort by `created_at` or `updated_at` (default: `updated_at`)
- `order`: Sort order `asc` or `desc` (default: `desc`)

## Usage

### Creating a Note

1. Click the "+ New Note" button
2. Enter a title
3. Write your content in markdown
4. Add tags by typing in the tag input and pressing Enter
5. Click "Save" or press Ctrl+S

### Markdown Support

The app supports full GitHub Flavored Markdown including:

- **Headers**: `# H1`, `## H2`, etc.
- **Emphasis**: `*italic*`, `**bold**`
- **Lists**: Ordered and unordered
- **Code**: Inline \`code\` and fenced code blocks with syntax highlighting
- **Links**: `[text](url)`
- **Images**: `![alt](url)`
- **Blockquotes**: `> quote`
- **Tables**: GFM table syntax

### Keyboard Shortcuts

- **Ctrl+S / Cmd+S**: Save note
- **Escape**: Close modal dialogs

## Development

### Running in Development Mode

```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

The `--reload` flag enables auto-reload on code changes.

### Database

The SQLite database is automatically created at `data/notes.db` when the application starts. To reset the database, simply delete this file.

## License

This project is open source and available under the MIT License.
