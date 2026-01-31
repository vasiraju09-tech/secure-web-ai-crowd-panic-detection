
import React, { useRef, useEffect, useState } from 'react';
import { CrowdState } from '../types';

interface MotionAnalyzerProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  onIntensityChange: (intensity: number) => void;
  onStateChange: (state: CrowdState) => void;
}

const MotionAnalyzer: React.FC<MotionAnalyzerProps> = ({ videoRef, onIntensityChange, onStateChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevFrameRef = useRef<ImageData | null>(null);
  const requestRef = useRef<number>();
  
  // currentIntensity is for real-time visualization
  const [currentIntensity, setCurrentIntensity] = useState(0);
  
  // smoothedIntensity is for state classification (slower)
  const smoothedIntensityRef = useRef(0);
  
  // State debouncing
  const pendingStateRef = useRef<CrowdState>(CrowdState.NORMAL);
  const stateCounterRef = useRef(0);
  const STABILITY_THRESHOLD = 60; // Approx 2 seconds at 30fps

  // Thresholds
  const OVERCROWD_THRESHOLD = 15; 
  const DANGER_THRESHOLD = 35;

  const analyze = () => {
    if (!videoRef.current || !canvasRef.current) {
      requestRef.current = requestAnimationFrame(analyze);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (video.paused || video.ended || !ctx) {
      requestRef.current = requestAnimationFrame(analyze);
      return;
    }

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (prevFrameRef.current) {
      let diff = 0;
      const data = currentFrame.data;
      const prevData = prevFrameRef.current.data;

      // Sample pixels for performance
      for (let i = 0; i < data.length; i += 16) {
        const rDiff = Math.abs(data[i] - prevData[i]);
        const gDiff = Math.abs(data[i + 1] - prevData[i + 1]);
        const bDiff = Math.abs(data[i + 2] - prevData[i + 2]);
        
        if (rDiff + gDiff + bDiff > 40) {
          diff++;
        }
      }

      const rawIntensity = (diff / (data.length / 16)) * 100;
      
      // Update visualized intensity (responsive)
      setCurrentIntensity(prev => (prev * 0.7) + (rawIntensity * 0.3));
      
      // Update internal smoothed intensity for state logic (much slower)
      smoothedIntensityRef.current = (smoothedIntensityRef.current * 0.95) + (rawIntensity * 0.05);

      // Determine target state based on smoothed intensity
      let targetState = CrowdState.NORMAL;
      if (smoothedIntensityRef.current > DANGER_THRESHOLD) {
        targetState = CrowdState.DANGER;
      } else if (smoothedIntensityRef.current > OVERCROWD_THRESHOLD) {
        targetState = CrowdState.OVERCROWDED;
      }

      // Handle state transition with debouncing/stability counter
      if (targetState === pendingStateRef.current) {
        stateCounterRef.current++;
        if (stateCounterRef.current >= STABILITY_THRESHOLD) {
          onStateChange(targetState);
        }
      } else {
        pendingStateRef.current = targetState;
        stateCounterRef.current = 0;
      }
    }

    prevFrameRef.current = currentFrame;
    requestRef.current = requestAnimationFrame(analyze);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(analyze);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  useEffect(() => {
    onIntensityChange(currentIntensity);
  }, [currentIntensity, onIntensityChange]);

  return <canvas ref={canvasRef} className="hidden" />;
};

export default MotionAnalyzer;
