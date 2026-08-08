with open('src/pages/Interview.tsx', 'r') as f:
    code = f.read()

code = code.replace("const [devicesSelected, setDevicesSelected] = useState(false);", "const [devicesSelected, setDevicesSelected] = useState(true);")
code = code.replace("const [videoDeviceId, setVideoDeviceId] = useState('');", "const [videoDeviceId, setVideoDeviceId] = useState(localStorage.getItem('videoDeviceId') || '');")
code = code.replace("const [audioDeviceId, setAudioDeviceId] = useState('');", "const [audioDeviceId, setAudioDeviceId] = useState(localStorage.getItem('audioDeviceId') || '');")

code = code.replace("setDevicesSelected(false);", "window.location.href = '/';")

with open('src/pages/Interview.tsx', 'w') as f:
    f.write(code)
