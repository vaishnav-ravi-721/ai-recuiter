import React, { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { DeviceSelector } from '../components/DeviceSelector';

export const Settings: React.FC = () => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [difficulty, setDifficulty] = useState<string>('medium');
  const [showTester, setShowTester] = useState<boolean>(false);
  const [showDeviceSettings, setShowDeviceSettings] = useState<boolean>(false);

  useEffect(() => {
    const stored = localStorage.getItem('interview_difficulty');
    if (stored) {
      setDifficulty(stored);
    }
    const storedTester = localStorage.getItem('show_transcription_tester');
    if (storedTester) {
      setShowTester(storedTester === 'true');
    }
  }, []);

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setDifficulty(val);
    localStorage.setItem('interview_difficulty', val);
  };

  const handleTesterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;
    setShowTester(val);
    localStorage.setItem('show_transcription_tester', val.toString());
  };

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto w-full">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className={`border rounded-2xl p-6 ${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'} space-y-8`}>
        <div>
          <h2 className="text-lg font-semibold mb-4">Appearance</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-lg">Theme</div>
              <div className={`text-sm ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
                Switch between light and dark mode.
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`p-3 rounded-xl transition-colors ${
                isDarkMode 
                  ? 'bg-neutral-800 hover:bg-neutral-700 text-yellow-400' 
                  : 'bg-gray-100 hover:bg-gray-200 text-indigo-600'
              }`}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>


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
        <div className={`pt-8 border-t ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
          <h2 className="text-lg font-semibold mb-4">AI Copilot Preferences</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-lg">Interview Question Difficulty</div>
              <div className={`text-sm ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
                Set the default difficulty for generated interview questions.
              </div>
            </div>
            <select
              value={difficulty}
              onChange={handleDifficultyChange}
              className={`p-2 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none ${
                isDarkMode 
                  ? 'bg-neutral-800 border-neutral-700 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="basic">Basic</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="extreme">Extreme</option>
            </select>
          </div>
        </div>

        <div className={`pt-8 border-t ${isDarkMode ? 'border-neutral-800' : 'border-gray-200'}`}>
          <h2 className="text-lg font-semibold mb-4">Developer Tools</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-lg">Live Transcription Tester</div>
              <div className={`text-sm ${isDarkMode ? 'text-neutral-400' : 'text-gray-500'}`}>
                Show a floating button to test Deepgram live transcription and transliteration.
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={showTester} onChange={handleTesterChange} />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-neutral-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        </div>
      </div>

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
    </div>
  );
};
