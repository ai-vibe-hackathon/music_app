#!/bin/bash

# Script to update all SCSS @import to @use statements

echo "Updating SCSS files from @import to @use..."

# Find all .scss files and update them
find /Users/leonwan/Downloads/opheleon/src -name "*.scss" -type f | while read file; do
    if grep -q "@import './styles/theme'" "$file" 2>/dev/null; then
        echo "Updating: $file"
        sed -i.bak "s/@import '.\/styles\/theme';/@use '.\/styles\/theme' as *;/g" "$file"
        rm "${file}.bak" 2>/dev/null || true
    fi
done

echo "✅ Done! All SCSS files updated to use @use"
