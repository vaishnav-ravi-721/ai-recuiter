with open('src/hooks/useWebRTC.ts', 'r') as f:
    lines = f.readlines()

lines.insert(231, "    };\n")

with open('src/hooks/useWebRTC.ts', 'w') as f:
    f.writelines(lines)
