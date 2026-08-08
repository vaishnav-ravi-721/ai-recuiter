import re

with open('src/context/AlertContext.tsx', 'r') as f:
    code = f.read()

code = code.replace(
    "interface AlertOptions {\n  title: string;\n  message: string;\n  type?: AlertType;",
    "interface AlertOptions {\n  title: string;\n  message: string;\n  type?: AlertType;\n  onClose?: () => void;"
)

code = code.replace(
    "onClick={() => setAlert(null)}",
    "onClick={() => { if (alert.onClose) alert.onClose(); setAlert(null); }}"
)

with open('src/context/AlertContext.tsx', 'w') as f:
    f.write(code)
