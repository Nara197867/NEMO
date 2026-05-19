import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Bot, Camera, Leaf, Loader2, Play, Radar, ShieldAlert, ShieldCheck, Square, Thermometer, X } from 'lucide-react';
import { Joystick } from './Joystick';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { detectObjects } from '../services/geminiService';
import { translations, Language } from '../translations';
import type { MotionDirection, ThrusterCommand } from '../types';
import {
  createThrusterCommands,
  ECO_POWER_DUTY_CYCLE,
  FULL_POWER_DUTY_CYCLE,
  POLL_INTERVAL_MS,
} from '../services/thrusterControl';
import { speakVoiceAlert } from '../services/voiceAlertService';

interface CameraFeedProps {
  temperature: number;
  onClose?: () => void;
  language: Language;
  sendThrusterCommands?: (commands: ThrusterCommand[]) => boolean;
  wsConnected?: boolean;
  camIp?: string;  // IP of the ESP32-CAM (default 192.168.4.1)
}

const COMMAND_ERROR_VISIBLE_MS = 2500;
const AUTO_FORWARD_DURATION_MS = 2600;
const AUTO_LEFT_SWEEP_DURATION_MS = 1500;
const AUTO_RIGHT_SWEEP_DURATION_MS = 3000;
const AUTO_CENTER_STOP_DURATION_MS = 400;

const AUTO_SEARCH_PATTERN: Array<{ direction: MotionDirection; durationMs: number; label: string }> = [
  { direction: 'FORWARD', durationMs: AUTO_FORWARD_DURATION_MS, label: 'FORWARD SCAN' },
  { direction: 'LEFT', durationMs: AUTO_LEFT_SWEEP_DURATION_MS, label: 'SWEEP LEFT' },
  { direction: 'RIGHT', durationMs: AUTO_RIGHT_SWEEP_DURATION_MS, label: 'SWEEP RIGHT' },
  { direction: 'NEUTRAL', durationMs: AUTO_CENTER_STOP_DURATION_MS, label: 'CENTERING' },
];
const AUTO_SCREENSHOT_COOLDOWN_MS = 2000;
const AUTO_SCREENSHOT_IMAGE_TYPE = 'image/jpeg';
const AUTO_SCREENSHOT_IMAGE_QUALITY = 0.86;

