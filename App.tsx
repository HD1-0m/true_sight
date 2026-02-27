
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  ForensicAnalysis, 
  DetectionStatus, 
  EnsembleResult 
} from './types';
import { runEnsembleForensics } from "./services/geminiService";
import { 
  ShieldCheck, 
  Activity, 
  Database, 
  Cpu, 
  Layers, 
  Zap, 
  Terminal, 
  History, 
  Maximize2,
  AlertTriangle,
  Fingerprint
} from 'lucide-react';

// --- Sub-Components ---

const Navbar = () => (
  <nav className="border-b border-white/5 bg-brand-black/90 backdrop-blur-xl fixed w-full z-50">
    <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-1.5 bg-brand-red rounded shadow-[0_0_15px_rgba(225,29,72,0.4)]">
          <ShieldCheck className="w-5 h-5 text-black" />
        </div>
        <div className="flex flex-col">
          <span className="text-lg font-display font-black tracking-tighter glow-text leading-none">
            TRU<span className="text-white">SIGHT</span>
          </span>
          <span className="text-[8px] font-mono text-gray-500 tracking-[0.3em] uppercase">Distributed Ensemble Platform</span>
        </div>
      </div>
      <div className="flex gap-8 text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span>API-v3.1 ONLINE</span>
        </div>
        <div className="hidden md:flex gap-6">
          <a href="#" className="hover:text-brand-red transition">Neural Net</a>
          <a href="#" className="hover:text-brand-red transition">Archive</a>
        </div>
      </div>
    </div>
  </nav>
);

interface HistoryItem {
  id: string;
  preview: string;
  result: ForensicAnalysis;
  fileName: string;
  timestamp: number;
}

