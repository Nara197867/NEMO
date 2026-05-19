import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { MotionDirection } from '../types';
import { detectMotionDirection, JOYSTICK_DEADZONE } from '../services/thrusterControl';

interface JoystickProps {
  direction: MotionDirection;
  disabled?: boolean;
  onActiveChange: (active: boolean) => void;
  onDirectionChange: (direction: MotionDirection) => void;
}

const JOYSTICK_HANDLE_RADIUS_PX = 32;

export const Joystick: React.FC<JoystickProps> = ({
  direction,
  disabled = false,
  onActiveChange,
  onDirectionChange,
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);

  const updatePositionFromPointer = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = rect.width / 2 - JOYSTICK_HANDLE_RADIUS_PX;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const clampedDistance = Math.min(distance, maxRadius);
    const angle = Math.atan2(dy, dx);
    const x = distance === 0 ? 0 : Math.cos(angle) * clampedDistance;
    const y = distance === 0 ? 0 : Math.sin(angle) * clampedDistance;

    setPosition({ x, y });

    // y is inverted so pushing the stick upward reports positive forward intent.
    onDirectionChange(detectMotionDirection(x / maxRadius, -y / maxRadius));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    onActiveChange(true);
    updatePositionFromPointer(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || pointerIdRef.current !== event.pointerId) return;
    updatePositionFromPointer(event.clientX, event.clientY);
  };

  const stopJoystick = (event?: React.PointerEvent<HTMLDivElement>) => {
    if (event && pointerIdRef.current === event.pointerId) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }

    pointerIdRef.current = null;
    setIsDragging(false);
    setPosition({ x: 0, y: 0 });
    onDirectionChange('NEUTRAL');
    onActiveChange(false);
  };

  const directionLabel = direction === 'NEUTRAL' ? `DEADZONE ${Math.round(JOYSTICK_DEADZONE * 100)}%` : direction;

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div
        ref={containerRef}
        className={`relative w-40 h-40 rounded-full border-2 flex items-center justify-center touch-none overflow-hidden ${
          disabled
            ? 'bg-zinc-900/70 border-zinc-700 opacity-60'
            : 'bg-black/50 backdrop-blur-md border-cyan-500/30'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopJoystick}
        onPointerCancel={stopJoystick}
        style={{ touchAction: 'none' }}
        aria-label="Thruster joystick: forward, left, and right only"
        role="application"
      >
        <div className="absolute inset-x-4 top-5 h-12 rounded-t-full border-t-2 border-cyan-500/30" />
        <div className="absolute left-5 top-1/2 h-10 w-10 -translate-y-1/2 rounded-l-full border-l-2 border-cyan-500/30" />
        <div className="absolute right-5 top-1/2 h-10 w-10 -translate-y-1/2 rounded-r-full border-r-2 border-cyan-500/30" />
        <div className="absolute bottom-6 h-px w-16 bg-red-500/30" />
        <div className="absolute inset-0 rounded-full border border-cyan-500/10 animate-pulse" />
        <motion.div
          animate={{ x: position.x, y: position.y }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          className={`w-16 h-16 rounded-full shadow-lg flex items-center justify-center ${
            disabled
              ? 'bg-zinc-700 cursor-not-allowed'
              : 'bg-gradient-to-br from-cyan-400 to-blue-600 shadow-cyan-500/50 cursor-grab active:cursor-grabbing'
          }`}
        >
          <div className="w-8 h-8 rounded-full border-2 border-white/20" />
        </motion.div>
      </div>
      <div className="px-3 py-1 rounded-full bg-black/60 border border-white/10 text-[10px] font-black uppercase tracking-widest text-cyan-100">
        {directionLabel}
      </div>
    </div>
  );
};
