
export type GestureType = 'None' | 'Open' | 'Fist' | 'Point';

export interface HandData {
  landmarks: any;
  gesture: GestureType;
  handX: number;
  handY: number;
}

export interface EditorState {
  isTracking: boolean;
  petCount: number;
  catMood: 'Happy' | 'Playful' | 'Sleepy' | 'Hungry';
  activeTool: 'Select' | 'Move' | 'Rotate' | 'Pet';
  currentGesture: GestureType;
}
