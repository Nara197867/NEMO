export interface MarineSpecies {
  id: string;
  name: string;
  scientificName: string;
  category: 'fish' | 'turtle' | 'mammal' | 'invertebrate' | 'coral';
  description: string;
  habitat: string;
  size: string;
  behavior: string;
  funFact: string;
  foundIn: string[];
}

export interface GalleryItem {
  id: string;
  userId: string;
  imageUrl: string;
  timestamp: any;
  description?: string;
  temperature: number;
}

export interface SensorData {
  temperature: number;
  battery: number;
  depth: number;
}

export type MotionDirection = 'FORWARD' | 'LEFT' | 'RIGHT' | 'NEUTRAL';

export interface ThrusterCommand {
  pin: number;
  state: 'ON' | 'OFF';
  dutyCycle: number;
}
