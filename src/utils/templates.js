// Default file templates with helpful comments

export const templates = {
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Page</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h1>Hello, World!</h1>
    <p>Welcome to my web page.</p>
    
    <script src="script.js"></script>
</body>
</html>`,

    css: `/* Styles for your web page */
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    max-width: 800px;
    margin: 0 auto;
    padding: 20px;
    background-color: #f5f5f5;
    color: #333;
}

h1 {
    color: #2c3e50;
    border-bottom: 2px solid #3498db;
    padding-bottom: 10px;
}

p {
    line-height: 1.6;
}`,

    js: `// JavaScript for your web page
console.log('Hello from JavaScript!');

// Example: DOM manipulation
document.addEventListener('DOMContentLoaded', () => {
    const heading = document.querySelector('h1');
    if (heading) {
        heading.addEventListener('click', () => {
            alert('You clicked the heading!');
        });
    }
});`,

    'js-node': `// Node.js Script
// This will run in the native terminal environment

console.log('Hello from Node.js!');

// Example: Simple algorithm
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log('Fibonacci sequence (first 10):');
for (let i = 0; i < 10; i++) {
    console.log(\`F(\${i}) = \${fibonacci(i)}\`);
}`,

    php: `<?php
/**
 * PHP Web Script
 * 
 * Note: This code runs on the server via Piston API.
 * The output (stdout) will be rendered as HTML in the Web Preview.
 * Any errors (stderr) will appear in the Dev Console.
 */

// Set content type
header('Content-Type: text/html');

// Generate dynamic HTML
$title = "PHP Generated Page";
$timestamp = date('Y-m-d H:i:s');
$items = ['Apple', 'Banana', 'Cherry', 'Date'];

echo "<!DOCTYPE html>
<html>
<head>
    <title>$title</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { color: #8b5cf6; }
        .timestamp { color: #666; font-style: italic; }
        ul { background: #f0f0f0; padding: 20px; border-radius: 8px; }
    </style>
</head>
<body>
    <h1>$title</h1>
    <p class='timestamp'>Generated at: $timestamp</p>
    <ul>";

foreach ($items as $index => $item) {
    $num = $index + 1;
    echo "<li>$num. $item</li>";
}

echo "</ul>
</body>
</html>";
?>`,

    'py-web': `"""
Python Web Script (CGI Style)

IMPORTANT: For Web Mode in this exam platform, you must print() 
the HTML content directly (CGI style). A persistent Flask server 
is not possible in this stateless prototype environment.

The output (stdout) will be rendered as HTML in the Web Preview.
Errors (stderr) will appear in the Dev Console below.
"""

import datetime

# Generate dynamic HTML content
title = "Python Generated Page"
timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
items = ["Python", "Flask", "Django", "FastAPI"]

print(f"""<!DOCTYPE html>
<html>
<head>
    <title>{title}</title>
    <style>
        body {{ font-family: Arial, sans-serif; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; color: white; }}
        h1 {{ text-shadow: 2px 2px 4px rgba(0,0,0,0.3); }}
        .container {{ background: rgba(255,255,255,0.1); padding: 20px; border-radius: 12px; backdrop-filter: blur(10px); }}
        ul {{ list-style: none; padding: 0; }}
        li {{ padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.2); }}
    </style>
</head>
<body>
    <div class="container">
        <h1>🐍 {title}</h1>
        <p>Generated at: {timestamp}</p>
        <h3>Popular Python Web Frameworks:</h3>
        <ul>
""")

for i, item in enumerate(items, 1):
    print(f"            <li>{i}. {item}</li>")

print("""        </ul>
    </div>
</body>
</html>""")`,

    'py-native': `"""
Python Native Script

This script runs in the Native Terminal environment.
All output (print statements) will appear in the Xterm.js terminal.
"""

print("=" * 50)
print("Python Native Script")
print("=" * 50)

# Example: Simple algorithm
def factorial(n):
    """Calculate factorial of n"""
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print("\\nFactorial calculations:")
for i in range(1, 11):
    print(f"  {i}! = {factorial(i)}")

# Example: List comprehension
print("\\nSquares of numbers 1-10:")
squares = [x**2 for x in range(1, 11)]
print(f"  {squares}")

# Example: Dictionary
print("\\nStudent grades:")
students = {
    "Alice": 95,
    "Bob": 87,
    "Charlie": 92,
    "Diana": 88
}
for name, grade in students.items():
    status = "Pass ✓" if grade >= 60 else "Fail ✗"
    print(f"  {name}: {grade} - {status}")

print("\\n" + "=" * 50)
print("Script completed successfully!")
print("=" * 50)`,

    json: `{
  "name": "My Project",
  "version": "1.0.0",
  "description": "A sample JSON file"
}`,

    txt: `Welcome to the Exam Coding Platform!

This is a plain text file. You can use it for notes or documentation.
`,
};

// Get template content based on filename and mode
export const getTemplateContent = (filename, mode = 'default') => {
    if (!filename) return '';

    const ext = filename.split('.').pop()?.toLowerCase();

    // Special handling for Python and JS based on mode
    if (ext === 'py' && mode === 'web') {
        return templates['py-web'];
    }
    if (ext === 'py') {
        return templates['py-native'];
    }
    if (ext === 'js' && mode === 'node') {
        return templates['js-node'];
    }

    return templates[ext] || '';
};
