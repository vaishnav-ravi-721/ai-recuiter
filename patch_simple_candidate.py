import re
with open('server/routes/candidateRoutes.ts', 'r') as f:
    code = f.read()

code = code.replace("role: data.role || 'General Applicant',", "role: data.role || 'Not Selected',\n      matchesJD: data.matchesJD || false,")

with open('server/routes/candidateRoutes.ts', 'w') as f:
    f.write(code)

