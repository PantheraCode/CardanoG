'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/**
 * Keyboard Shortcuts Help Dialog
 * Displays available keyboard shortcuts for the application
 */
export function KeyboardShortcuts() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Show shortcuts dialog with Shift + ?
      if (event.shiftKey && event.key === '?') {
        event.preventDefault();
        setIsOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <section>
            <h3 className="text-lg font-semibold mb-3">Navigation</h3>
            <div className="space-y-2">
              <ShortcutItem keys={['Tab']} description="Move to next interactive element" />
              <ShortcutItem
                keys={['Shift', 'Tab']}
                description="Move to previous interactive element"
              />
              <ShortcutItem keys={['Enter']} description="Activate buttons and links" />
              <ShortcutItem keys={['Space']} description="Activate buttons and checkboxes" />
              <ShortcutItem keys={['Escape']} description="Close dialogs and modals" />
            </div>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-3">Forms</h3>
            <div className="space-y-2">
              <ShortcutItem keys={['↑', '↓']} description="Navigate select options" />
              <ShortcutItem keys={['Enter']} description="Submit forms" />
              <ShortcutItem keys={['Escape']} description="Clear focus from input" />
            </div>
          </section>

          <section>
            <h3 className="text-lg font-semibold mb-3">General</h3>
            <div className="space-y-2">
              <ShortcutItem keys={['Shift', '?']} description="Show this help dialog" />
            </div>
          </section>

          <div className="pt-4 border-t text-sm text-muted-foreground">
            <p>
              All interactive elements can be accessed using the keyboard. Use Tab to navigate
              forward and Shift+Tab to navigate backward.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ShortcutItemProps {
  keys: string[];
  description: string;
}

function ShortcutItem({ keys, description }: ShortcutItemProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm">{description}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, index) => (
          <span key={index}>
            <kbd className="px-2 py-1 text-xs font-semibold bg-muted border border-border rounded">
              {key}
            </kbd>
            {index < keys.length - 1 && <span className="mx-1 text-muted-foreground">+</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
