// AI Code Fix Platform - Main Script

// DOM Elements
const codeEditor = document.getElementById('codeEditor');
const lineNumbers = document.getElementById('lineNumbers');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('clearBtn');
const languageSelect = document.getElementById('language');
const statusText = document.getElementById('statusText');
const issuesList = document.getElementById('issuesList');
const suggestionsList = document.getElementById('suggestionsList');
const loadingOverlay = document.getElementById('loadingOverlay');
const fixModal = document.getElementById('fixModal');
const modalClose = document.getElementById('modalClose');
const applyFixBtn = document.getElementById('applyFixBtn');
const cancelFixBtn = document.getElementById('cancelFixBtn');
const diffBefore = document.getElementById('diffBefore');
const diffAfter = document.getElementById('diffAfter');

// Metrics elements
const metricLines = document.getElementById('metricLines');
const metricComplexity = document.getElementById('metricComplexity');
const metricQuality = document.getElementById('metricQuality');

// State
let currentFix = null;
let analysisData = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateLineNumbers();
    updateMetrics();
});

// Update line numbers
codeEditor.addEventListener('input', () => {
    updateLineNumbers();
    updateMetrics();
});

codeEditor.addEventListener('scroll', () => {
    lineNumbers.scrollTop = codeEditor.scrollTop;
});

function updateLineNumbers() {
    const lines = codeEditor.value.split('\n');
    const lineNumberText = lines.map((_, i) => i + 1).join('\n');
    lineNumbers.textContent = lineNumberText;
}

// Update code metrics
function updateMetrics() {
    const code = codeEditor.value;
    const lines = code.split('\n').filter(line => line.trim() !== '');
    metricLines.textContent = lines.length;
}

// Clear editor
clearBtn.addEventListener('click', () => {
    codeEditor.value = '';
    updateLineNumbers();
    updateMetrics();
    clearAnalysis();
});

// Clear analysis results
function clearAnalysis() {
    issuesList.innerHTML = `
        <div class="empty-state">
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                <circle cx="30" cy="30" r="25" stroke="#e5e7eb" stroke-width="2"/>
                <path d="M30 20V32M30 38V40" stroke="#9ca3af" stroke-width="3" stroke-linecap="round"/>
            </svg>
            <p>No issues detected yet</p>
            <p class="subtitle">Click "Analyze Code" to start</p>
        </div>
    `;
    
    suggestionsList.innerHTML = `
        <div class="empty-state">
            <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                <rect x="15" y="20" width="30" height="25" rx="2" stroke="#e5e7eb" stroke-width="2"/>
                <path d="M22 28H38M22 34H32" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <p>No suggestions available</p>
        </div>
    `;
    
    metricComplexity.textContent = '-';
    metricQuality.textContent = '-';
    statusText.textContent = 'Ready';
}

// Analyze code
analyzeBtn.addEventListener('click', async () => {
    const code = codeEditor.value.trim();
    
    if (!code) {
        alert('Please enter some code to analyze.');
        return;
    }
    
    // Show loading
    loadingOverlay.style.display = 'flex';
    statusText.textContent = 'Analyzing...';
    
    // Simulate AI analysis with delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate mock analysis
    analysisData = generateMockAnalysis(code, languageSelect.value);
    
    // Hide loading
    loadingOverlay.style.display = 'none';
    statusText.textContent = 'Analysis Complete';
    
    // Display results
    displayIssues(analysisData.issues);
    displaySuggestions(analysisData.suggestions);
    displayMetrics(analysisData.metrics);
});

