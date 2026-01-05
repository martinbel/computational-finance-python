/**
 * API client for the note-taking app.
 * Handles all communication with the FastAPI backend.
 */

const API_BASE = '/api';

/**
 * Generic fetch wrapper with error handling.
 */
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    const mergedOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers,
        },
    };
    
    try {
        const response = await fetch(url, mergedOptions);
        
        // Handle no content response (204)
        if (response.status === 204) {
            return null;
        }
        
        // Parse JSON response
        const data = await response.json();
        
        // Handle error responses
        if (!response.ok) {
            throw new Error(data.detail || `HTTP error ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error(`API request failed: ${endpoint}`, error);
        throw error;
    }
}

/**
 * Notes API
 */
const NotesAPI = {
    /**
     * Get all notes with optional filtering.
     * @param {Object} params - Query parameters
     * @param {string} params.search - Search term
     * @param {string} params.tag - Filter by tag name
     * @param {string} params.sort - Sort field (created_at or updated_at)
     * @param {string} params.order - Sort order (asc or desc)
     */
    async getAll(params = {}) {
        const queryParams = new URLSearchParams();
        
        if (params.search) queryParams.set('search', params.search);
        if (params.tag) queryParams.set('tag', params.tag);
        if (params.sort) queryParams.set('sort', params.sort);
        if (params.order) queryParams.set('order', params.order);
        
        const query = queryParams.toString();
        const endpoint = `/notes${query ? '?' + query : ''}`;
        
        return apiRequest(endpoint);
    },
    
    /**
     * Get a single note by ID.
     * @param {number} id - Note ID
     */
    async getById(id) {
        return apiRequest(`/notes/${id}`);
    },
    
    /**
     * Create a new note.
     * @param {Object} noteData - Note data
     * @param {string} noteData.title - Note title
     * @param {string} noteData.content - Note content
     * @param {string[]} noteData.tags - Tag names
     */
    async create(noteData) {
        return apiRequest('/notes', {
            method: 'POST',
            body: JSON.stringify(noteData),
        });
    },
    
    /**
     * Update an existing note.
     * @param {number} id - Note ID
     * @param {Object} noteData - Note data to update
     */
    async update(id, noteData) {
        return apiRequest(`/notes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(noteData),
        });
    },
    
    /**
     * Delete a note.
     * @param {number} id - Note ID
     */
    async delete(id) {
        return apiRequest(`/notes/${id}`, {
            method: 'DELETE',
        });
    },
};

/**
 * Tags API
 */
const TagsAPI = {
    /**
     * Get all tags.
     */
    async getAll() {
        return apiRequest('/tags');
    },
    
    /**
     * Get all notes with a specific tag.
     * @param {number} tagId - Tag ID
     */
    async getNotes(tagId) {
        return apiRequest(`/tags/${tagId}/notes`);
    },
};

// Export for use in other modules
window.NotesAPI = NotesAPI;
window.TagsAPI = TagsAPI;
