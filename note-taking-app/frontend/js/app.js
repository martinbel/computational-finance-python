/**
 * Main application logic for the note-taking app.
 */

// Application state
const AppState = {
    notes: [],
    tags: [],
    currentNote: null,
    currentFilter: {
        search: '',
        tag: null,
    },
    isPreviewMode: false,
    hasUnsavedChanges: false,
};

// DOM Elements
const elements = {
    // Sidebar
    searchInput: document.getElementById('search-input'),
    tagsList: document.getElementById('tags-list'),
    notesList: document.getElementById('notes-list'),
    
    // Note Panel
    emptyState: document.getElementById('empty-state'),
    noteEditor: document.getElementById('note-editor'),
    noteTitle: document.getElementById('note-title'),
    noteContent: document.getElementById('note-content'),
    noteTags: document.getElementById('note-tags'),
    tagInput: document.getElementById('tag-input'),
    noteCreated: document.getElementById('note-created'),
    noteUpdated: document.getElementById('note-updated'),
    
    // Editor
    markdownEditor: document.getElementById('markdown-editor'),
    markdownPreview: document.getElementById('markdown-preview'),
    
    // Buttons
    newNoteBtn: document.getElementById('new-note-btn'),
    previewBtn: document.getElementById('preview-btn'),
    saveBtn: document.getElementById('save-btn'),
    deleteBtn: document.getElementById('delete-btn'),
    
    // Modal
    deleteModal: document.getElementById('delete-modal'),
    cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
    confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message'),
};

/**
 * Initialize the application.
 */
async function initApp() {
    // Load initial data
    await Promise.all([
        loadNotes(),
        loadTags(),
    ]);
    
    // Set up event listeners
    setupEventListeners();
    
    console.log('Note-taking app initialized');
}

/**
 * Set up all event listeners.
 */
function setupEventListeners() {
    // New note button
    elements.newNoteBtn.addEventListener('click', createNewNote);
    
    // Search input
    let searchTimeout;
    elements.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            AppState.currentFilter.search = e.target.value;
            loadNotes();
        }, 300);
    });
    
    // Tag input (add tags on Enter)
    elements.tagInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTagToNote(e.target.value);
            e.target.value = '';
        }
    });
    
    // Preview toggle
    elements.previewBtn.addEventListener('click', togglePreview);
    
    // Save button
    elements.saveBtn.addEventListener('click', saveCurrentNote);
    
    // Delete button
    elements.deleteBtn.addEventListener('click', () => {
        elements.deleteModal.classList.remove('hidden');
    });
    
    // Cancel delete
    elements.cancelDeleteBtn.addEventListener('click', () => {
        elements.deleteModal.classList.add('hidden');
    });
    
    // Confirm delete
    elements.confirmDeleteBtn.addEventListener('click', deleteCurrentNote);
    
    // Track unsaved changes
    elements.noteTitle.addEventListener('input', () => {
        AppState.hasUnsavedChanges = true;
    });
    elements.noteContent.addEventListener('input', () => {
        AppState.hasUnsavedChanges = true;
        if (AppState.isPreviewMode) {
            updatePreview();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl+S to save
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            if (AppState.currentNote !== null || elements.noteTitle.value) {
                saveCurrentNote();
            }
        }
        
        // Escape to close modal
        if (e.key === 'Escape') {
            elements.deleteModal.classList.add('hidden');
        }
    });
    
    // Close modal on backdrop click
    elements.deleteModal.addEventListener('click', (e) => {
        if (e.target === elements.deleteModal) {
            elements.deleteModal.classList.add('hidden');
        }
    });
}

/**
 * Load notes from the API.
 */
async function loadNotes() {
    try {
        const params = {};
        if (AppState.currentFilter.search) {
            params.search = AppState.currentFilter.search;
        }
        if (AppState.currentFilter.tag) {
            params.tag = AppState.currentFilter.tag;
        }
        
        const response = await NotesAPI.getAll(params);
        AppState.notes = response.notes;
        renderNotesList();
    } catch (error) {
        showToast('Failed to load notes', true);
    }
}

/**
 * Load tags from the API.
 */
async function loadTags() {
    try {
        AppState.tags = await TagsAPI.getAll();
        renderTagsList();
    } catch (error) {
        showToast('Failed to load tags', true);
    }
}

/**
 * Render the notes list in the sidebar.
 */
