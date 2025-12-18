
import React, { useEffect, useRef, useState } from 'react';
import { HandData, GestureType } from '../types';

interface Props {
  onHandUpdate: (data: HandData | null) => void;
  onCameraReady: () => void;
}

const HandTrackingService: React.FC<Props> = ({ onHandUpdate, onCameraReady }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let hands: any;
    let camera: any;
    let isMounted = true;

    const detectGesture = (landmarks: any): GestureType => {
      // Basic gesture logic based on fingertip vs MCP distance
      const fingerTips = [8, 12, 16, 20];
      const fingerMCPs = [5, 9, 13, 17];
      const wrist = landmarks[0];

      const getDist = (p1: any, p2: any) => Math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2);

      const extended = fingerTips.map((tipIdx, i) => {
        const tip = landmarks[tipIdx];
        const mcp = landmarks[fingerMCPs[i]];
        return getDist(tip, wrist) > getDist(mcp, wrist);
      });

      const extendedCount = extended.filter(v => v).length;
      
      // Fist: No fingers extended
      if (extendedCount === 0) return 'Fist';
      
      // Point: Only index extended
      if (extended[0] && extendedCount === 1) return 'Point';
      
      // Open: All extended
      if (extendedCount >= 3) return 'Open';

      return 'None';
    };

    const loadMediaPipe = async () => {
      try {
        const loadScript = (src: string) => {
          return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.crossOrigin = "anonymous";
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        };

        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');

        const mpHands = (window as any).Hands;
        const mpCamera = (window as any).Camera;

        hands = new mpHands({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });

        hands.onResults((results: any) => {
          if (!isMounted) return;
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const indexTip = landmarks[8];
            const gesture = detectGesture(landmarks);

            onHandUpdate({
              landmarks,
              gesture,
              handX: (indexTip.x - 0.5) * 2,
              handY: -(indexTip.y - 0.5) * 2
            });

            if (canvasRef.current) {
              const ctx = canvasRef.current.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                ctx.fillStyle = gesture === 'Fist' ? '#ef4444' : gesture === 'Point' ? '#3b82f6' : '#22c55e';
                ctx.beginPath();
                ctx.arc(indexTip.x * canvasRef.current.width, indexTip.y * canvasRef.current.height, 8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          } else {
            onHandUpdate(null);
          }
        });

        if (videoRef.current) {
          camera = new mpCamera(videoRef.current, {
            onFrame: async () => {
              if (hands && videoRef.current) await hands.send({ image: videoRef.current });
            },
            width: 640,
            height: 480,
          });
          await camera.start();
          if (isMounted) onCameraReady();
        }
      } catch (err) {
        console.error(err);
        if (isMounted) setError('Camera failure.');
      }
    };

    const cleanup = () => {
      isMounted = false;
      if (camera) camera.stop();
      if (hands) hands.close();
    };

    loadMediaPipe();
    return cleanup;
  }, []);

  return (
    <div className="fixed bottom-10 left-16 z-40">
      <div className="relative rounded-xl border-4 border-[#252525] shadow-2xl w-48 h-36 bg-black overflow-hidden group">
        <video ref={videoRef} className="w-full h-full -scale-x-100 object-cover" autoPlay playsInline muted />
        <canvas ref={canvasRef} width={192} height={144} className="absolute inset-0 w-full h-full -scale-x-100 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 bg-black/50 text-[10px] text-white px-2 py-1 uppercase tracking-tighter font-mono flex items-center space-x-1">
          <span className="text-[#22c55e] animate-pulse">⏺</span>
          <span>RECORDING</span>
        </div>
      </div>
    </div>
  );
};

export default HandTrackingService;
