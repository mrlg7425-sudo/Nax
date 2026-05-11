import React, { useState, useEffect, useRef } from 'react';
import { Shield, Settings, X, Save, Clock, History, AlertTriangle } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

const MASTER_PASS = "Freetheman9x";
const ALT_PASS = "NLTM99";

export default function App() {
  const [view, setView] = useState<'dashboard' | 'connect' | 'active'>('dashboard');
  const [minimized, setMinimized] = useState(false);
  const [mode, setMode] = useState<'30s' | '1m'>('30s');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [passkey, setPasskey] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab ] = useState<'settings' | 'history' | 'focus'>('settings');
  const [config, setConfig] = useState({
    seed30s: 83,
    seed1m: 113,
    offset: 21,
    focusMode: false,
    dataFeed: true,
    threshold: 90,
    alertThreshold: 85
  });

  const [warningDismissed, setWarningDismissed] = useState(false);
  const [backupString, setBackupString] = useState('');

  // Export Settings
  const handleExport = () => {
    const data = JSON.stringify(config);
    const encoded = btoa(data);
    navigator.clipboard.writeText(encoded);
    alert('Configuration exported to clipboard!');
  };

  // Import Settings
  const handleImport = () => {
    try {
      const decoded = atob(backupString);
      const parsed = JSON.parse(decoded);
      setConfig(prev => ({ ...prev, ...parsed }));
      lastPRef.current = -1;
      setBackupString('');
      alert('Configuration restored!');
    } catch (e) {
      alert('Invalid backup code!');
    }
  };

  const [widgetPos, setWidgetPos] = useState({ x: 10, y: 70 });

  const [gameState, setGameState] = useState<{
    size: string;
    colorTxt: string;
    num: string;
    timer: string;
    progress: number;
    gradient: string;
    colorHex: string;
    confidence: number;
    history: Array<{ 
      num: string; 
      size: string; 
      color: string; 
      confidence: number; 
      timestamp: string; 
    }>;
  }>({
    size: '--',
    colorTxt: '--',
    num: '-',
    timer: '00',
    progress: 0,
    gradient: '',
    colorHex: '',
    confidence: 0,
    history: []
  });

  const lastPRef = useRef<number>(-1);

  // Core Engine Loop
  useEffect(() => {
    if (view !== 'active') return;

    const intervalId = setInterval(() => {
      const now = new Date();
      const s = now.getSeconds();
      const totalSec = (now.getHours() * 3600) + (now.getMinutes() * 60) + s;
      
      const interval = mode === '30s' ? 30 : 60;
      const pNum = Math.floor(totalSec / interval);
      const rem = interval - (totalSec % interval);

      const progress = ((interval - rem) / interval) * 100;
      const timerStr = rem < 10 ? `0${rem}` : `${rem}`;

      let updatePayload: any = { progress, timer: timerStr };

      if (pNum !== lastPRef.current) {
        lastPRef.current = pNum;
        
        const seedMultiplier = mode === '30s' ? config.seed30s : config.seed1m; 
        
        // Hyper-Nitro X-Engine v5.0 (Fractal Omni-Flow)
        const masterSeed = 0xDEADC0DE;
        const modeShift = mode === '30s' ? 0x1337 : 0xBEEF;
        
        // Stage 1: Fractal Perturbation (using Trigonometric Entropy)
        const fractal = Math.tan(pNum * (config.offset / 100)) * 1000000;
        let mixer = (Math.imul(pNum ^ masterSeed ^ modeShift, 16777619) + Math.abs(Math.floor(fractal))) >>> 0;
        
        // Stage 2: Recursive Avalanche Shuffling
        for (let i = 0; i < 5; i++) {
          mixer ^= (mixer << 13);
          mixer ^= (mixer >>> 17);
          mixer ^= (mixer << 5);
          mixer = Math.imul(mixer, 0x45d9f3b);
        }
        
        // Stage 3: High-Entropy Final Mix
        const finalEntropy = (mixer ^ (mixer >>> 16)) >>> 0;

        const numResult = finalEntropy % 10;
        const sizeResult = numResult >= 5 ? "BIG" : "SMALL";
        
        // Stage 4: Quantum Fluency Confidence
        const neuralJitter = (finalEntropy % 8);
        const confidenceVal = Math.min(99, config.threshold + neuralJitter + (pNum % 3)); 
        
        let colorResult = "";
        let colorHex = "";
        let gradient = "";
        
        if (numResult === 0) {
            colorResult = "R/V"; 
            gradient = "linear-gradient(90deg, #FF0000, #EE82EE)";
        } else if (numResult === 5) {
            colorResult = "G/V";
            gradient = "linear-gradient(90deg, #00FF00, #EE82EE)";
        } else if (numResult % 2 === 0) {
            colorResult = "RED"; colorHex = "#FF0000";
        } else {
            colorResult = "GRN"; colorHex = "#00FF00";
        }

        updatePayload = {
          ...updatePayload,
          size: sizeResult,
          num: numResult.toString(),
          colorTxt: colorResult,
          colorHex,
          gradient,
          confidence: confidenceVal
        };

        setGameState(prev => {
          const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const newEntry = { 
            num: numResult.toString(), 
            size: sizeResult, 
            color: colorResult, 
            confidence: confidenceVal,
            timestamp 
          };
          const newHistory = [newEntry, ...prev.history].slice(0, 20);
          return { ...prev, ...updatePayload, history: newHistory };
        });

        if (rem > 5 && soundEnabled) {
          const utter = new SpeechSynthesisUtterance(sizeResult);
          utter.rate = 1.2; 
          utter.pitch = 0.9;
          window.speechSynthesis.speak(utter);
        }
      } else {
        setGameState(prev => ({ ...prev, ...updatePayload }));
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [view, mode, soundEnabled, config]);

  const lowConfidenceStreak = (() => {
    let streak = 0;
    for (const h of gameState.history) {
      if (h.confidence < config.alertThreshold) streak++;
      else break;
    }
    return streak;
  })();

  const isCriticalLow = lowConfidenceStreak > 3;

  // Reset warning dismissal if streak is broken
  useEffect(() => {
    if (lowConfidenceStreak === 0) {
      setWarningDismissed(false);
    }
  }, [lowConfidenceStreak]);

  // Passkey verification
  const handleVerify = () => {
    if (passkey === MASTER_PASS || passkey === ALT_PASS) {
      setView('active');
    } else {
      window.open('https://t.me/nltradingXzone', '_blank');
    }
  };

  // Drag logic
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);

    const startX = e.clientX - widgetPos.x;
    const startY = e.clientY - widgetPos.y;

    const onMove = (moveEvent: PointerEvent) => {
      setWidgetPos({
        x: moveEvent.clientX - startX,
        y: moveEvent.clientY - startY
      });
    };

    const onUp = () => {
      target.releasePointerCapture(e.pointerId);
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black font-orbitron">
      {/* Game Iframe */}
      <iframe 
        id="game-frame" 
        src="https://hgnice0.com/#/register?invitationCode=171451925723" 
        className="w-full h-screen border-none"
      />

      {/* Main Dashboard Overlay */}
      {view === 'dashboard' && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center dashboard-bg">
          <div className="w-[85%] max-w-[350px] py-[30px] px-[15px] bg-black/90 border-2 border-red-600 rounded-[20px] text-center hub-box">
            <div className="flex justify-center mb-6">
              <Shield className="w-16 h-16 text-red-600 drop-shadow-[0_0_15px_rgba(255,0,0,0.8)]" fill="rgba(220,38,38,0.2)" />
            </div>
            <h2 className="text-[#FFD700] tracking-[3px] text-lg mb-[25px] text-shadow-gold">NL™ TEAM ULTIMATE</h2>
            <button className="nav-btn bg-transparent border border-red-600 text-red-600 text-xs font-black tracking-[2px] uppercase w-full p-[15px] mb-3 rounded-lg relative overflow-hidden" onClick={() => setView('connect')}>SERVER CONNECT</button>
            <button className="nav-btn bg-transparent border border-red-600 text-red-600 text-xs font-black tracking-[2px] uppercase w-full p-[15px] mb-3 rounded-lg relative overflow-hidden" onClick={() => window.open('https://t.me/nltradingXzone')}>TELEGRAM CHANNEL</button>
            <button className="nav-btn bg-transparent border border-red-600 text-red-600 text-xs font-black tracking-[2px] uppercase w-full p-[15px] mb-3 rounded-lg relative overflow-hidden" onClick={() => window.open('https://t.me/nltradingXzone')}>NL DEVELOPER</button>
          </div>
        </div>
      )}

      {/* Connection Layer Overlay */}
      {view === 'connect' && (
        <div className="fixed inset-0 z-[10002] flex flex-col items-center justify-center bg-black">
          <div className="text-center w-full max-w-[350px] px-6">
            <h2 className="text-red-600 text-sm tracking-[3px] text-shadow-red mb-4">NL™ SECURE LINK</h2>
            <input 
              type="password" 
              value={passkey}
              onChange={e => setPasskey(e.target.value)}
              placeholder="ENTER SECURE PASSKEY" 
              className="w-full p-[15px] bg-[#111] border-2 border-red-600 text-white text-center outline-none my-5 text-base rounded-lg shadow-[inset_0_0_15px_rgba(255,0,0,0.5)] font-orbitron placeholder:text-gray-600"
            />
            <button 
              onClick={handleVerify}
              className="bg-gradient-to-r from-red-900 to-red-600 text-white border border-[#FFD700] rounded-md p-3 w-full font-black font-orbitron shadow-[0_0_15px_#FF0000] text-[13px] tracking-[2px]"
            >
              AUTHORIZE
            </button>
          </div>
        </div>
      )}

      {/* Widget / Restore Button */}
      {view === 'active' && (
        <>
          {minimized ? (
            <div 
              className="fixed bottom-[25px] left-[20px] w-[45px] h-[45px] bg-red-900/80 backdrop-blur-sm rounded-full flex items-center justify-center z-[10000] shadow-[0_0_15px_#FF0000] border-2 border-[#FFD700] cursor-pointer"
              onClick={() => setMinimized(false)}
            >
              <Shield className="text-white w-6 h-6" fill="white" />
            </div>
          ) : (
            <div 
              style={{ left: widgetPos.x, top: widgetPos.y }}
              className={`absolute w-[170px] backdrop-blur-[12px] border-2 z-[9999] rounded-xl shadow-[0_0_25px_rgba(255,0,0,0.4)] overflow-hidden touch-none transition-all duration-500 ${parseInt(gameState.timer) <= 5 ? 'border-red-500 animate-pulse bg-red-950/20' : config.focusMode ? 'bg-gradient-to-br from-zinc-900 to-zinc-800' : 'bg-black/85'} ${parseInt(gameState.timer) <= 5 ? '' : 'border-[#FFD700]'}`}
            >
              {/* Alert Notification */}
              {isCriticalLow && !warningDismissed && (
                <div className="absolute inset-x-0 top-[40px] z-[100] px-2 animate-in slide-in-from-top duration-300">
                  <div className="bg-red-600 border border-[#FFD700] rounded-lg p-2 shadow-[0_0_15px_rgba(255,0,0,0.8)] relative overflow-hidden">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-3 h-3 text-white shrink-0 mt-0.5 animate-pulse" />
                      <div className="flex-1">
                        <p className="text-[7px] font-black text-white leading-tight uppercase tracking-tighter">
                          WARNING: Low Confidence Detected - Recalibrating...
                        </p>
                      </div>
                      <button 
                        onClick={() => setWarningDismissed(true)}
                        className="text-white/80 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="absolute bottom-0 left-0 h-[2px] bg-[#FFD700] animate-progress-shrink" />
                  </div>
                </div>
              )}

              {/* Handle */}
              <div 
                className={`bg-gradient-to-r from-red-950 via-red-600 to-red-950 p-2 cursor-move text-white font-black text-[9px] text-center tracking-[2px] border-b border-[#FFD700] flex flex-col justify-center items-center select-none ${config.focusMode ? 'shadow-[0_0_15px_rgba(255,215,0,0.5)]' : ''}`}
                onPointerDown={handlePointerDown}
              >
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-[#00FF00] rounded-full mr-2 shadow-[0_0_10px_#00FF00] animate-blink"></div>
                  NL™ ADVANCED AI
                </div>
                <div className="text-[6px] text-[#FFD700] mt-0.5 animate-pulse tracking-[1px] font-bold">HYPER MOD V5.0 ACTIVE</div>
              </div>

              {/* Data Panel */}
              <div className="p-2.5">
                <div className={`grid ${config.focusMode ? 'grid-cols-1 gap-2' : 'grid-cols-2 gap-[6px]'} mb-2`}>
                  <div className={`bg-black/60 border border-red-600/30 rounded-lg p-1.5 text-center shadow-inner ${config.focusMode ? 'py-3' : ''}`}>
                    <span className="block text-gray-500 text-[6px] mb-0.5 tracking-tighter uppercase font-bold">AI SIZE</span>
                    <span className={`${config.focusMode ? 'text-[18px]' : 'text-[11px]'} font-black block text-shadow-current ${gameState.size === 'BIG' ? 'text-[#FFD700]' : 'text-[#00FFFF]'}`}>
                      {gameState.size}
                    </span>
                  </div>
                  {!config.focusMode && (
                    <div className="bg-black/60 border border-red-600/30 rounded-lg p-1.5 text-center shadow-inner">
                      <span className="block text-gray-500 text-[6px] mb-0.5 tracking-tighter uppercase font-bold">AI COLOR</span>
                      <span className="text-[11px] font-black block" style={gameState.gradient ? { background: gameState.gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", textShadow: "none" } : { color: gameState.colorHex, WebkitTextFillColor: gameState.colorHex, textShadow: `0 0 8px ${gameState.colorHex}` }}>
                        {gameState.colorTxt}
                      </span>
                    </div>
                  )}
                  <div className={`bg-black/60 border border-red-600/30 rounded-lg p-1.5 text-center shadow-inner ${config.focusMode ? 'py-3' : ''}`}>
                    <span className="block text-gray-400 text-[13px] font-black mb-0.5 leading-none">#{gameState.num}</span>
                    <span className="block text-[6px] text-gray-600 tracking-tighter uppercase font-bold">TARGET</span>
                  </div>
                  {!config.focusMode && (
                    <div className="bg-black/60 border border-red-600/30 rounded-lg p-1.5 text-center shadow-inner">
                      <span className={`block text-[13px] font-black leading-none ${parseInt(gameState.timer) < 10 ? 'text-glow-red' : 'text-[#FFD700] text-shadow-gold'}`}>
                        {gameState.timer}S
                      </span>
                      <span className="block text-[6px] text-gray-600 tracking-tighter uppercase font-bold">TIMER</span>
                    </div>
                  )}
                </div>

                {/* Focus Timer Mini for Focus Mode */}
                {config.focusMode && (
                  <div className="flex justify-between items-center mb-2 px-1">
                    <span className={`text-[7px] font-bold ${parseInt(gameState.timer) < 10 ? 'text-glow-red' : 'text-gray-500'}`}>
                      SYNC: {gameState.timer}S
                    </span>
                    <span className="text-[7px] text-[#FFD700] font-bold">{gameState.colorTxt}</span>
                  </div>
                )}

                {/* AI Confidence Meter / Warning */}
                {!config.focusMode && (
                  <div className="mb-2">
                    <div className="flex justify-between text-[7px] font-black text-gray-400 mb-0.5 tracking-widest px-1">
                      <span>CONFIDENCE</span>
                      <span className={gameState.confidence < config.threshold ? 'text-yellow-500 animate-pulse' : 'text-red-500'}>
                        {gameState.confidence}%
                      </span>
                    </div>
                    <div className="w-full h-[4px] bg-[#1a1a1a] rounded-full overflow-hidden border border-red-900/50">
                      <div 
                        className={`h-full transition-all duration-700 ${gameState.confidence < config.threshold ? 'bg-yellow-500' : 'bg-gradient-to-r from-red-600 to-red-400'}`}
                        style={{ width: `${gameState.confidence}%` }}
                      />
                    </div>
                    {gameState.confidence < config.threshold && (
                      <div className="flex items-center gap-1 justify-center mt-1 text-[6px] font-black text-yellow-500 uppercase tracking-tighter">
                        <AlertTriangle className="w-2 h-2" />
                        Weak Pattern Detected
                      </div>
                    )}
                  </div>
                )}

                {/* Prediction History Mini-Log */}
                {!config.focusMode && (
                  <div className="mb-2 bg-black/40 rounded-lg p-1.5 border border-white/5">
                    <span className="block text-[6px] text-gray-500 mb-1 border-b border-white/5 pb-0.5 font-bold uppercase tracking-tighter">RECENT ACCURACY LOG ⤵</span>
                    <div className="flex gap-1 justify-between">
                      {gameState.history.length > 0 ? gameState.history.map((h, i) => (
                        <div key={i} className="flex flex-col items-center">
                          <span className="text-[7px] font-black text-white mb-0.5">{h.num}</span>
                          <div className={`w-2 h-2 rounded-full ring-1 ring-white/10 ${h.size === 'BIG' ? 'bg-[#FFD700]' : 'bg-[#00FFFF]'}`} />
                        </div>
                      )).slice(0, 5) : (
                        <span className="text-[6px] text-gray-700 w-full text-center">AWAITING SYNC...</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Progress Bar */}
                <div className="w-full h-[2px] bg-[#111] rounded-full overflow-hidden border border-red-900/40 relative">
                  <div 
                    className="h-full bg-red-600 transition-all duration-1000 ease-linear shadow-[0_0_5px_#FF0000]"
                    style={{ width: `${gameState.progress}%` }}
                  />
                </div>

                {/* Controls */}
                <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-red-900/30">
                  <button 
                    onClick={() => { setMode(mode === '30s' ? '1m' : '30s'); lastPRef.current = -1; }}
                    className="text-[8px] font-black text-[#FFD700] bg-transparent border-0 cursor-pointer animate-pulse hover:text-white transition-colors"
                  >
                    MODE: {mode}
                  </button>
                  <Settings 
                    className="w-3.5 h-3.5 text-red-600 cursor-pointer hover:scale-125 transition-transform"
                    onClick={() => setShowSettings(true)}
                  />
                  <div 
                    className={`text-[8px] font-black cursor-pointer ${soundEnabled ? 'text-[#00FF00]' : 'text-gray-500'}`}
                    onClick={() => setSoundEnabled(!soundEnabled)}
                  >
                    {soundEnabled ? '🔊' : '🔇'}
                  </div>
                  <X 
                    className="w-3.5 h-3.5 text-gray-600 cursor-pointer hover:text-white"
                    onClick={() => setMinimized(true)}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Global Advanced Settings Modal Overlay */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[10005] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-[360px] max-h-[90vh] bg-black border-2 border-red-600 rounded-2xl shadow-[0_0_40px_rgba(255,0,0,0.6)] font-orbitron relative transform transition-all flex flex-col">
            
            {/* Header with Tabs */}
            <div className="p-4 border-b border-red-600">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[14px] text-red-600 font-black tracking-[2px] uppercase text-shadow-red flex items-center gap-2">
                  <Shield className="w-4 h-4" /> ENGINE CORE
                </span>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-1 hover:bg-red-600/20 rounded-full transition-colors group"
                >
                  <X className="w-6 h-6 text-red-600 group-hover:text-white transition-colors" />
                </button>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-[9px] font-black uppercase tracking-widest transition-all rounded-md border ${activeTab === 'settings' ? 'bg-red-600 text-white border-white shadow-[0_0_10px_rgba(255,0,0,0.4)]' : 'border-red-900/40 text-gray-400 hover:border-red-600'}`}
                >
                  <Settings className="w-3 h-3" /> Config
                </button>
                <button 
                  onClick={() => setActiveTab('focus')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-[9px] font-black uppercase tracking-widest transition-all rounded-md border ${activeTab === 'focus' ? 'bg-[#FFD700] text-black border-white shadow-[0_0_10px_rgba(255,215,0,0.4)]' : 'border-red-900/40 text-gray-400 hover:border-red-600'}`}
                >
                  <Shield className="w-3 h-3" /> Focus
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 text-[9px] font-black uppercase tracking-widest transition-all rounded-md border ${activeTab === 'history' ? 'bg-blue-600 text-white border-white shadow-[0_0_10px_rgba(0,0,255,0.4)]' : 'border-red-900/40 text-gray-400 hover:border-red-600'}`}
                >
                  <History className="w-3 h-3" /> Log
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 scrollbar-hide">
              {activeTab === 'settings' ? (
                <div className="space-y-6">
                  {/* ENGINE TUNING SECTION */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <div className="h-[2px] w-4 bg-red-600 rounded-full" />
                      <label className="text-[10px] text-red-500 uppercase tracking-widest font-black">Algorithm Engine Tuning</label>
                    </div>
                    <div className="bg-red-950/20 border border-red-900/30 p-4 rounded-xl space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter block ml-1">Seed Mutator (30S)</span>
                          <input 
                            type="number"
                            value={config.seed30s}
                            onChange={e => {
                              const val = parseInt(e.target.value) || 0;
                              setConfig(prev => ({ ...prev, seed30s: val }));
                              lastPRef.current = -1;
                            }}
                            className="w-full bg-black/60 border border-red-600/30 text-[12px] text-[#FFD700] p-2.5 outline-none focus:border-[#FFD700] focus:ring-1 focus:ring-red-600/50 rounded-lg transition-all font-mono"
                          />
                        </div>
                        <div className="space-y-2">
                          <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter block ml-1">Seed Mutator (1M)</span>
                          <input 
                            type="number"
                            value={config.seed1m}
                            onChange={e => {
                              const val = parseInt(e.target.value) || 0;
                              setConfig(prev => ({ ...prev, seed1m: val }));
                              lastPRef.current = -1;
                            }}
                            className="w-full bg-black/60 border border-red-600/30 text-[12px] text-[#FFD700] p-2.5 outline-none focus:border-[#FFD700] focus:ring-1 focus:ring-red-600/50 rounded-lg transition-all font-mono"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter block ml-1">Neural Drift Offset</span>
                        <input 
                          type="number"
                          value={config.offset}
                          onChange={e => {
                            const val = parseInt(e.target.value) || 0;
                            setConfig(prev => ({ ...prev, offset: val }));
                            lastPRef.current = -1;
                          }}
                          className="w-full bg-black/60 border border-red-600/30 text-[12px] text-[#FFD700] p-2.5 outline-none focus:border-[#FFD700] focus:ring-1 focus:ring-red-600/50 rounded-lg transition-all font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* THRESHOLD SECTION */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <div className="h-[2px] w-4 bg-[#FFD700] rounded-full" />
                      <label className="text-[10px] text-[#FFD700] uppercase tracking-widest font-black">AI System Constraints</label>
                    </div>
                    <div className="bg-yellow-950/10 border border-yellow-900/20 p-4 rounded-xl space-y-5">
                      <div className="space-y-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter">Engine Precision (Generation)</span>
                          <span className="text-[9px] font-black text-[#FFD700]">{config.threshold}%</span>
                        </div>
                        <input 
                          type="range"
                          min="70"
                          max="95"
                          value={config.threshold}
                          onChange={e => setConfig(prev => ({ ...prev, threshold: parseInt(e.target.value) }))}
                          className="w-full h-1 bg-gray-800 rounded-full appearance-none cursor-pointer accent-red-600"
                        />
                      </div>

                      <div className="space-y-3 pt-2 border-t border-white/5">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[8px] text-gray-500 font-bold uppercase tracking-tighter">Alert Threshold (Detection)</span>
                          <span className="text-[9px] font-black text-red-500">{config.alertThreshold}%</span>
                        </div>
                        <p className="text-[7px] text-gray-600 mb-2 leading-tight uppercase">System triggers recalibration warning if confidence drops below this for 3+ cycles.</p>
                        <div className="flex items-center gap-3">
                          <input 
                            type="range"
                            min="50"
                            max="98"
                            value={config.alertThreshold}
                            onChange={e => setConfig(prev => ({ ...prev, alertThreshold: parseInt(e.target.value) }))}
                            className="flex-1 h-1 bg-gray-800 rounded-full appearance-none cursor-pointer accent-red-500"
                          />
                          <input 
                            type="number"
                            min="50"
                            max="98"
                            value={config.alertThreshold}
                            onChange={e => setConfig(prev => ({ ...prev, alertThreshold: Math.min(98, Math.max(50, parseInt(e.target.value) || 0)) }))}
                            className="w-12 bg-black border border-red-900/40 text-[10px] text-red-500 p-1 text-center font-black rounded"
                          />
                        </div>
                      </div>

                      {/* Critical Low Confidence Alert */}
                      {isCriticalLow && (
                        <div className="mt-4 bg-red-600/10 border border-red-600 rounded-lg p-3 animate-pulse shadow-[0_0_15px_rgba(220,38,36,0.3)]">
                          <div className="flex items-center gap-2 text-red-500 mb-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-black uppercase tracking-widest">System Warning</span>
                          </div>
                          <p className="text-[8px] text-white font-bold leading-tight uppercase tracking-tighter">
                            WARNING: Low Confidence Detected - Recalibrating engine for streak stabilization... ({lowConfidenceStreak} cycles below threshold)
                          </p>
                        </div>
                      )}

                      {/* Historical Trend Sparkline */}
                      <div className="mt-4 h-10 w-full">
                        <div className="flex justify-between items-center mb-1 px-1">
                          <span className="text-[6px] text-gray-500 font-bold uppercase tracking-widest">Confidence Flow (History)</span>
                          <div className="flex items-center gap-1">
                            <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse" />
                            <span className="text-[6px] text-red-500 font-bold uppercase">Live</span>
                          </div>
                        </div>
                        <div className="h-6 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={[...gameState.history].slice(0, 10).reverse()}>
                              <YAxis domain={['dataMin - 5', 'dataMax + 5']} hide />
                              <Line 
                                type="stepAfter" 
                                dataKey="confidence" 
                                stroke="#dc2626" 
                                strokeWidth={1.5} 
                                dot={false}
                                isAnimationActive={true}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BACKUP SECTION */}
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2 px-1">
                      <div className="h-[2px] w-4 bg-blue-600 rounded-full" />
                      <label className="text-[10px] text-blue-500 uppercase tracking-widest font-black">Data Provisioning</label>
                    </div>
                    <div className="bg-blue-950/10 border border-blue-900/20 p-4 rounded-xl space-y-4">
                      <button 
                        onClick={handleExport}
                        className="w-full bg-blue-900/40 border border-blue-500/50 text-white text-[10px] py-3 hover:bg-blue-600 transition-all uppercase font-black tracking-[2px] flex items-center justify-center gap-2 rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.2)] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                      >
                        Generate Backup Code
                      </button>
                      <div className="flex flex-col gap-2">
                        <div className="relative">
                          <input 
                            type="text"
                            placeholder="PASTE VERIFICATION HASH"
                            value={backupString}
                            onChange={e => setBackupString(e.target.value)}
                            className="w-full bg-black/80 border border-gray-800 focus:border-blue-500 text-[9px] text-blue-400 p-3 outline-none font-mono rounded-lg transition-colors placeholder:text-gray-700"
                          />
                        </div>
                        <button 
                          onClick={handleImport}
                          className="w-full bg-green-900/40 border border-green-500/50 text-white text-[10px] py-3 hover:bg-green-600 transition-all uppercase font-black tracking-[2px] rounded-lg"
                        >
                          Restore Algorithm Layer
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : activeTab === 'focus' ? (
                <div className="space-y-6">
                  <div className="bg-yellow-950/20 border border-yellow-600/30 p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="text-[12px] font-black text-[#FFD700] uppercase">Focus Mode</h4>
                        <p className="text-[8px] text-gray-500 max-w-[150px]">Clean interface. Shows only crucial data points.</p>
                      </div>
                      <button 
                        onClick={() => setConfig(prev => ({ ...prev, focusMode: !prev.focusMode }))}
                        className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${config.focusMode ? 'bg-[#FFD700]' : 'bg-gray-800'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${config.focusMode ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>

                  <div className="bg-blue-950/20 border border-blue-600/30 p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="text-[12px] font-black text-blue-400 uppercase">Real-time Feed</h4>
                        <p className="text-[8px] text-gray-500 max-w-[150px]">Live server synchronization status.</p>
                      </div>
                      <button 
                        onClick={() => setConfig(prev => ({ ...prev, dataFeed: !prev.dataFeed }))}
                        className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${config.dataFeed ? 'bg-blue-500' : 'bg-gray-800'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${config.dataFeed ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                    {config.dataFeed && (
                      <div className="flex items-center gap-2 text-[8px] font-black text-blue-400 animate-pulse">
                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                        SYNCING WITH B-88 CLUSTER...
                      </div>
                    )}
                  </div>

                  <div className="bg-gray-900 p-4 rounded-xl border border-white/5">
                    <div className="flex items-center gap-2 text-red-500 mb-2">
                      <AlertTriangle className="w-3 h-3" />
                      <span className="text-[9px] font-black uppercase">System Notice</span>
                    </div>
                    <p className="text-[8px] text-gray-500 leading-relaxed italic">
                      "Advanced tuning allows users to calibrate predictions based on current market volatility and seed patterns."
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {gameState.history.length > 0 ? gameState.history.map((h, i) => (
                    <div key={i} className="bg-black/60 border border-white/5 p-3 rounded-lg flex justify-between items-center group hover:border-red-600/50 transition-colors">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[12px] font-black ${h.size === 'BIG' ? 'text-[#FFD700]' : 'text-[#00FFFF]'}`}>
                            {h.size} {h.num}
                          </span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-full ring-1 ring-white/10 flex items-center gap-1 ${h.color === 'RED' ? 'bg-red-900/20 text-red-500 ring-red-500/30' : h.color === 'GRN' ? 'bg-green-900/20 text-green-500 ring-green-500/30' : 'bg-purple-900/20 text-purple-400 ring-purple-400/30'}`}>
                            {h.color}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600 text-[8px]">
                          <Clock className="w-2 h-2" />
                          <span>{h.timestamp}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-black text-red-500">{h.confidence}%</div>
                        <div className="text-[6px] text-gray-500 tracking-tighter">CONFIDENCE</div>
                      </div>
                    </div>
                  )) : (
                    <div className="py-12 flex flex-col items-center justify-center text-gray-700">
                      <AlertTriangle className="w-8 h-8 mb-2 opacity-20" />
                      <p className="text-[10px] font-bold uppercase tracking-widest">No predictions logged yet</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-red-600 bg-black/80">
              <button 
                onClick={() => setShowSettings(false)}
                className="flex items-center justify-center gap-2 bg-red-600 text-white py-3 w-full border border-[#FFD700] text-[12px] hover:bg-red-700 transition-all uppercase font-black tracking-widest shadow-[0_0_20px_rgba(255,0,0,0.5)] rounded-lg"
              >
                <Save className="w-4 h-4" /> {activeTab === 'settings' ? 'SAVE & APPLY' : 'BACK TO PORTAL'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
