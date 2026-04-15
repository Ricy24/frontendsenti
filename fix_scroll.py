#!/usr/bin/env python3
import os
import re

# Patrones a reemplazar
replacements = [
    (r'className="min-h-screen', 'className="w-full'),
]

# Directorios a procesar
dirs_to_process = ['src/pages', 'src/components']

for directory in dirs_to_process:
    if not os.path.exists(directory):
        print(f'Directory not found: {directory}')
        continue
        
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith('.tsx') or file.endswith('.jsx'):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    original_content = content
                    for pattern, replacement in replacements:
                        content = re.sub(pattern, replacement, content)
                    
                    if content != original_content:
                        with open(filepath, 'w', encoding='utf-8') as f:
                            f.write(content)
                        print(f'Updated: {filepath}')
                except Exception as e:
                    print(f'Error processing {filepath}: {e}')

print('Done!')
