/**
 * Layout Presets Component
 * 
 * Save and load preset configurations
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Save, FolderOpen, Trash2, Star, StarOff } from 'lucide-react';
import { useLayout } from '@/context/LayoutProvider';
import { useColorScheme } from '@/hooks/useColorScheme';
import { LayoutConfig } from '@/config/layout.config';
import { cn } from '@/lib/utils';

interface Preset {
  id: string;
  name: string;
  config: LayoutConfig;
  createdAt: number;
  isFavorite?: boolean;
}

export const LayoutPresets: React.FC<{ className?: string }> = ({ className }) => {
  const { config, setConfig } = useLayout();
  const { colors } = useColorScheme();
  const [presets, setPresets] = useState<Preset[]>([]);
  const [presetName, setPresetName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    loadPresets();
  }, []);

  const loadPresets = () => {
    const saved = localStorage.getItem('layout-presets');
    if (saved) {
      setPresets(JSON.parse(saved));
    }
  };

  const savePresets = (newPresets: Preset[]) => {
    localStorage.setItem('layout-presets', JSON.stringify(newPresets));
    setPresets(newPresets);
  };

  const savePreset = () => {
    if (!presetName.trim()) return;

    const newPreset: Preset = {
      id: Date.now().toString(),
      name: presetName.trim(),
      config: { ...config },
      createdAt: Date.now(),
      isFavorite: false,
    };

    const updated = [...presets, newPreset];
    savePresets(updated);
    setPresetName('');
    setShowSaveDialog(false);
  };

  const loadPreset = (preset: Preset) => {
    setConfig(preset.config);
  };

  const deletePreset = (id: string) => {
    const updated = presets.filter(p => p.id !== id);
    savePresets(updated);
  };

  const toggleFavorite = (id: string) => {
    const updated = presets.map(p =>
      p.id === id ? { ...p, isFavorite: !p.isFavorite } : p
    );
    savePresets(updated);
  };

  const favorites = presets.filter(p => p.isFavorite);
  const others = presets.filter(p => !p.isFavorite);

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Presets
        </h3>
        <button
          onClick={() => setShowSaveDialog(true)}
          className={cn(
            'flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors',
            'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700',
            'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          )}
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </button>
      </div>

      {showSaveDialog && (
        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name..."
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter') savePreset();
              if (e.key === 'Escape') setShowSaveDialog(false);
            }}
            autoFocus
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={savePreset}
              className={cn(
                'flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                'bg-blue-600 text-white hover:bg-blue-700'
              )}
            >
              Save
            </button>
            <button
              onClick={() => {
                setShowSaveDialog(false);
                setPresetName('');
              }}
              className={cn(
                'flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              )}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {presets.length === 0 ? (
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-4">
          No presets saved. Save your current layout as a preset.
        </p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {favorites.length > 0 && (
            <div className="space-y-1">
              {favorites.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg border border-yellow-200 dark:border-yellow-800/30"
                >
                  <button
                    onClick={() => loadPreset(preset)}
                    className="flex-1 text-left text-xs font-medium text-gray-900 dark:text-gray-100 truncate"
                  >
                    {preset.name}
                  </button>
                  <button
                    onClick={() => toggleFavorite(preset.id)}
                    className="p-1 hover:bg-yellow-100 dark:hover:bg-yellow-900/20 rounded"
                  >
                    <Star className="h-3.5 w-3.5 text-yellow-600 dark:text-yellow-400 fill-current" />
                  </button>
                  <button
                    onClick={() => deletePreset(preset.id)}
                    className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-600 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {others.length > 0 && (
            <div className="space-y-1">
              {others.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <button
                    onClick={() => loadPreset(preset)}
                    className="flex-1 text-left text-xs font-medium text-gray-700 dark:text-gray-300 truncate"
                  >
                    {preset.name}
                  </button>
                  <button
                    onClick={() => toggleFavorite(preset.id)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                  >
                    <StarOff className="h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
                  </button>
                  <button
                    onClick={() => deletePreset(preset.id)}
                    className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded text-red-600 dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

