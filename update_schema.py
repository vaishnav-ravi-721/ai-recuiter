import re
with open('server/routes/candidateRoutes.ts', 'r') as f:
    code = f.read()

code = code.replace('weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }', 'weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },\n            matchesJD: { type: Type.BOOLEAN, description: "Whether the candidate matches an active job" }')
code = code.replace('required: ["name", "email", "role", "score", "status", "strengths", "weaknesses"]', 'required: ["name", "email", "role", "score", "status", "strengths", "weaknesses", "matchesJD"]')

code = code.replace("role: candidateData.role || 'General Applicant',", "role: candidateData.role || 'Not Selected',\n      matchesJD: candidateData.matchesJD || false,")

with open('server/routes/candidateRoutes.ts', 'w') as f:
    f.write(code)

