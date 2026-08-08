with open('src/components/DeviceSelector.tsx', 'r') as f:
    code = f.read()

code = code.replace(
    "interface DeviceSelectorProps {",
    "interface DeviceSelectorProps {\n  saveMode?: boolean;"
)

code = code.replace(
    "export const DeviceSelector: React.FC<DeviceSelectorProps> = ({ onDevicesSelected, onCancel }) => {",
    "export const DeviceSelector: React.FC<DeviceSelectorProps> = ({ onDevicesSelected, onCancel, saveMode = false }) => {"
)

code = code.replace(
    '<h2 className="text-xl font-bold">Select Recording Devices</h2>',
    '<h2 className="text-xl font-bold">{saveMode ? "Audio & Video Settings" : "Select Recording Devices"}</h2>'
)

code = code.replace(
    "Join Interview",
    "{saveMode ? 'Save' : 'Join Interview'}"
)

with open('src/components/DeviceSelector.tsx', 'w') as f:
    f.write(code)