// Generate mock analysis data
function generateMockAnalysis(code, language) {
    const lines = code.split('\n');
    const issues = [];
    const suggestions = [];
    
    // Mock issue detection based on language
    if (language === 'python') {
        // Check for common Python issues
        lines.forEach((line, index) => {
            if (line.includes('total = 0') && code.includes('for num in')) {
                issues.push({
                    severity: 'warning',
                    title: 'Inefficient Loop Pattern',
                    description: 'Using manual accumulation instead of built-in functions.',
                    location: `Line ${index + 1}`,
                    line: index
                });
            }
            if (line.includes('print(') && !line.trim().startsWith('#')) {
                issues.push({
                    severity: 'info',
                    title: 'Debug Statement',
                    description: 'Consider using logging instead of print statements.',
                    location: `Line ${index + 1}`,
                    line: index
                });
            }
        });
        
        // Check for missing error handling
        if (!code.includes('try') && code.includes('len(')) {
            issues.push({
                severity: 'error',
                title: 'Missing Error Handling',
                description: 'Division by zero may occur if the list is empty.',
                location: 'Line 5',
                line: 4
            });
        }
        
        // Suggestions
        suggestions.push({
            title: 'Use Built-in Function',
            description: 'Replace manual loop with Python\'s built-in sum() function for better performance and readability.',
            fix: 'sum-function',
            before: 'total = 0\nfor num in numbers:\n    total += num',
            after: 'total = sum(numbers)'
        });
        
        suggestions.push({
            title: 'Add Error Handling',
            description: 'Add try-except block to handle edge cases like empty lists.',
            fix: 'error-handling',
            before: 'return total / len(numbers)',
            after: 'if not numbers:\n    return 0\nreturn total / len(numbers)'
        });
        
        suggestions.push({
            title: 'Add Type Hints',
            description: 'Add type hints to improve code documentation and catch type errors.',
            fix: 'type-hints',
            before: 'def calculate_average(numbers):',
            after: 'def calculate_average(numbers: list[float]) -> float:'
        });
    } else if (language === 'javascript') {
        // JavaScript specific checks
        lines.forEach((line, index) => {
            if (line.includes('var ')) {
                issues.push({
                    severity: 'warning',
                    title: 'Use of var keyword',
                    description: 'Consider using const or let instead of var.',
                    location: `Line ${index + 1}`,
                    line: index
                });
            }
            if (line.includes('==') && !line.includes('===')) {
                issues.push({
                    severity: 'warning',
                    title: 'Loose Equality',
                    description: 'Use strict equality (===) instead of loose equality (==).',
                    location: `Line ${index + 1}`,
                    line: index
                });
            }
        });
        
        suggestions.push({
            title: 'Use Arrow Functions',
            description: 'Modern ES6 arrow functions provide cleaner syntax.',
            fix: 'arrow-function',
            before: 'function calculate(x) {\n  return x * 2;\n}',
            after: 'const calculate = (x) => x * 2;'
        });
    }
    
    // If no issues found, add a success message
    if (issues.length === 0) {
        issues.push({
            severity: 'info',
            title: 'Code Looks Good',
            description: 'No major issues detected in your code.',
            location: 'Overall',
            line: -1
        });
    }
    
    // Calculate metrics
    const complexity = calculateComplexity(code);
    const quality = calculateQuality(issues);
    
    return {
        issues,
        suggestions,
        metrics: {
            complexity,
            quality
        }
    };
}

// Calculate code complexity
function calculateComplexity(code) {
    const keywords = ['if', 'else', 'for', 'while', 'switch', 'case', 'try', 'catch'];
    let complexity = 1;
    
    keywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'g');
        const matches = code.match(regex);
        if (matches) {
            complexity += matches.length;
        }
    });
    
    return complexity;
}

// Calculate quality score
function calculateQuality(issues) {
    let score = 100;
    
    issues.forEach(issue => {
        if (issue.severity === 'error') score -= 15;
        else if (issue.severity === 'warning') score -= 8;
        else if (issue.severity === 'info') score -= 3;
    });
    
    return Math.max(0, score);
}

