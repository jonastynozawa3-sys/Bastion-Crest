import React, { useEffect } from 'react';
import { HowToPlayGuide } from './HowToPlayGuide';

interface HowToPlayModalProps {
  open: boolean;
  suppressEscape?: boolean;
  onClose: () => void;
  onOpenSynergyGuide: () => void;
}

/**
 * In-battle / Pause Menu entry point for the unified mobile-only How to Play guide.
 */
export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  open,
  suppressEscape = false,
  onClose,
  onOpenSynergyGuide,
}) => {
  useEffect(() => {
    if (!open || suppressEscape) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, suppressEscape, onClose]);

  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="how-to-play-title">
      <HowToPlayGuide
        backLabel="BACK TO PAUSE"
        onBack={onClose}
        onOpenSynergyGuide={onOpenSynergyGuide}
      />
    </div>
  );
};
