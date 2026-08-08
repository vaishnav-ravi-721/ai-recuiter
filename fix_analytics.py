with open('src/pages/Interview.tsx', 'r') as f:
    lines = f.readlines()

new_lines = []
skip = False
for line in lines:
    if "activeTab === 'analytics'" in line:
        skip = True
    if skip and line.strip() == ")}":
        skip = False
        continue
    if not skip:
        new_lines.append(line)

with open('src/pages/Interview.tsx', 'w') as f:
    f.writelines(new_lines)
