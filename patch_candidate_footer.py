import re
with open('src/pages/Candidates.tsx', 'r') as f:
    code = f.read()

# Remove drawer footer
code = re.sub(r'\{\/\* Drawer Footer \*\/}.*?Interview\s*</button>\s*</div>\s*</div>', '', code, flags=re.DOTALL)

with open('src/pages/Candidates.tsx', 'w') as f:
    f.write(code)
