import os
import re

TARGET_DIRS = ['.', r'C:\Users\tanis\.gemini\antigravity-ide\brain\c07a608e-eb9d-45ad-9ed3-b819894cd8c7']
EXCLUDE_DIRS = {'node_modules', 'venv', '.git', '__pycache__', 'dist', 'coverage'}
EXCLUDE_EXTS = {'.png', '.jpg', '.jpeg', '.gif', '.ico', '.pdf', '.zip', '.tar', '.gz'}

REPLACEMENTS = [
    # Case sensitive precise matches
    (re.compile(r'Secure\+'), 'Polaris'),
    (re.compile(r'SecurePlus'), 'Polaris'),
    (re.compile(r'secure-plus'), 'polaris'),
    (re.compile(r'secureplus'), 'polaris'),
    (re.compile(r'secure_plus'), 'polaris')
]

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        # Might be a binary file or encoding issue, skip
        return False

    new_content = content
    for pattern, replacement in REPLACEMENTS:
        new_content = pattern.sub(replacement, new_content)

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8', newline='') as f:
            f.write(new_content)
        return True
    return False

def main():
    modified_files = []
    for root_dir in TARGET_DIRS:
        for root, dirs, files in os.walk(root_dir):
            # Exclude unwanted directories
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
            
            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in EXCLUDE_EXTS:
                    continue
                
                filepath = os.path.join(root, file)
                # Avoid touching this script itself or package-lock
                if file == 'rename_project.py' or file == 'package-lock.json':
                    continue
                
                if process_file(filepath):
                    modified_files.append(filepath)

    print(f"Modified {len(modified_files)} files:")
    for f in modified_files:
        print(f" - {f}")

if __name__ == '__main__':
    main()