function renderNotesList() {
    const container = elements.notesList;
    
    if (AppState.notes.length === 0) {
        container.innerHTML = '<p class="text-muted" style="padding: 1rem; font-size: 0.9rem;">No notes found</p>';
        return;
    }
    
    container.innerHTML = AppState.notes.map(note => `
        <div class="note-item ${AppState.currentNote && AppState.currentNote.id === note.id ? 'active' : ''}" 
             data-id="${note.id}">
            <div class="note-item-title">${escapeHtml(note.title)}</div>
            <div class="note-item-preview">${getMarkdownPreview(note.content, 50)}</div>
            <div class="note-item-date">${formatDate(note.updated_at)}</div>
        </div>
    `).join('');
    
    // Add click handlers
    container.querySelectorAll('.note-item').forEach(item => {
        item.addEventListener('click', () => {
            const noteId = parseInt(item.dataset.id);
            selectNote(noteId);
        });
    });
}

/**
 * Render the tags list in the sidebar.
 */
function renderTagsList() {
    const container = elements.tagsList;
    
    if (AppState.tags.length === 0) {
        container.innerHTML = '<span class="text-muted" style="font-size: 0.8rem;">No tags yet</span>';
        return;
    }
    
    // Add "All" option
    let html = `
        <span class="tag-pill ${!AppState.currentFilter.tag ? 'active' : ''}" data-tag="">
            All
        </span>
    `;
    
    // Add tags
    html += AppState.tags.map(tag => `
        <span class="tag-pill ${AppState.currentFilter.tag === tag.name ? 'active' : ''}" 
              data-tag="${escapeHtml(tag.name)}">
            ${escapeHtml(tag.name)}
        </span>
    `).join('');
    
    container.innerHTML = html;
    
    // Add click handlers
    container.querySelectorAll('.tag-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            const tagName = pill.dataset.tag || null;
            filterByTag(tagName);
        });
    });
}

/**
 * Render the current note's tags.
 */
function renderNoteTags() {
    const container = elements.noteTags;
    const tags = AppState.currentNote ? AppState.currentNote.tags : [];
    
    container.innerHTML = tags.map(tag => `
        <span class="tag-pill" data-tag="${escapeHtml(tag.name)}">
            ${escapeHtml(tag.name)}
            <span class="remove-tag" data-tag="${escapeHtml(tag.name)}">&times;</span>
        </span>
    `).join('');
    
    // Add click handlers for remove buttons
    container.querySelectorAll('.remove-tag').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeTagFromNote(btn.dataset.tag);
        });
    });
}

/**
 * Select a note by ID.
 */
async function selectNote(noteId) {
    // Check for unsaved changes
    if (AppState.hasUnsavedChanges) {
        const confirmed = confirm('You have unsaved changes. Do you want to discard them?');
        if (!confirmed) return;
    }
    
    try {
        const note = await NotesAPI.getById(noteId);
        AppState.currentNote = note;
        AppState.hasUnsavedChanges = false;
        AppState.isPreviewMode = false;
        
        // Update UI
        showNoteEditor();
        elements.noteTitle.value = note.title;
        elements.noteContent.value = note.content;
        elements.noteCreated.textContent = `Created: ${formatDate(note.created_at)}`;
        elements.noteUpdated.textContent = `Updated: ${formatDate(note.updated_at)}`;
        
        renderNoteTags();
        renderNotesList(); // Update active state
        
        // Reset preview mode
        elements.markdownEditor.classList.remove('hidden');
        elements.markdownPreview.classList.add('hidden');
        elements.previewBtn.textContent = 'Preview';
    } catch (error) {
        showToast('Failed to load note', true);
    }
}

/**
 * Create a new note.
 */
function createNewNote() {
    // Check for unsaved changes
    if (AppState.hasUnsavedChanges) {
        const confirmed = confirm('You have unsaved changes. Do you want to discard them?');
        if (!confirmed) return;
    }
    
    AppState.currentNote = {
        id: null,
        title: '',
        content: '',
        tags: [],
    };
    AppState.hasUnsavedChanges = false;
    AppState.isPreviewMode = false;
    
    // Update UI
    showNoteEditor();
    elements.noteTitle.value = '';
    elements.noteContent.value = '';
    elements.noteCreated.textContent = '';
    elements.noteUpdated.textContent = '';
    
    renderNoteTags();
    renderNotesList(); // Clear active state
    
    // Reset preview mode
    elements.markdownEditor.classList.remove('hidden');
    elements.markdownPreview.classList.add('hidden');
    elements.previewBtn.textContent = 'Preview';
    
    // Focus on title
    elements.noteTitle.focus();
}

/**
 * Save the current note.
 */
