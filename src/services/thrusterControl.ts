import type { MotionDirection, ThrusterCommand } from '../types';

export const THRUSTER_A_PIN = 25;
export const THRUSTER_B_PIN = 18;
export const FULL_POWER_DUTY_CYCLE = 100;
export const ECO_POWER_DUTY_CYCLE = 50;
export const STOP_DUTY_CYCLE = 0;
export const JOYSTICK_DEADZONE = 0.35;
export const POLL_INTERVAL_MS = 100;

const clampJoystickAxis = (value: number) => Math.max(-1, Math.min(1, value));

export const detectMotionDirection = (xAxis: number, yAxis: number): MotionDirection => {
  const x = clampJoystickAxis(xAxis);
  const y = clampJoystickAxis(yAxis);
  const absX = Math.abs(x);

  // Forward wins when the pilot is pushing mostly upward.
  if (y >= JOYSTICK_DEADZONE && y >= absX) {
    return 'FORWARD';
  }

  // Horizontal movement is allowed, but backward movement is intentionally ignored.
  if (absX >= JOYSTICK_DEADZONE && absX > Math.max(y, 0)) {
    return x < 0 ? 'LEFT' : 'RIGHT';
  }

  return 'NEUTRAL';
};

const createPinCommand = (pin: number, active: boolean, dutyCycle: number): ThrusterCommand => ({
  pin,
  state: active ? 'ON' : 'OFF',
  dutyCycle: active ? dutyCycle : STOP_DUTY_CYCLE,
});

export const createThrusterCommands = (
  direction: MotionDirection,
  ecoMode: boolean,
): ThrusterCommand[] => {
  const dutyCycle = ecoMode ? ECO_POWER_DUTY_CYCLE : FULL_POWER_DUTY_CYCLE;
  const thrusterAActive = direction === 'FORWARD' || direction === 'LEFT';
  const thrusterBActive = direction === 'FORWARD' || direction === 'RIGHT';

  return [
    createPinCommand(THRUSTER_A_PIN, thrusterAActive, dutyCycle),
    createPinCommand(THRUSTER_B_PIN, thrusterBActive, dutyCycle),
  ];
};
