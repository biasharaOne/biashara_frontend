'use client';

import * as React from 'react';

interface UseBarcodeScannerOptions {
  enabled: boolean;
  onScan: (code: string) => void;
}

/**
 * Global keyboard-wedge listener for USB / Bluetooth barcode scanners.
 * Captures rapid keystrokes (< 65ms apart) ending with Enter without
 * interfering with normal manual typing.
 */
export function useBarcodeScanner({ enabled, onScan }: UseBarcodeScannerOptions) {
  const bufferRef = React.useRef<string>('');
  const lastTimeRef = React.useRef<number>(0);

  React.useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      const now = Date.now();
      const delta = now - lastTimeRef.current;

      // Reset buffer if keystrokes are slower than scanner burst speed
      if (delta > 65) {
        bufferRef.current = '';
      }
      lastTimeRef.current = now;

      if (e.key === 'Enter') {
        const scanned = bufferRef.current.trim();
        bufferRef.current = '';
        if (scanned.length >= 3 && !isInput) {
          e.preventDefault();
          onScan(scanned);
        }
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        bufferRef.current += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onScan]);
}
