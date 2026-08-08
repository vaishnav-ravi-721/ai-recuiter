import sys

with open('src/hooks/useWebRTC.ts', 'r') as f:
    lines = f.readlines()

new_lines = []
in_catch = False
transcription_code = []

i = 0
while i < len(lines):
    line = lines[i]
    if "      } catch (err) {" in line:
        new_lines.append(line)
        new_lines.append("        console.error('Error accessing media devices.', err);\n")
        new_lines.append("      }\n\n")
        
        i += 1
        # Now collect all lines inside catch until we see `    };` on line 161
        while i < len(lines):
            if lines[i].strip() == "console.error('Error accessing media devices.', err);":
                i += 1
                continue
            if lines[i] == "      }\n" and lines[i+1] == "    };\n":
                break
            transcription_code.append(lines[i])
            i += 1
        
        new_lines.extend(transcription_code)
        # Skip the original `      }`
        i += 1
        continue
    
    new_lines.append(line)
    i += 1

with open('src/hooks/useWebRTC.ts', 'w') as f:
    f.writelines(new_lines)
