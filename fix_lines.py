with open('src/hooks/useWebRTC.ts', 'r') as f:
    lines = f.readlines()

# delete lines 419-506 (0-indexed 418 to 505)
del lines[418:506]

# insert the original catch body for endCall
lines.insert(418, "          console.error('Error uploading recording:', err);\n")

with open('src/hooks/useWebRTC.ts', 'w') as f:
    f.writelines(lines)
