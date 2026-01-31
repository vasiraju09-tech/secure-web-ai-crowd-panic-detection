
export enum CrowdState {
  NORMAL = 'NORMAL',
  OVERCROWDED = 'OVERCROWDED',
  DANGER = 'DANGER'
}

export interface MotionDataPoint {
  time: string;
  intensity: number;
}

export interface AnalysisResult {
  objects: string[];
  situation: string;
  recommendation: string;
}
