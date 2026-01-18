import React, { useState, useEffect } from 'react';
import { Settings, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { Modal, Button, Input, Select } from '../UI';
import { useStore } from '../../state/store';
import { PROVIDER_MODELS, EMBEDDING_MODELS } from '../../types';
import { checkHealth } from '../../api';

export const SettingsModal: React.FC = () => {
  const { isSettingsOpen, setSettingsOpen, apiSettings, setApiSettings } =
    useStore();

  const [localSettings, setLocalSettings] = useState(apiSettings);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Check backend health on mount and when modal opens
  useEffect(() => {
    if (isSettingsOpen) {
      setBackendStatus('checking');
      checkHealth().then((ok) => {
        setBackendStatus(ok ? 'online' : 'offline');
      });
    }
  }, [isSettingsOpen]);

  const handleSave = () => {
    setApiSettings(localSettings);
    setSettingsOpen(false);
  };

  const modelOptions = PROVIDER_MODELS.huggingface.map((model) => ({
    value: model,
    label: model.split('/').pop() || model,
  }));

  const embeddingModelOptions = EMBEDDING_MODELS.map((model) => ({
    value: model,
    label: model.split('/').pop() || model,
  }));

  return (
    <>
      {/* Settings button */}
      <button
        onClick={() => {
          setLocalSettings(apiSettings);
          setSettingsOpen(true);
        }}
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Settings size={18} />
        <span className="hidden sm:inline">Settings</span>
      </button>

      <Modal
        isOpen={isSettingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Model & API Settings"
      >
        <div className="space-y-5">
          {/* Backend status */}
          <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
            backendStatus === 'online' 
              ? 'bg-emerald-50 text-emerald-700' 
              : backendStatus === 'offline'
              ? 'bg-red-50 text-red-700'
              : 'bg-gray-50 text-gray-600'
          }`}>
            {backendStatus === 'online' ? (
              <CheckCircle size={16} />
            ) : backendStatus === 'offline' ? (
              <AlertCircle size={16} />
            ) : (
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            )}
            <span>
              {backendStatus === 'online' 
                ? 'Backend connected' 
                : backendStatus === 'offline'
                ? 'Backend offline - Start the server on port 8000'
                : 'Checking backend...'}
            </span>
          </div>

          <Input
            label="Hugging Face API Token"
            type="password"
            placeholder="hf_xxxxxxxxxxxxxxxxx"
            value={localSettings.apiKey}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, apiKey: e.target.value })
            }
          />

          <Select
            label="Generation Model"
            value={localSettings.model}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, model: e.target.value })
            }
            options={modelOptions}
          />

          <Select
            label="Embedding Model"
            value={localSettings.embeddingModel}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, embeddingModel: e.target.value })
            }
            options={embeddingModelOptions}
          />

          <div className="pt-2">
            <p className="text-xs text-gray-400">
              Get your token from{' '}
              <a 
                href="https://huggingface.co/settings/tokens" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                huggingface.co/settings/tokens
              </a>
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setSettingsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!localSettings.apiKey}>
              <Save size={16} />
              Save Settings
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
