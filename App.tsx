
import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { EditorState, HandData, GestureType } from './types';
import EditorUI from './components/EditorUI';
import HandTrackingService from './components/HandTrackingService';
import { LowPolyCat } from './components/CatModel';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const catRef = useRef<LowPolyCat | null>(null);
  const handMeshRef = useRef<THREE.Mesh | null>(null);
  
  const currentGestureRef = useRef<GestureType>('None');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [bubblePos, setBubblePos] = useState({ x: 0, y: 0, visible: false });
  const [editorState, setEditorState] = useState<EditorState>({
    isTracking: false,
    petCount: 0, // Now used as Emotional Value
    catMood: 'Sleepy',
    activeTool: 'Pet',
    currentGesture: 'None'
  });

  const [hintText, setHintText] = useState("💤");
  const lastPetTime = useRef<number>(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(4, 3, 6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1, 0);
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 10, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const grid = new THREE.GridHelper(20, 40, 0x333333, 0x222222);
    scene.add(grid);

    const cat = new LowPolyCat();
    scene.add(cat.group);
    catRef.current = cat;

    const handGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const handMat = new THREE.MeshStandardMaterial({ 
      color: 0x00ff00, emissive: 0x004400, transparent: true, opacity: 0.5 
    });
    const handMesh = new THREE.Mesh(handGeo, handMat);
    handMesh.visible = false;
    scene.add(handMesh);
    handMeshRef.current = handMesh;

    const headWorldPos = new THREE.Vector3();
    let animationFrameId: number;

    const animate = (time: number) => {
      const t = time * 0.001;
      controls.update();
      
      if (catRef.current) {
        catRef.current.update(
          currentGestureRef.current, 
          handMesh.visible ? handMesh.position : null, 
          t
        );

        catRef.current.head.getWorldPosition(headWorldPos);
        headWorldPos.y += 0.8;
        headWorldPos.project(camera);
        
        const x = (headWorldPos.x * 0.5 + 0.5) * window.innerWidth;
        const y = (headWorldPos.y * -0.5 + 0.5) * window.innerHeight;
        
        setBubblePos({ x, y, visible: headWorldPos.z < 1 });
      }
      
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate(0);

    const handleResize = () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const handleHandUpdate = useCallback((data: HandData | null) => {
    if (!data) {
      if (editorState.isTracking) {
        setEditorState(prev => ({ ...prev, isTracking: false, currentGesture: 'None', catMood: 'Sleepy' }));
        currentGestureRef.current = 'None';
      }
      if (handMeshRef.current) handMeshRef.current.visible = false;
      return;
    }

    currentGestureRef.current = data.gesture;

    setEditorState(prev => {
      let newMood = prev.catMood;
      if (data.gesture === 'Open') newMood = 'Happy';
      else if (data.gesture === 'Fist') newMood = 'Hungry';
      else if (data.gesture === 'Point') newMood = 'Playful';
      else newMood = 'Sleepy';

      if (prev.currentGesture === data.gesture && prev.isTracking && prev.catMood === newMood) return prev;
      return { ...prev, isTracking: true, currentGesture: data.gesture, catMood: newMood };
    });

    if (handMeshRef.current && cameraRef.current) {
      handMeshRef.current.visible = true;
      const vec = new THREE.Vector3(data.handX, data.handY, 0.5);
      vec.unproject(cameraRef.current);
      const dir = vec.sub(cameraRef.current.position).normalize();
      const pos = cameraRef.current.position.clone().add(dir.multiplyScalar(7));
      handMeshRef.current.position.set(pos.x, Math.max(0.1, pos.y), pos.z);

      const mat = handMeshRef.current.material as THREE.MeshStandardMaterial;
      if (data.gesture === 'Fist') mat.color.set(0xff4444);
      else if (data.gesture === 'Point') mat.color.set(0x4444ff);
      else mat.color.set(0x44ff44);

      if (data.gesture !== 'None') {
        const now = Date.now();
        if (now - lastPetTime.current > 1500) {
          setEditorState(prev => ({ ...prev, petCount: prev.petCount + 1 }));
          lastPetTime.current = now;
        }
      }
    }
  }, [editorState.isTracking]);

  useEffect(() => {
    // Including 💤 as a major idle state hint
    const hints = ["💤", "Give me a treat? (Fist)", "Pet me? (Open Palm)", "Play with me? (Point)", "My name is Kii", "💤"];
    const interval = setInterval(() => {
      if (!editorState.isTracking) {
        setHintText(hints[Math.floor(Math.random() * hints.length)]);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [editorState.isTracking]);

  return (
    <div className="relative w-full h-screen bg-[#1a1a1a] overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 z-0" />
      <EditorUI state={editorState} onToolChange={(tool) => setEditorState(p => ({...p, activeTool: tool}))} />
      <HandTrackingService onHandUpdate={handleHandUpdate} onCameraReady={() => setIsCameraActive(true)} />
      
      {!isCameraActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a] z-50 text-white font-mono uppercase tracking-[0.3em]">
          <div className="flex flex-col items-center space-y-4">
             <Loader2 size={32} className="animate-spin text-blue-500" />
             <p className="animate-pulse">Loading Asset: Kii.obj</p>
          </div>
        </div>
      )}

      {!editorState.isTracking && isCameraActive && bubblePos.visible && (
        <div 
          className="absolute pointer-events-none z-10 transition-all duration-300 ease-out"
          style={{ 
            left: bubblePos.x, 
            top: bubblePos.y, 
            transform: 'translate(-50%, -100%)' 
          }}
        >
          <div className="bg-white text-slate-900 px-4 py-2 rounded-2xl shadow-2xl relative inline-flex items-center min-w-[80px] justify-center border-2 border-blue-200">
            <span className="font-bold text-sm whitespace-nowrap uppercase tracking-tight">{hintText}</span>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-r-2 border-b-2 border-blue-200" />
          </div>
        </div>
      )}

      {editorState.isTracking && (
        <div className="absolute bottom-40 left-1/2 -translate-x-1/2 pointer-events-none z-20">
          <div className="px-6 py-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-md flex items-center space-x-3">
             <div className={`w-2 h-2 rounded-full animate-pulse ${
               editorState.currentGesture === 'Fist' ? 'bg-red-500' :
               editorState.currentGesture === 'Point' ? 'bg-blue-500' :
               'bg-green-500'
             }`} />
             <span className="text-[10px] font-black text-white/80 uppercase tracking-widest">{editorState.currentGesture} DETECTED</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