// Display issues
function displayIssues(issues) {
    if (issues.length === 0) {
        issuesList.innerHTML = `
            <div class="empty-state">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                    <circle cx="30" cy="30" r="25" stroke="#10b981" stroke-width="2"/>
                    <path d="M20 30L27 37L40 23" stroke="#10b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <p>No issues found!</p>
                <p class="subtitle">Your code looks great</p>
            </div>
        `;
        return;
    }
    
    issuesList.innerHTML = issues.map(issue => `
        <div class="issue-card ${issue.severity}">
            <div class="issue-header">
                <span class="issue-title">${issue.title}</span>
                <span class="issue-severity severity-${issue.severity}">${issue.severity.toUpperCase()}</span>
            </div>
            <p class="issue-description">${issue.description}</p>
            <span class="issue-location">${issue.location}</span>
        </div>
    `).join('');
}

// Display suggestions
function displaySuggestions(suggestions) {
    if (suggestions.length === 0) {
        suggestionsList.innerHTML = `
            <div class="empty-state">
                <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
                    <rect x="15" y="20" width="30" height="25" rx="2" stroke="#e5e7eb" stroke-width="2"/>
                    <path d="M22 28H38M22 34H32" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <p>No suggestions available</p>
            </div>
        `;
        return;
    }
    
    suggestionsList.innerHTML = suggestions.map((suggestion, index) => `
        <div class="suggestion-card">
            <div class="suggestion-title">${suggestion.title}</div>
            <p class="suggestion-description">${suggestion.description}</p>
            <div class="suggestion-actions">
                <button class="btn btn-primary btn-small" onclick="previewFix(${index})">
                    Preview Fix
                </button>
                <button class="btn btn-secondary btn-small" onclick="applyFixDirectly(${index})">
                    Apply Now
                </button>
            </div>
        </div>
    `).join('');
}

// Display metrics
function displayMetrics(metrics) {
    metricComplexity.textContent = metrics.complexity;
    metricQuality.textContent = `${metrics.quality}/100`;
    
    // Color code quality
    if (metrics.quality >= 80) {
        metricQuality.style.color = '#10b981';
    } else if (metrics.quality >= 60) {
        metricQuality.style.color = '#f59e0b';
    } else {
        metricQuality.style.color = '#ef4444';
    }
}

// Preview fix in modal
function previewFix(index) {
    if (!analysisData || !analysisData.suggestions[index]) return;
    
    const suggestion = analysisData.suggestions[index];
    currentFix = suggestion;
    
    diffBefore.textContent = suggestion.before;
    diffAfter.textContent = suggestion.after;
    
    fixModal.style.display = 'block';
}

// Apply fix directly
function applyFixDirectly(index) {
    if (!analysisData || !analysisData.suggestions[index]) return;
    
    const suggestion = analysisData.suggestions[index];
    applyCodeFix(suggestion);
}

// Apply code fix
function applyCodeFix(fix) {
    const currentCode = codeEditor.value;
    const updatedCode = currentCode.replace(fix.before, fix.after);
    
    codeEditor.value = updatedCode;
    updateLineNumbers();
    updateMetrics();
    
    // Show success notification
    showNotification('Fix applied successfully!', 'success');
    
    // Close modal if open
    fixModal.style.display = 'none';
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Modal controls
applyFixBtn.addEventListener('click', () => {
    if (currentFix) {
        applyCodeFix(currentFix);
    }
});

cancelFixBtn.addEventListener('click', () => {
    fixModal.style.display = 'none';
    currentFix = null;
});

modalClose.addEventListener('click', () => {
    fixModal.style.display = 'none';
    currentFix = null;
});

// Close modal on outside click
window.addEventListener('click', (event) => {
    if (event.target === fixModal) {
        fixModal.style.display = 'none';
        currentFix = null;
    }
});

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Language change handler
languageSelect.addEventListener('change', () => {
    clearAnalysis();
    showNotification(`Language changed to ${languageSelect.options[languageSelect.selectedIndex].text}`, 'success');
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to analyze
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        analyzeBtn.click();
    }
    
    // Esc to close modal
    if (e.key === 'Escape' && fixModal.style.display === 'block') {
        fixModal.style.display = 'none';
        currentFix = null;
    }
});

console.log('AI Code Fix Platform initialized successfully!');
