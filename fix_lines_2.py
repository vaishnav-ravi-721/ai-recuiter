with open('src/hooks/useWebRTC.ts', 'r') as f:
    lines = f.readlines()

# find line 232 and delete up to 316
del lines[231:317]

with open('src/hooks/useWebRTC.ts', 'w') as f:
    f.writelines(lines)