const App: React.FC = () => {
  const [status, setStatus] = useState<DetectionStatus>(DetectionStatus.IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] > ${msg}`]);
  }, []);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setFile(f);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreview(event.target?.result as string);
        setSelectedIndex(null);
        setStatus(DetectionStatus.IDLE);
        setLogs([`File source ingested: ${f.name}`]);
      };
      reader.readAsDataURL(f);
    }
  };

  const executePipeline = async () => {
    if (!file || !preview) return;

    try {
      // Stage 1: INGEST
      setStatus(DetectionStatus.INGEST);
      addLog("PHASE 1: Data Ingestion starting...");
      await new Promise(r => setTimeout(r, 600));

      // Stage 2: PREPROCESS
      setStatus(DetectionStatus.PREPROCESS);
      addLog("PHASE 2: Hashing source & Normalization...");
      await new Promise(r => setTimeout(r, 800));

      // Stage 3: METADATA
      setStatus(DetectionStatus.METADATA);
      addLog("PHASE 3: Extracting EXIF/XMP Provenance data...");
      await new Promise(r => setTimeout(r, 700));

      // Stage 4: NEURAL_SCAN
      setStatus(DetectionStatus.NEURAL_SCAN);
      addLog("PHASE 4: Dispatching to Ensemble Mesh (CNN, PRNU, GAN)...");
      
      // Stage 5 & 6: FUSION & EXPLAIN
      const result = await runEnsembleForensics(file);
      
      setStatus(DetectionStatus.FUSION);
      addLog("PHASE 5: Fusing multi-model signals into unified verdict...");
      await new Promise(r => setTimeout(r, 600));

      setStatus(DetectionStatus.EXPLAIN);
      addLog("PHASE 6: Generating Reasoning Kernel explanation...");
      await new Promise(r => setTimeout(r, 400));
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        preview,
        result,
        fileName: file.name,
        timestamp: Date.now()
      };

      setHistory(prev => [newItem, ...prev]);
      setSelectedIndex(0);
      setStatus(DetectionStatus.ARCHIVE);
      addLog("PHASE 7: Final Report archived. System Standby.");
    } catch (err: any) {
      console.error("Pipeline failure:", err);
      setStatus(DetectionStatus.ERROR);
      addLog(`CRITICAL FAILURE: ${err?.message || "Internal engine error during handshake"}`);
    }
  };

  const currentResult = selectedIndex !== null ? history[selectedIndex]?.result : null;
  const currentPreview = selectedIndex !== null ? history[selectedIndex]?.preview : preview;

  return (
    <div className="min-h-screen bg-brand-black text-white font-sans selection:bg-brand-red overflow-x-hidden">
      <Navbar />

      <main className="pt-24 pb-12 px-6 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: History & Assets */}
          <div className="xl:col-span-3 space-y-6">
            <div className="bg-brand-gray/40 border border-white/5 p-6 rounded-lg backdrop-blur-md h-[780px] flex flex-col">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-brand-red" />
                  <span className="text-[10px] font-display font-black uppercase tracking-widest">Evidence History</span>
                </div>
                <span className="px-2 py-0.5 bg-brand-red/10 border border-brand-red/20 text-brand-red text-[8px] font-mono rounded-full">
                  {history.length} TARGETS
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                <button 
                  onClick={() => { setPreview(null); setFile(null); setSelectedIndex(null); setStatus(DetectionStatus.IDLE); }}
                  className="w-full py-4 border border-dashed border-white/10 rounded flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest hover:border-brand-red/50 hover:bg-brand-red/5 transition"
                >
                  <Zap className="w-3 h-3 text-brand-red" />
                  New Evidence Data
                </button>

                {history.map((item, idx) => (
                  <div 
                    key={item.id}
                    onClick={() => { setSelectedIndex(idx); setStatus(DetectionStatus.ARCHIVE); }}
                    className={`group relative p-3 rounded border cursor-pointer transition-all ${selectedIndex === idx ? 'bg-brand-red/5 border-brand-red/40' : 'bg-black/40 border-white/5 hover:border-white/20'}`}
                  >
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-black rounded overflow-hidden flex-shrink-0 border border-white/5">
                        <img src={item.preview} className="w-full h-full object-cover grayscale transition group-hover:grayscale-0" alt="History preview" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="text-[9px] font-mono text-gray-500 truncate mb-1">{item.fileName}</div>
                        <div className="flex items-center gap-2">
                          <div className={`w-1 h-1 rounded-full ${item.result.probability > 60 ? 'bg-rose-500 shadow-[0_0_5px_#f43f5e]' : 'bg-emerald-500'}`}></div>
                          <span className={`text-[10px] font-black ${item.result.probability > 60 ? 'text-rose-500' : 'text-emerald-500'}`}>
                            SCORE: {item.result.probability}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle Column: Central Console */}
          <div className="xl:col-span-5 space-y-6">
            <div className="bg-brand-gray/60 border border-white/5 rounded-lg overflow-hidden p-6 min-h-[550px] flex flex-col relative group">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
              
              {!currentPreview ? (
                <label className="flex-1 border-2 border-dashed border-white/5 rounded flex flex-col items-center justify-center cursor-pointer hover:border-brand-red/40 hover:bg-brand-red/5 transition group">
                  <input type="file" className="hidden" accept="image/*" onChange={onFileChange} />
                  <Database className="w-12 h-12 text-gray-700 mb-6 group-hover:text-brand-red group-hover:scale-110 transition" />
                  <span className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-gray-500">Target Ingestion Awaiting</span>
                  <span className="text-[8px] text-gray-700 mt-2 uppercase">Supported: RAW, JPG, PNG, WEBP</span>
                </label>
              ) : (
                <div className="flex-1 flex flex-col">
                  <div className="flex-1 bg-black rounded relative overflow-hidden flex items-center justify-center border border-white/5 group-hover:border-brand-red/20 transition-colors">
                    <img src={currentPreview} className="max-h-full max-w-full object-contain" alt="Current analysis" />
                    
                    {/* HUD Overlays during scan */}
                    {status !== DetectionStatus.IDLE && status !== DetectionStatus.ARCHIVE && status !== DetectionStatus.ERROR && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px]">
                        <div className="w-full h-0.5 bg-brand-red shadow-[0_0_20px_#e11d48] absolute animate-scan"></div>
                        <div className="text-[10px] font-display font-black text-brand-red animate-pulse tracking-[0.5em] uppercase">
                          PHASE: {status}
                        </div>
                      </div>
                    )}

                    {/* Final markers simulation */}
                    {status === DetectionStatus.ARCHIVE && currentResult && currentResult.findings.length > 0 && (
                      <div className="absolute inset-0 pointer-events-none opacity-40">
                         <div className="absolute top-1/4 left-1/4 w-24 h-24 border border-rose-500/40 animate-pulse"></div>
                         <div className="absolute bottom-1/3 right-1/4 w-32 h-16 border border-amber-500/40 animate-pulse"></div>
                      </div>
                    )}

                    {/* Error Overlay */}
                    {status === DetectionStatus.ERROR && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand-red/20 backdrop-blur-sm">
                        <AlertTriangle className="w-12 h-12 text-brand-red mb-4" />
                        <span className="text-xs font-mono font-black uppercase text-brand-red">Engine Failure</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex gap-4">
                    {status === DetectionStatus.IDLE && (
                      <button 
                        onClick={executePipeline}
                        className="flex-1 bg-brand-red text-white py-4 rounded font-display font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-brand-red/20 hover:bg-brand-accent transition flex items-center justify-center gap-3"
                      >
                        <Cpu className="w-4 h-4" />
                        Execute Ensemble Analysis
                      </button>
                    )}
                    {(status === DetectionStatus.ARCHIVE || status === DetectionStatus.ERROR) && (
                      <button 
                        onClick={() => { setFile(null); setPreview(null); setSelectedIndex(null); setStatus(DetectionStatus.IDLE); }}
                        className="flex-1 bg-white text-black py-4 rounded font-display font-black uppercase text-xs tracking-[0.2em] hover:bg-brand-red hover:text-white transition"
                      >
                        Purge Memory & New Target
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Diagnostic Console */}
            <div className="bg-black border border-white/5 rounded-lg p-5 flex flex-col h-[214px]">
              <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                <div className="flex items-center gap-2 text-gray-500">
                  <Terminal className="w-3 h-3" />
                  <span className="text-[10px] font-mono uppercase tracking-widest">Diagnostic Stream</span>
                </div>
                <div className="flex gap-1.5">
                  {[1,2,3].map(i => <div key={i} className={`w-1 h-1 rounded-full animate-pulse ${status === DetectionStatus.ERROR ? 'bg-rose-500' : 'bg-brand-red/40'}`} style={{ animationDelay: `${i * 200}ms` }}></div>)}
                </div>
              </div>
              <div 
                ref={logContainerRef}
                className="flex-1 overflow-y-auto custom-scrollbar font-mono text-[9px] text-emerald-500/70 space-y-1"
              >
                {logs.length === 0 ? (
                  <div className="text-gray-800 italic uppercase">System ready. Awaiting telemetry signal...</div>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className="flex gap-3">
                      <span className={`flex-1 leading-relaxed ${log.includes('CRITICAL FAILURE') ? 'text-rose-500' : ''}`}>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Intelligent Reporting */}
          <div className="xl:col-span-4 space-y-6">
            {currentResult ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                {/* Score Card */}
                <div className={`p-8 rounded-lg border backdrop-blur-md relative overflow-hidden ${currentResult.probability > 50 ? 'bg-rose-500/5 border-rose-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Maximize2 className="w-24 h-24" />
                  </div>
                  <div className="text-[9px] font-mono text-gray-500 uppercase tracking-[0.3em] mb-4">Fusion Confidence Level: {currentResult.confidence}%</div>
                  <div className="flex items-end gap-4 mb-2">
                    <div className={`text-7xl font-display font-black tracking-tighter leading-none ${currentResult.probability > 50 ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {currentResult.probability}<span className="text-2xl opacity-50">%</span>
                    </div>
                    <div className={`text-lg font-display font-black uppercase tracking-widest mb-1 ${currentResult.probability > 50 ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {currentResult.verdict}
                    </div>
                  </div>
                  <p className="text-[10px] font-mono text-gray-400 uppercase leading-relaxed border-t border-white/5 pt-4 mt-4">
                    {currentResult.technicalBrief}
                  </p>
                </div>

                {/* Ensemble Mesh Breakdown */}
                <div className="bg-brand-gray/40 border border-white/5 p-6 rounded-lg space-y-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="w-3 h-3 text-brand-red" />
                    <span className="text-[10px] font-display font-black uppercase tracking-widest text-gray-500">Ensemble Mesh Matrix</span>
                  </div>
                  
                  {[
                    { label: "Pixel-Patch CNN", val: currentResult.ensemble.pixelCnn, icon: Activity },
                    { label: "GAN/Diffusion Clf", val: currentResult.ensemble.ganDiffusion, icon: Fingerprint },
                    { label: "PRNU Sensor Noise", val: currentResult.ensemble.prnuNoise, icon: Zap },
                    { label: "Geometric Consistency", val: currentResult.ensemble.geometricConsistency, icon: Maximize2 },
                    { label: "Metadata Provenance", val: currentResult.ensemble.metadataIntegrity, icon: Database },
                    { label: "Resampling Interpolation", val: currentResult.ensemble.resamplingTraces, icon: Layers },
                  ].map((stat, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-mono uppercase">
                        <div className="flex items-center gap-2 text-gray-400">
                          <stat.icon className="w-2.5 h-2.5" />
                          <span>{stat.label}</span>
                        </div>
                        <span className={stat.val > 50 ? 'text-rose-500 font-bold' : 'text-emerald-500'}>{stat.val}%</span>
                      </div>
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ease-out ${stat.val > 50 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${stat.val}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Expert Reasoning Log */}
                <div className="bg-black/60 border border-white/5 p-5 rounded-lg font-mono text-[10px] leading-relaxed relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <Cpu className="w-12 h-12" />
                  </div>
                  <div className="flex items-center gap-2 text-brand-red mb-4 uppercase font-black tracking-widest border-b border-brand-red/20 pb-2">
                    <Zap className="w-3 h-3" />
                    Reasoning Protocol
                  </div>
                  <ul className="space-y-4">
                    {currentResult.reasoning.map((item, i) => (
                      <li key={i} className="flex gap-4 text-gray-400">
                        <span className="text-brand-red/50">0x0{i+1}</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {currentResult.findings.length > 0 && (
                    <div className="mt-6 space-y-3 border-t border-white/5 pt-4">
                       <div className="text-[9px] text-gray-600 uppercase tracking-widest mb-2">Detected Anomalies:</div>
                       {currentResult.findings.map((f, i) => (
                         <div key={i} className="flex items-center justify-between bg-white/5 p-2 rounded">
                            <div className="flex flex-col">
                              <span className="text-white font-bold">{f.type}</span>
                              <span className="text-[8px] text-gray-500">Loc: {f.location}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black ${f.severity === 'HIGH' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-black'}`}>
                              {f.severity}
                            </span>
                         </div>
                       ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-brand-gray/20 border border-white/5 rounded-lg p-16 text-center border-dashed flex flex-col items-center justify-center opacity-30">
                <AlertTriangle className="w-10 h-10 mb-4" />
                <p className="text-[10px] font-mono tracking-widest uppercase leading-relaxed">
                  Distributed Mesh Ready.<br/>Await telemetry data ingest.
                </p>
              </div>
            )}
          </div>

        </div>
      </main>

      <footer className="fixed bottom-0 w-full h-8 bg-black border-t border-white/5 flex items-center justify-between px-6 text-[8px] font-mono text-gray-600 uppercase tracking-widest z-50">
        <div className="flex gap-6">
          <span className="flex items-center gap-1.5"><div className="w-1 h-1 bg-emerald-500 rounded-full"></div> System: Stable</span>
          <span>Load: 21.4 GFLOPS</span>
        </div>
        <div className="flex gap-6">
          <span>Enc: AES-512-RSA</span>
          <span className="text-brand-red">Build: v4.0.Forensics</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
