
import React from 'react';
import { 
  Box, 
  MousePointer2, 
  Move, 
  RotateCw, 
  Hand, 
  Layers, 
  Play, 
  Grid3X3,
  Monitor,
  Mouse,
  Fingerprint,
  Info
} from 'lucide-react';
import { EditorState } from '../types';

interface Props {
  state: EditorState;
  onToolChange: (tool: any) => void;
}

const EditorUI: React.FC<Props> = ({ state, onToolChange }) => {
  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col select-none">
      {/* Top Navigation */}
      <div className="h-8 bg-[#252525] border-b border-[#111] flex items-center px-4 text-xs space-x-4 pointer-events-auto">
        <span className="font-bold text-blue-400 italic tracking-widest">KII-ENGINE_v4.2</span>
        <span className="hover:text-white cursor-pointer opacity-70">Workspace</span>
        <span className="hover:text-white cursor-pointer opacity-70">Simulation</span>
        <span className="hover:text-white cursor-pointer opacity-70">Rigging</span>
        <div className="flex-grow"></div>
        <div className="flex items-center space-x-4 text-slate-400 mr-4">
           <div className="flex items-center space-x-1 text-blue-300">
             <Mouse size={12} />
             <span className="text-[10px]">LMB: Orbit | Scroll: Zoom</span>
           </div>
        </div>
        <Monitor size={12} className="text-slate-600" />
      </div>

      <div className="flex-grow flex overflow-hidden">
        {/* Left Toolbar */}
        <div className="w-12 bg-[#2a2a2a] border-r border-[#111] flex flex-col items-center py-4 space-y-4 pointer-events-auto">
          <ToolbarItem icon={<MousePointer2 size={18} />} active={state.activeTool === 'Select'} onClick={() => onToolChange('Select')} />
          <ToolbarItem icon={<Move size={18} />} active={state.activeTool === 'Move'} onClick={() => onToolChange('Move')} />
          <ToolbarItem icon={<RotateCw size={18} />} active={state.activeTool === 'Rotate'} onClick={() => onToolChange('Rotate')} />
          <ToolbarItem icon={<Hand size={18} />} active={state.activeTool === 'Pet'} onClick={() => onToolChange('Pet')} />
        </div>

        {/* Viewport HUD */}
        <div className="flex-grow relative overflow-hidden">
          <div className="absolute top-6 left-6 text-xs text-slate-500 font-mono space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-1 h-3 bg-blue-500"></div>
              <p className="text-blue-400 font-bold uppercase tracking-tighter">Instance: Siamese_Cat_Kii</p>
            </div>
            <div className="pl-3 border-l border-slate-700 ml-[2px] mt-2 space-y-1">
              <p>State: <span className="text-white opacity-80">{state.isTracking ? 'TRACKING' : 'IDLE'}</span></p>
              <p>Mood: <span className={`font-bold transition-colors ${
                state.catMood === 'Happy' ? 'text-green-400' : 
                state.catMood === 'Hungry' ? 'text-orange-400' : 
                state.catMood === 'Playful' ? 'text-blue-400' : 
                'text-slate-400'
              }`}>{state.catMood.toUpperCase()}</span></p>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-64 bg-[#2a2a2a] border-l border-[#111] flex flex-col pointer-events-auto overflow-y-auto shadow-2xl">
          {/* Identity Card Component */}
          <div className="m-3 p-4 bg-gradient-to-br from-[#333] to-[#222] border border-[#444] rounded-xl shadow-inner relative overflow-hidden">
            <div className="absolute -right-4 -top-4 opacity-5 rotate-12">
              <Fingerprint size={80} />
            </div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-500/30 text-xl">
                🐱
              </div>
              <div>
                <h3 className="text-white font-black text-sm tracking-widest uppercase">Kii</h3>
                <p className="text-[9px] text-slate-500 font-mono">SEAL POINT SIAMESE</p>
              </div>
            </div>
            <div className="space-y-2 text-[9px] font-mono text-slate-400 border-t border-white/5 pt-2">
              <div className="flex justify-between"><span>NAME</span> <span className="text-blue-300">KII</span></div>
              <div className="flex justify-between"><span>BREED</span> <span className="text-blue-300">SIAMESE</span></div>
              <div className="flex justify-between"><span>ID NO.</span> <span className="text-blue-300">#KII-2025-01</span></div>
              <div className="flex justify-between"><span>STATUS</span> <span className="text-green-500">OPTIMAL</span></div>
            </div>
          </div>

          <div className="p-3 bg-[#222] border-y border-[#111] flex items-center justify-between text-[10px] uppercase font-bold text-slate-500">
            <span className="flex items-center"><Layers size={14} className="mr-2"/> Scene Inspector</span>
          </div>
          <div className="p-2 space-y-1">
            <HierarchyItem label="World_Origin" icon={<Grid3X3 size={12} />} />
            <HierarchyItem label="  Kii_Rig_Main" icon={<Box size={12} />} active />
            <HierarchyItem label="    Mesh_Body" icon={<Box size={12} />} />
            <HierarchyItem label="    Mesh_Blue_Eyes" icon={<Box size={12} />} />
          </div>

          <div className="mt-2 p-3 bg-[#222] border-y border-[#111] text-[10px] uppercase font-bold text-slate-500 flex justify-between items-center">
            <span>Object Properties</span>
            <Info size={12} />
          </div>
          <div className="p-4 space-y-6">
            <PropertyField label="Transform" values={['0.0', '0.0', '0.0']} />
            
            <div className="pt-2 border-t border-[#333]">
              <label className="text-slate-500 block mb-3 uppercase text-[9px] tracking-widest">Real-time Metrics</label>
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-[#1a1a1a] p-3 rounded-lg border border-[#333] group hover:border-blue-500/30 transition-colors">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-[9px] text-slate-500 uppercase">Emotional Value</p>
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                  </div>
                  <p className="text-2xl text-white font-mono tracking-tighter">{state.petCount.toString().padStart(3, '0')}</p>
                </div>
                
                <div className="bg-[#1a1a1a] p-3 rounded-lg border border-[#333]">
                  <p className="text-[9px] text-slate-500 uppercase mb-1">Current Mood</p>
                  <p className={`text-xs font-bold uppercase ${
                    state.catMood === 'Happy' ? 'text-green-400' : 'text-blue-400'
                  }`}>{state.catMood}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Status Bar */}
      <div className="h-6 bg-[#1e1e1e] border-t border-[#111] flex items-center px-4 text-[10px] text-slate-600 justify-between pointer-events-auto uppercase tracking-widest">
        <div className="flex items-center space-x-6">
          <span className="flex items-center"><span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span> System Ready</span>
          <span className="opacity-50">Memory: 24.5MB</span>
          <span className="opacity-50">FPS: 60.0</span>
        </div>
        <div className="flex items-center space-x-4 font-bold text-blue-500/80">
          <Play size={10} className="mr-1 fill-blue-500/80" />
          <span>Interactive Render Mode</span>
        </div>
      </div>
    </div>
  );
};