async function saveCurrentNote() {
    const title = elements.noteTitle.value.trim();
    const content = elements.noteContent.value;
    const tags = AppState.currentNote ? AppState.currentNote.tags.map(t => t.name) : [];
    
    if (!title) {
        showToast('Please enter a title', true);
        elements.noteTitle.focus();
        return;
    }
    
    try {
        const noteData = { title, content, tags };
        let savedNote;
        
        if (AppState.currentNote && AppState.currentNote.id) {
            // Update existing note
            savedNote = await NotesAPI.update(AppState.currentNote.id, noteData);
            showToast('Note saved');
        } else {
            // Create new note
            savedNote = await NotesAPI.create(noteData);
            showToast('Note created');
        }
        
        AppState.currentNote = savedNote;
        AppState.hasUnsavedChanges = false;
        
        // Update metadata
        elements.noteCreated.textContent = `Created: ${formatDate(savedNote.created_at)}`;
        elements.noteUpdated.textContent = `Updated: ${formatDate(savedNote.updated_at)}`;
        
        // Refresh lists
        await Promise.all([loadNotes(), loadTags()]);
        renderNoteTags();
    } catch (error) {
        showToast('Failed to save note', true);
    }
}

/**
 * Delete the current note.
 */
async function deleteCurrentNote() {
    elements.deleteModal.classList.add('hidden');
    
    if (!AppState.currentNote || !AppState.currentNote.id) {
        // Note hasn't been saved yet
        hideNoteEditor();
        AppState.currentNote = null;
        return;
    }
    
    try {
        await NotesAPI.delete(AppState.currentNote.id);
        showToast('Note deleted');
        
        AppState.currentNote = null;
        AppState.hasUnsavedChanges = false;
        
        hideNoteEditor();
        await Promise.all([loadNotes(), loadTags()]);
    } catch (error) {
        showToast('Failed to delete note', true);
    }
}

/**
 * Add a tag to the current note.
 */
function addTagToNote(tagName) {
    tagName = tagName.trim().toLowerCase();
    if (!tagName) return;
    
    if (!AppState.currentNote) {
        AppState.currentNote = { id: null, title: '', content: '', tags: [] };
    }
    
    // Check if tag already exists
    const exists = AppState.currentNote.tags.some(t => t.name === tagName);
    if (exists) {
        showToast('Tag already added', true);
        return;
    }
    
    AppState.currentNote.tags.push({ name: tagName });
    AppState.hasUnsavedChanges = true;
    renderNoteTags();
}

/**
 * Remove a tag from the current note.
 */
function removeTagFromNote(tagName) {
    if (!AppState.currentNote) return;
    
    AppState.currentNote.tags = AppState.currentNote.tags.filter(t => t.name !== tagName);
    AppState.hasUnsavedChanges = true;
    renderNoteTags();
}

/**
 * Filter notes by tag.
 */
function filterByTag(tagName) {
    AppState.currentFilter.tag = tagName;
    loadNotes();
    renderTagsList();
}

/**
 * Toggle between edit and preview mode.
 */
function togglePreview() {
    AppState.isPreviewMode = !AppState.isPreviewMode;
    
    if (AppState.isPreviewMode) {
        elements.markdownEditor.classList.add('hidden');
        elements.markdownPreview.classList.remove('hidden');
        elements.previewBtn.textContent = 'Edit';
        updatePreview();
    } else {
        elements.markdownEditor.classList.remove('hidden');
        elements.markdownPreview.classList.add('hidden');
        elements.previewBtn.textContent = 'Preview';
    }
}

/**
 * Update the markdown preview.
 */
function updatePreview() {
    const content = elements.noteContent.value;
    elements.markdownPreview.innerHTML = renderMarkdown(content);
    
    // Re-apply syntax highlighting
    elements.markdownPreview.querySelectorAll('pre code').forEach((block) => {
        hljs.highlightBlock(block);
    });
}

/**
 * Show the note editor panel.
 */
function showNoteEditor() {
    elements.emptyState.classList.add('hidden');
    elements.noteEditor.classList.remove('hidden');
}

/**
 * Hide the note editor panel.
 */
function hideNoteEditor() {
    elements.noteEditor.classList.add('hidden');
    elements.emptyState.classList.remove('hidden');
}

/**
 * Show a toast notification.
 */
function showToast(message, isError = false) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.remove('hidden', 'error');
    
    if (isError) {
        elements.toast.classList.add('error');
    }
    
    // Hide after 3 seconds
    setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 3000);
}

/**
 * Format a date string for display.
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    // Less than a minute
    if (diff < 60000) {
        return 'Just now';
    }
    
    // Less than an hour
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    }
    
    // Less than a day
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }
    
    // Less than a week
    if (diff < 604800000) {
        const days = Math.floor(diff / 86400000);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    }
    
    // Format as date
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);
