# AI Code Fix Platform

An intelligent web-based platform for analyzing and fixing coding issues using AI-powered suggestions.

## Features

- **Code Editor**: Full-featured code editor with syntax highlighting and line numbers
- **Multi-Language Support**: Supports Python, JavaScript, Java, C++, and C#
- **AI Analysis**: Intelligent code analysis that detects:
  - Syntax errors
  - Performance issues
  - Best practice violations
  - Security vulnerabilities
  - Code smells
- **Smart Suggestions**: AI-powered fix suggestions with:
  - Preview before applying
  - One-click fix application
  - Detailed explanations
- **Code Metrics**: Real-time metrics including:
  - Lines of code
  - Cyclomatic complexity
  - Quality score (0-100)
- **Modern UI**: Beautiful dark theme with responsive design
- **Keyboard Shortcuts**: Efficient workflow with keyboard shortcuts

## How to Use

### Getting Started

1. Open `index.html` in your web browser
2. The platform will load with sample Python code

### Analyzing Code

1. **Select Language**: Choose your programming language from the dropdown
2. **Enter Code**: Paste or type your code in the editor
3. **Analyze**: Click the "Analyze Code" button (or press `Ctrl+Enter`)
4. **Review Results**: Check the detected issues and AI suggestions

### Applying Fixes

1. **Preview Fix**: Click "Preview Fix" on any suggestion to see before/after comparison
2. **Apply Fix**: Click "Apply Now" to directly apply the fix to your code
3. **Review Changes**: Check the updated code in the editor

### Keyboard Shortcuts

- `Ctrl+Enter` (or `Cmd+Enter` on Mac): Analyze code
- `Esc`: Close modal dialogs

## Features Breakdown

### Code Editor Panel

- **Line Numbers**: Synchronized line numbers for easy reference
- **Auto-scrolling**: Line numbers scroll with code
- **Language Selection**: Support for multiple programming languages
- **Clear Button**: Quick clear all code

### Analysis Panel

#### Detected Issues
- **Severity Levels**:
  - 🔴 **Error**: Critical issues that must be fixed
  - 🟡 **Warning**: Important issues that should be addressed
  - 🔵 **Info**: Suggestions for improvement
- **Location Information**: Line numbers for each issue
- **Detailed Descriptions**: Clear explanations of what's wrong

#### AI Suggestions
- **Smart Fixes**: Context-aware code improvements
- **Preview Mode**: See changes before applying
- **One-Click Apply**: Instant fix application
- **Best Practices**: Follows language-specific conventions

#### Code Metrics
- **Lines of Code**: Total non-empty lines
- **Complexity**: Cyclomatic complexity score
- **Quality Score**: Overall code quality rating (0-100)

## Technology Stack

- **HTML5**: Modern semantic markup
- **CSS3**: Advanced styling with CSS Grid and Flexbox
- **Vanilla JavaScript**: No dependencies, pure JavaScript
- **SVG Icons**: Scalable vector graphics for crisp icons

## Mock AI Analysis

The platform includes intelligent mock analysis that:
- Detects common patterns and anti-patterns
- Suggests language-specific improvements
- Provides realistic fix suggestions
- Calculates code complexity metrics

### Python Analysis
- Detects inefficient loops (manual accumulation vs built-in functions)
- Identifies missing error handling
- Suggests type hints
- Recommends logging over print statements

### JavaScript Analysis
- Detects use of `var` keyword
- Identifies loose equality operators
- Suggests modern ES6+ syntax
- Recommends arrow functions

## Design Features

- **Dark Theme**: Easy on the eyes for long coding sessions
- **Gradient Accents**: Modern visual appeal
- **Smooth Animations**: Polished user experience
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Hover Effects**: Interactive feedback on all elements

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Opera (latest)

## Future Enhancements

- Real AI integration (OpenAI, Claude, etc.)
- More programming languages
- Code formatting
- Syntax highlighting
- File upload/download
- Code snippets library
- Dark/light theme toggle
- User authentication
- Save analysis history
- Export reports

## Development

This is a standalone mockup requiring no build tools or dependencies. Simply open the HTML file in a browser to run.

### File Structure

```
ai-code-fix-platform/
├── index.html      # Main HTML structure
├── styles.css      # All styling and animations
├── script.js       # JavaScript functionality
└── README.md       # This file
```

## License

This is a demonstration project created for educational purposes.

## Credits

Created as a mockup for an AI-powered code analysis platform.