const ToolbarItem = ({ icon, active = false, onClick }: { icon: React.ReactNode, active?: boolean, onClick?: () => void }) => (
  <div onClick={onClick} className={`p-2 rounded cursor-pointer transition-all ${active ? 'bg-blue-600 text-white shadow-lg scale-110' : 'text-slate-500 hover:text-white hover:bg-slate-700'}`}>
    {icon}
  </div>
);

const HierarchyItem = ({ label, icon, active = false }: { label: string, icon: React.ReactNode, active?: boolean }) => (
  <div className={`flex items-center px-2 py-1 rounded text-[11px] space-x-2 cursor-pointer ${active ? 'bg-blue-500/20 text-blue-400 border-l-2 border-blue-500' : 'text-slate-400 hover:bg-slate-800'}`}>
    {icon}
    <span className="whitespace-pre">{label}</span>
  </div>
);

const PropertyField = ({ label, values }: { label: string, values: string[] }) => (
  <div>
    <p className="text-slate-500 mb-2 uppercase text-[9px] tracking-widest">{label}</p>
    <div className="grid grid-cols-3 gap-1">
      {['X', 'Y', 'Z'].map((axis, i) => (
        <div key={axis} className="flex bg-[#111] border border-[#222] rounded overflow-hidden">
          <span className={`px-1.5 flex items-center justify-center text-[9px] font-bold border-r border-[#222] ${axis === 'X' ? 'text-red-500/80' : axis === 'Y' ? 'text-green-500/80' : 'text-blue-500/80'}`}>{axis}</span>
          <input type="text" readOnly value={values[i]} className="w-full bg-transparent border-none text-center py-1 text-slate-500 pointer-events-none text-[10px]" />
        </div>
      ))}
    </div>
  </div>
);

export default EditorUI;
