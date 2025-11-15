'use client';

import { useState } from 'react';
import { Icons } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface TransactionLabelsProps {
  currentLabel?: string;
  currentNote?: string;
  onSave?: (label: string, note: string) => void;
}

const PRESET_LABELS = [
  { name: 'Salary', color: 'bg-green-100 text-green-700 border-green-200' },
  { name: 'Invoice', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { name: 'Refund', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  { name: 'Payment', color: 'bg-purple-100 text-purple-700 border-purple-200' },
  { name: 'Transfer', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  { name: 'Subscription', color: 'bg-pink-100 text-pink-700 border-pink-200' },
  { name: 'Donation', color: 'bg-red-100 text-red-700 border-red-200' },
  { name: 'Other', color: 'bg-orange-100 text-orange-700 border-orange-200' },
];

export function TransactionLabels({ currentLabel = '', currentNote = '', onSave }: TransactionLabelsProps) {
  const [label, setLabel] = useState(currentLabel);
  const [note, setNote] = useState(currentNote);
  const [customLabel, setCustomLabel] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const handleSave = () => {
    const finalLabel = showCustom ? customLabel : label;
    onSave?.(finalLabel, note);
  };

  return (
    <div className="space-y-4">
      {/* Label Selection */}
      <div>
        <label className="text-sm font-medium text-foreground mb-3 block">
          Add Label (Optional)
        </label>
        <div className="flex flex-wrap gap-2">
          {PRESET_LABELS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => {
                setLabel(preset.name);
                setShowCustom(false);
              }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                label === preset.name && !showCustom
                  ? preset.color
                  : 'bg-white border-border text-muted-foreground hover:border-primary'
              }`}
            >
              {preset.name}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(!showCustom)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              showCustom
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white border-border text-muted-foreground hover:border-primary'
            }`}
          >
            <Icons.Plus className="w-4 h-4 inline mr-1" />
            Custom
          </button>
        </div>
      </div>

      {/* Custom Label Input */}
      {showCustom && (
        <div>
          <Input
            placeholder="Enter custom label..."
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            className="max-w-xs"
          />
        </div>
      )}

      {/* Note Input */}
      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Add Note (Optional)
        </label>
        <textarea
          placeholder="Add a private note about this transaction..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 rounded-lg border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
        />
        <p className="text-xs text-muted-foreground mt-1">
          This note is private and only visible to you
        </p>
      </div>

      {/* Preview */}
      {(label || note) && (
        <div className="p-4 rounded-lg bg-gray-50 border border-border">
          <p className="text-sm font-medium text-foreground mb-2">Preview</p>
          <div className="space-y-2">
            {label && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Label:</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                  PRESET_LABELS.find(p => p.name === label)?.color || 'bg-gray-100 text-gray-700 border-gray-200'
                }`}>
                  {showCustom ? customLabel : label}
                </span>
              </div>
            )}
            {note && (
              <div>
                <span className="text-xs text-muted-foreground">Note:</span>
                <p className="text-sm text-foreground mt-1 italic">{note}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
