/**
 * Markdown rendering utilities using marked.js.
 */

// Configure marked.js
document.addEventListener('DOMContentLoaded', () => {
    // Configure marked options
    marked.setOptions({
        // Enable GitHub Flavored Markdown
        gfm: true,
        // Enable line breaks
        breaks: true,
        // Highlight code blocks
        highlight: function(code, lang) {
            if (lang && hljs.getLanguage(lang)) {
                try {
                    return hljs.highlight(code, { language: lang }).value;
                } catch (err) {
                    console.error('Highlight error:', err);
                }
            }
            // Use auto-detection if language is not specified
            try {
                return hljs.highlightAuto(code).value;
            } catch (err) {
                console.error('Highlight auto error:', err);
            }
            return code;
        },
    });
});

/**
 * Render markdown to HTML.
 * @param {string} markdown - The markdown text to render
 * @returns {string} The rendered HTML
 */
function renderMarkdown(markdown) {
    if (!markdown) {
        return '';
    }
    
    try {
        return marked.parse(markdown);
    } catch (error) {
        console.error('Markdown parsing error:', error);
        return `<p>${escapeHtml(markdown)}</p>`;
    }
}

/**
 * Escape HTML special characters.
 * @param {string} text - The text to escape
 * @returns {string} The escaped text
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Get a plain text preview from markdown content.
 * @param {string} markdown - The markdown text
 * @param {number} maxLength - Maximum length of the preview
 * @returns {string} Plain text preview
 */
function getMarkdownPreview(markdown, maxLength = 100) {
    if (!markdown) {
        return '';
    }
    
    // Remove markdown syntax for preview
    let preview = markdown
        // Remove code blocks
        .replace(/```[\s\S]*?```/g, ' ')
        // Remove inline code
        .replace(/`[^`]+`/g, ' ')
        // Remove headers
        .replace(/^#{1,6}\s+/gm, '')
        // Remove bold/italic
        .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
        // Remove links
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        // Remove images
        .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
        // Remove blockquotes
        .replace(/^>\s+/gm, '')
        // Remove horizontal rules
        .replace(/^[-*_]{3,}$/gm, '')
        // Remove list markers
        .replace(/^[\s]*[-*+]\s+/gm, '')
        .replace(/^[\s]*\d+\.\s+/gm, '')
        // Collapse whitespace
        .replace(/\s+/g, ' ')
        .trim();
    
    // Truncate if needed
    if (preview.length > maxLength) {
        preview = preview.substring(0, maxLength).trim() + '...';
    }
    
    return preview;
}

// Export for use in other modules
window.renderMarkdown = renderMarkdown;
window.getMarkdownPreview = getMarkdownPreview;
window.escapeHtml = escapeHtml;
