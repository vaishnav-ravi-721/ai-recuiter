import re

with open('src/pages/Settings.tsx', 'r') as f:
    code = f.read()

# Add DeviceSelector import if missing
if 'DeviceSelector' not in code:
    code = code.replace("import { useTheme } from '../context/ThemeContext';", "import { useTheme } from '../context/ThemeContext';\nimport { DeviceSelector } from '../components/DeviceSelector';")

# Add state
code = code.replace("const [showTester, setShowTester] = useState<boolean>(false);", "const [showTester, setShowTester] = useState<boolean>(false);\n  const [showDeviceSettings, setShowDeviceSettings] = useState<boolean>(false);")

# Add section
new_section = """
        <div className={`pt-8 border-t ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
          <h2 className="text-lg font-semibold mb-4">Hardware Settings</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-lg">Audio & Video Settings</div>
              <div className={`text-sm ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
                Configure default camera and microphone to use in interviews.
              </div>
            </div>
            <button
              onClick={() => setShowDeviceSettings(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Configure
            </button>
          </div>
        </div>
"""

code = code.replace('        <div className={`pt-8 border-t ${isDarkMode ? \'border-neutral-800\' : \'border-gray-200\'}`}>', new_section + '        <div className={`pt-8 border-t ${isDarkMode ? \'border-neutral-800\' : \'border-gray-200\'}`}>', 1)

# Add device settings modal
device_settings_modal = """
      {showDeviceSettings && (
        <DeviceSelector 
          saveMode={true}
          onDevicesSelected={(videoDeviceId, audioDeviceId) => {
            localStorage.setItem('videoDeviceId', videoDeviceId);
            localStorage.setItem('audioDeviceId', audioDeviceId);
            setShowDeviceSettings(false);
          }}
          onCancel={() => setShowDeviceSettings(false)}
        />
      )}
"""

code = code.replace("    </div>\n  );\n};", device_settings_modal + "    </div>\n  );\n};")

with open('src/pages/Settings.tsx', 'w') as f:
    f.write(code)
