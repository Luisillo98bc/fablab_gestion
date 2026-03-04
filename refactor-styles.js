const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ?
            walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

function processFile(filePath) {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
    let content = fs.readFileSync(filePath, 'utf-8');
    let original = content;

    // Backgrounds replacing specific dark classes first
    content = content.replace(/bg-white\s+dark:bg-zinc-\d+/g, 'bg-card');
    content = content.replace(/bg-white\s+dark:bg-gray-\d+/g, 'bg-card');
    content = content.replace(/bg-white\s+dark:bg-\[\#1f1f1f\]/g, 'bg-card');
    content = content.replace(/bg-gray-50\s+dark:bg-zinc-\d+\/\d+/g, 'bg-muted');
    content = content.replace(/bg-gray-50\s+dark:bg-gray-\d+/g, 'bg-muted');
    content = content.replace(/bg-gray-100\s+dark:bg-gray-\d+/g, 'bg-muted');

    // Text replacement for explicit dark
    content = content.replace(/text-gray-900\s+dark:text-white/g, 'text-foreground');
    content = content.replace(/text-gray-900\s+dark:text-gray-\d+/g, 'text-foreground');
    content = content.replace(/text-gray-800\s+dark:text-gray-\d+/g, 'text-foreground');
    content = content.replace(/text-gray-700\s+dark:text-gray-\d+/g, 'text-foreground');
    content = content.replace(/text-gray-[56]00\s+dark:text-gray-\d+/g, 'text-muted-foreground');

    // Borders
    content = content.replace(/border-gray-200\s+dark:border-zinc-\d+/g, 'border-border');
    content = content.replace(/border-gray-200\s+dark:border-gray-\d+/g, 'border-border');
    content = content.replace(/border-gray-[1-3]00\s+dark:border-gray-\d+/g, 'border-border');
    content = content.replace(/dark:border-\[var\(--(?:input|card)-border\)\]/g, 'dark:border-border');
    content = content.replace(/dark:bg-\[var\(--(?:input|card)-bg\)\]/g, 'dark:bg-background');

    // Catch-all fallbacks for remaining hardcoded (dangerous but usually correct in this app's context)
    // Only replacing when it's part of a className string to avoid random replacements
    content = content.replace(/className="([^"]*?)\bbg-white\b([^"]*?)"/g, 'className="$1bg-card$2"');
    content = content.replace(/className="([^"]*?)\btext-gray-900\b([^"]*?)"/g, 'className="$1text-foreground$2"');
    content = content.replace(/className="([^"]*?)\btext-gray-500\b([^"]*?)"/g, 'className="$1text-muted-foreground$2"');
    content = content.replace(/className="([^"]*?)\bborder-gray-200\b([^"]*?)"/g, 'className="$1border-border$2"');
    content = content.replace(/className="([^"]*?)\bborder-gray-300\b([^"]*?)"/g, 'className="$1border-input$2"');

    // Clean up multiple spaces that might result from removals
    content = content.replace(/className="([^"]+)"/g, (match, p1) => `className="${p1.replace(/\s+/g, ' ').trim()}"`);

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf-8');
        console.log(`Updated ${filePath}`);
    }
}

console.log("Starting refactor...");
walkDir('client/app', processFile);
console.log("Done.");