export const CameraFeed: React.FC<CameraFeedProps> = ({
  temperature,
  onClose,
  language,
  sendThrusterCommands,
  wsConnected,
  camIp = '192.168.4.1',
}) => {
  const t = translations[language];
  const [isActive, setIsActive] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [detectionStatus, setDetectionStatus] = useState<"OBJECT_DETECTED" | "CLEAR_PATH">("CLEAR_PATH");
  const [ecoMode, setEcoMode] = useState(false);
  const [motionDirection, setMotionDirection] = useState<MotionDirection>('NEUTRAL');
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const [isSemiAutoMode, setIsSemiAutoMode] = useState(false);
  const [autoPatternLabel, setAutoPatternLabel] = useState(AUTO_SEARCH_PATTERN[0].label);
  const [commandError, setCommandError] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);       // ESP32-CAM MJPEG stream
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const directionRef = useRef<MotionDirection>('NEUTRAL');
  const ecoModeRef = useRef(false);
  const isSemiAutoModeRef = useRef(false);
  const autoPatternIndexRef = useRef(0);
  const autoPatternElapsedRef = useRef(0);
  const autoPatternIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const autoPatternLastTickRef = useRef(0);
  const commandErrorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAutoScreenshotMsRef = useRef(0);
  const [showFlash, setShowFlash] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const streamUrl = `http://${camIp}:81/stream`;
  const captureUrl = `http://${camIp}/capture`;

  const startCamera = () => setIsActive(true);

  const showCommandError = () => {
    setCommandError(wsConnected ? 'Thruster command failed' : 'ROV offline');
    if (commandErrorTimeoutRef.current) clearTimeout(commandErrorTimeoutRef.current);
    commandErrorTimeoutRef.current = setTimeout(() => {
      setCommandError(null);
    }, COMMAND_ERROR_VISIBLE_MS);
  };

  const sendDirectionCommand = (direction: MotionDirection, eco = ecoModeRef.current) => {
    const commands = createThrusterCommands(direction, eco);
    const sent = sendThrusterCommands?.(commands) ?? false;

    if (!sent) {
      showCommandError();
    } else if (commandError) {
      setCommandError(null);
    }
  };

  const handleDirectionChange = (direction: MotionDirection) => {
    if (isSemiAutoModeRef.current) return;

    directionRef.current = direction;
    setMotionDirection(direction);

    // Send immediately on every direction transition, then the polling loop keeps it fresh.
    sendDirectionCommand(direction);
  };

  const handleJoystickActiveChange = (active: boolean) => {
    if (isSemiAutoModeRef.current) return;

    setIsJoystickActive(active);
    if (!active) {
      directionRef.current = 'NEUTRAL';
      setMotionDirection('NEUTRAL');
      sendDirectionCommand('NEUTRAL');
    }
  };

  const toggleEcoMode = () => {
    setEcoMode((currentEcoMode) => {
      const nextEcoMode = !currentEcoMode;
      ecoModeRef.current = nextEcoMode;

      // Re-send the current direction so the RPM ceiling changes without moving the stick again.
      sendDirectionCommand(directionRef.current, nextEcoMode);
      return nextEcoMode;
    });
  };

  const stopSemiAutonomousMode = () => {
    if (autoPatternIntervalRef.current) {
      clearInterval(autoPatternIntervalRef.current);
      autoPatternIntervalRef.current = null;
    }

    isSemiAutoModeRef.current = false;
    autoPatternElapsedRef.current = 0;
    autoPatternIndexRef.current = 0;
    directionRef.current = 'NEUTRAL';
    setIsSemiAutoMode(false);
    setIsJoystickActive(false);
    setMotionDirection('NEUTRAL');
    setAutoPatternLabel(AUTO_SEARCH_PATTERN[0].label);
    sendDirectionCommand('NEUTRAL');
  };

  const runSemiAutonomousMode = () => {
    if (!wsConnected) {
      showCommandError();
      return;
    }

    if (autoPatternIntervalRef.current) {
      clearInterval(autoPatternIntervalRef.current);
    }

    isSemiAutoModeRef.current = true;
    autoPatternIndexRef.current = 0;
    autoPatternElapsedRef.current = 0;
    autoPatternLastTickRef.current = performance.now();
    setIsJoystickActive(false);
    setIsSemiAutoMode(true);

    const firstPhase = AUTO_SEARCH_PATTERN[0];
    directionRef.current = firstPhase.direction;
    setMotionDirection(firstPhase.direction);
    setAutoPatternLabel(firstPhase.label);
    sendDirectionCommand(firstPhase.direction);

    autoPatternIntervalRef.current = setInterval(() => {
      const now = performance.now();
      const deltaMs = now - autoPatternLastTickRef.current;
      autoPatternLastTickRef.current = now;

      let phase = AUTO_SEARCH_PATTERN[autoPatternIndexRef.current];
      autoPatternElapsedRef.current += deltaMs;

      if (autoPatternElapsedRef.current >= phase.durationMs) {
        autoPatternElapsedRef.current = 0;
        autoPatternIndexRef.current = (autoPatternIndexRef.current + 1) % AUTO_SEARCH_PATTERN.length;
        phase = AUTO_SEARCH_PATTERN[autoPatternIndexRef.current];
        directionRef.current = phase.direction;
        setMotionDirection(phase.direction);
        setAutoPatternLabel(phase.label);
      }

      // Re-send at the same 100 ms cadence as manual joystick hold commands.
      sendDirectionCommand(phase.direction);
    }, POLL_INTERVAL_MS);
  };

  const toggleSemiAutonomousMode = () => {
    if (isSemiAutoModeRef.current) {
      stopSemiAutonomousMode();
    } else {
      runSemiAutonomousMode();
    }
  };

  const stopCamera = () => {
    setIsActive(false);
    setDetectionStatus("CLEAR_PATH");
  };

  const handleClose = () => {
    stopCamera();
    if (onClose) onClose();
  };

  const prevFrameRef = useRef<ImageData | null>(null);
  const isAiCheckingRef = useRef(false);
  const lastAiCheckTimeRef = useRef(0);
  const lastDetectionStatusRef = useRef<"OBJECT_DETECTED" | "CLEAR_PATH">("CLEAR_PATH");

  const saveDetectedFrame = async (sourceCanvas: HTMLCanvasElement) => {
    const now = Date.now();
    if (now - lastAutoScreenshotMsRef.current < AUTO_SCREENSHOT_COOLDOWN_MS) {
      return;
    }

    lastAutoScreenshotMsRef.current = now;

    try {
      const imageUrl = sourceCanvas.toDataURL(AUTO_SCREENSHOT_IMAGE_TYPE, AUTO_SCREENSHOT_IMAGE_QUALITY);
      const userId = auth.currentUser?.uid || 'pilot-sarah';
      await addDoc(collection(db, 'gallery'), {
        userId,
        imageUrl,
        temperature,
        detection: 'OBJECT_DETECTED',
        source: 'auto-detection',
        timestamp: serverTimestamp(),
      });
      console.log('[NEMO] Auto screenshot saved for detected fish/object');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error('[NEMO] Auto screenshot save failed:', err);
    }
  };

  const performDetectionCycle = async () => {
    if (!imgRef.current || !isActive) return;

    if (!detectionCanvasRef.current) {
      detectionCanvasRef.current = document.createElement('canvas');
      detectionCanvasRef.current.width = 120;
      detectionCanvasRef.current.height = 90;
    }

    const canvas = detectionCanvasRef.current;
    const img = imgRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    try {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } catch {
      return; // frame not yet available
    }
    const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (prevFrameRef.current) {
      let diff = 0;
      const data1 = prevFrameRef.current.data;
      const data2 = currentFrame.data;

      // Faster loop for motion detection
      for (let i = 0; i < data1.length; i += 16) {
        const r = Math.abs(data1[i] - data2[i]);
        const g = Math.abs(data1[i+1] - data2[i+1]);
        const b = Math.abs(data1[i+2] - data2[i+2]);
        if (r + g + b > 100) diff++;
      }

      // Instant status update
      const threshold = (canvas.width * canvas.height / 4) * 0.05; 
      if (diff > threshold) {
        if (lastDetectionStatusRef.current !== "OBJECT_DETECTED") {
          speakVoiceAlert('Object detected');
        }
        lastDetectionStatusRef.current = "OBJECT_DETECTED";
        setDetectionStatus("OBJECT_DETECTED");
        void saveDetectedFrame(canvas);
      } else {
        lastDetectionStatusRef.current = "CLEAR_PATH";
        setDetectionStatus("CLEAR_PATH");
      }
    }

    prevFrameRef.current = currentFrame;
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (autoPatternIntervalRef.current) clearInterval(autoPatternIntervalRef.current);
      // On leaving the pilot screen, fail closed by sending a silent stop command.
      sendThrusterCommands?.(createThrusterCommands('NEUTRAL', ecoModeRef.current));
      if (commandErrorTimeoutRef.current) clearTimeout(commandErrorTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    ecoModeRef.current = ecoMode;
  }, [ecoMode]);

  useEffect(() => {
    if (!isJoystickActive || isSemiAutoMode) return;

    const interval = setInterval(() => {
      sendDirectionCommand(directionRef.current);
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isJoystickActive, isSemiAutoMode, sendThrusterCommands]);

  useEffect(() => {
    if (!wsConnected && isSemiAutoModeRef.current) {
      stopSemiAutonomousMode();
    }
  }, [wsConnected]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive) {
      interval = setInterval(performDetectionCycle, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
      prevFrameRef.current = null;
      lastDetectionStatusRef.current = "CLEAR_PATH";
    };
  }, [isActive]);

  const capturePhoto = async () => {
    if (!isActive) return;

    setIsCapturing(true);
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 150);

    try {
      // Fetch a single JPEG frame from the ESP32-CAM /capture endpoint
      const resp = await fetch(captureUrl, { mode: 'cors' });
      const blob = await resp.blob();
      const imageUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      const userId = auth.currentUser?.uid || 'pilot-sarah';
      await addDoc(collection(db, 'gallery'), {
        userId,
        imageUrl,
        temperature,
        timestamp: serverTimestamp(),
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error("Capture Error:", err);
    }
    setIsCapturing(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      <div className="relative aspect-video bg-zinc-950 rounded-3xl overflow-hidden border-4 border-zinc-800 shadow-2xl">
        {/* ESP32-CAM MJPEG Stream */}
        {isActive && (
          <img
            ref={imgRef}
            src={streamUrl}
            alt="ROV Camera Feed"
            crossOrigin="anonymous"
            className="w-full h-full object-cover"
          />
        )}
        
        {/* Placeholder */}
        {!isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-700 space-y-4">
            <div className="p-6 bg-zinc-900 rounded-full border border-zinc-800">
              <Camera className="w-12 h-12" />
            </div>
            <p className="font-mono text-sm uppercase tracking-widest">{t.cameraOffline}</p>
          </div>
        )}

        {/* HUD Overlays */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none"
            >
              {/* Vignette & Scanlines */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_4px,3px_100%] pointer-events-none" />

              {/* Top Left HUD: Temperature & Status */}
              <div className="absolute top-6 left-6 flex flex-col gap-2">
                <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-cyan-500/30 flex items-center gap-3">
                  <div className="p-1.5 bg-cyan-500/20 rounded-lg">
                    <Thermometer className="text-cyan-400 w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-cyan-400/60 uppercase font-black tracking-tighter">{t.extTemp}</span>
                    <span className="text-2xl font-mono text-white leading-none">{temperature.toFixed(1)}°C</span>
                  </div>
                </div>

                {/* Object Detection Status */}
                <motion.div 
                  animate={{ 
                    backgroundColor: detectionStatus === "OBJECT_DETECTED" ? "rgba(239, 68, 68, 0.6)" : 
                                     "rgba(16, 185, 129, 0.6)"
                  }}
                  className="backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3 relative overflow-hidden"
                >
                  {detectionStatus === "OBJECT_DETECTED" ? (
                    <ShieldAlert className="text-white w-5 h-5 animate-pulse" />
                  ) : (
                    <ShieldCheck className="text-white w-5 h-5" />
                  )}
                  <div className="flex flex-col">
                    <span className="text-xs font-black uppercase tracking-widest text-white">
                      {detectionStatus === "OBJECT_DETECTED" ? t.objectDetected : t.clearPath}
                    </span>
                  </div>
                </motion.div>

                {isSemiAutoMode && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="bg-emerald-500/80 backdrop-blur-md px-4 py-2 rounded-xl border border-emerald-200/30 flex items-center gap-3"
                  >
                    <Radar className="text-white w-5 h-5 animate-pulse" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-white/70 uppercase font-black tracking-widest">Auto Mode</span>
                      <span className="text-xs font-black uppercase tracking-widest text-white">{autoPatternLabel}</span>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Top Right HUD: Close Button */}
              <div className="absolute top-6 right-6 pointer-events-auto">
                <button
                  onClick={handleClose}
                  className="p-3 bg-black/60 backdrop-blur-md hover:bg-red-500/80 rounded-xl border border-white/10 text-white transition-all group"
                  title="Close Camera"
                >
                  <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
                </button>
              </div>

              {/* Crosshair */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-2 border-cyan-500/20 rounded-full flex items-center justify-center">
                  <div className="w-1 h-1 bg-cyan-500 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                </div>
              </div>

              {/* HUD Corners */}
              <div className="absolute top-6 right-6 border-t-2 border-r-2 border-cyan-500/30 w-8 h-8 rounded-tr-lg pointer-events-none" />
              <div className="absolute bottom-6 right-6 border-b-2 border-r-2 border-cyan-500/30 w-8 h-8 rounded-br-lg pointer-events-none" />
              <div className="absolute bottom-6 left-6 border-b-2 border-l-2 border-cyan-500/30 w-8 h-8 rounded-bl-lg pointer-events-none" />
              <div className="absolute top-6 left-6 border-t-2 border-l-2 border-cyan-500/30 w-8 h-8 rounded-tl-lg pointer-events-none" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flash Effect */}
        <AnimatePresence>
          {showFlash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white z-[60]"
            />
          )}
        </AnimatePresence>

        {/* Success Notification */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-8 left-1/2 -translate-x-1/2 z-[70] bg-emerald-500 text-white px-6 py-3 rounded-2xl font-black uppercase text-xs tracking-widest shadow-2xl flex items-center gap-2 border border-white/20"
            >
              <ShieldCheck className="w-4 h-4" />
              {language === 'en' ? 'PHOTO SAVED TO GALLERY' : language === 'fr' ? 'PHOTO ENREGISTRÉE' : 'FOTO GUARDADA'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Non-blocking command error indicator */}
        <AnimatePresence>
          {commandError && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="absolute top-8 right-24 z-[70] bg-amber-500/90 text-white px-4 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-2xl flex items-center gap-2 border border-white/20"
            >
              <AlertTriangle className="w-4 h-4" />
              {commandError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Controls Overlay */}
        <div className="absolute bottom-8 left-8 pointer-events-auto flex flex-col items-center gap-4">
          <Joystick
            direction={motionDirection}
            disabled={!wsConnected || isSemiAutoMode}
            onActiveChange={handleJoystickActiveChange}
            onDirectionChange={handleDirectionChange}
          />
          <button
            onClick={toggleEcoMode}
            className={`min-w-40 px-5 py-3 rounded-2xl border text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
              ecoMode
                ? 'bg-emerald-500 text-white border-emerald-300 shadow-xl shadow-emerald-500/20'
                : 'bg-black/60 text-white/70 border-white/10 hover:bg-white/10'
            }`}
            aria-pressed={ecoMode}
            title={ecoMode ? 'Power Save Active' : 'Power Save Inactive'}
          >
            <Leaf className="w-4 h-4" />
            {ecoMode ? `ECO ${ECO_POWER_DUTY_CYCLE}%` : `FULL ${FULL_POWER_DUTY_CYCLE}%`}
          </button>
          <button
            onClick={toggleSemiAutonomousMode}
            disabled={!wsConnected}
            className={`min-w-40 px-5 py-3 rounded-2xl border text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
              isSemiAutoMode
                ? 'bg-emerald-500 text-white border-emerald-200 shadow-xl shadow-emerald-500/30 animate-pulse'
                : 'bg-black/60 text-white/70 border-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
            aria-pressed={isSemiAutoMode}
            title={isSemiAutoMode ? 'Disable Semi-Auto Mode' : 'Enable Semi-Auto Mode'}
          >
            <Bot className="w-4 h-4" />
            {isSemiAutoMode ? 'AUTO ON' : 'SEMI-AUTO'}
          </button>
        </div>

        <div className="absolute bottom-8 right-8 flex flex-col gap-4 pointer-events-auto">
          <button
            onClick={isActive ? stopCamera : startCamera}
            title={isActive ? 'Stop Camera' : 'Start Camera'}
            className={`p-5 rounded-2xl flex items-center justify-center transition-all shadow-xl ${isActive ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' : 'bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/20'} text-white`}
          >
            {isActive ? <Square className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          
          <button
            disabled={!isActive || isCapturing}
            onClick={capturePhoto}
            className="p-5 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-md rounded-2xl text-white transition-all border border-white/10"
          >
            {isCapturing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
