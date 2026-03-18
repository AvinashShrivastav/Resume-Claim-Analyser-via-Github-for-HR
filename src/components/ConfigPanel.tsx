import React, { useState } from 'react';
import { Settings, Shield, Key, Eye, EyeOff, Save, Check } from 'lucide-react';

interface ConfigPanelProps {
  githubToken: string;
  geminiKey: string;
  onSave: (token: string, key: string) => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ githubToken, geminiKey, onSave }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [token, setToken] = useState(githubToken);
  const [key, setKey] = useState(geminiKey);
  const [showToken, setShowToken] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(token, key);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setIsOpen(false);
    }, 1500);
  };

  return (
    <div className="relative">
      <button
        id="btn-settings"
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-secondary text-sm flex items-center gap-2"
        title="Configuration Settings"
      >
        <Settings size={16} />
        <span>Settings & Keys</span>
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-3 w-80 sm:w-96 z-50 animate-fade-in text-left p-6 rounded-2xl border bg-white border-gray-300 shadow-lg"
        >
          <h3 className="text-base font-bold mb-4.5 flex items-center gap-2 border-b border-gray-200 pb-2.5">
            <Shield size={18} className="text-system-blue" />
            <span>API Credentials & Settings</span>
          </h3>
          
          <div className="space-y-4">
            {/* GitHub Token */}
            <div>
              <label className="block text-[10px] font-extrabold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>GitHub Personal Access Token</span>
                <span className="text-system-blue lowercase font-normal">limit to 5000/hr</span>
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxx"
                  className="input-field pr-10 text-xs py-2"
                />
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 border-0 p-0 bg-transparent"
                >
                  {showToken ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                Required for profiles with 30+ repositories to avoid rate limits.
              </p>
            </div>

            {/* Gemini Key */}
            <div>
              <label className="block text-[10px] font-extrabold text-gray-500 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Gemini API Key</span>
                <span className="text-system-blue lowercase font-normal">Optional</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="AIzaSyxxxxxxxxxxxx"
                  className="input-field pr-10 text-xs py-2"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 border-0 p-0 bg-transparent"
                >
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mt-1 leading-normal">
                Unlocks the Deep Recruiter audit report and custom project questions.
              </p>
            </div>

            {/* Security note */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3.5 flex items-start gap-2.5">
              <Key size={14} className="text-system-blue mt-0.5 shrink-0" />
              <p className="text-[10px] text-gray-650 leading-relaxed text-left">
                Keys are saved strictly in your local browser storage (<code className="text-system-blue font-mono text-[9px]">localStorage</code>) and are sent only to official API endpoints.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end border-t border-gray-200 pt-3">
              <button
                onClick={() => setIsOpen(false)}
                className="btn btn-secondary text-xs py-1.5 px-3"
              >
                Close
              </button>
              <button
                onClick={handleSave}
                className="btn btn-primary text-xs py-1.5 px-3.5 flex items-center gap-1.5"
                disabled={saved}
              >
                {saved ? (
                  <>
                    <Check size={14} />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    <span>Save Config</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
