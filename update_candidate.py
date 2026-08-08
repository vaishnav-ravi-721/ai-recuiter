import re
with open('server/models/Candidate.ts', 'r') as f:
    code = f.read()

code = code.replace("role: string;", "role: string;\n  matchesJD?: boolean;")
code = code.replace("role: { type: String, required: true },", "role: { type: String, required: true },\n    matchesJD: { type: Boolean, default: false },")

with open('server/models/Candidate.ts', 'w') as f:
    f.write(code)

