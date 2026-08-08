with open('src/pages/Candidates.tsx', 'r') as f:
    code = f.read()

code = code.replace(
    "showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${candidate.email}`, type: 'success' });",
    """showAlert({ 
        title: 'Interview Link Sent', 
        message: `An email has been sent to ${candidate.email}`, 
        type: 'success',
        onClose: () => {
          window.location.href = `/interview/${candidate._id}`;
        }
    });"""
)

with open('src/pages/Candidates.tsx', 'w') as f:
    f.write(code)
