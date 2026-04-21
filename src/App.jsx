import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Github, Linkedin, Mail, Command, Sun, Moon, Type, BoxSelect, Circle, Terminal, Share2, Sparkles, Zap, Cpu } from 'lucide-react';

const Index = () => {
  const names = useMemo(() => ["VIBE", "CODER", "NAZMUS", "SAKIB", "CSE"], []);

  // States
  const [isLightMode, setIsLightMode] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [geomMode, setGeomMode] = useState('text');
  const [logs, setLogs] = useState(["[SYSTEM] Kinetic Engine v16.0 Active..."]);
  const [sequenceIndex, setSequenceIndex] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [mouseSpeed, setMouseSpeed] = useState(0);
  const [shockwave, setShockwave] = useState({ active: false, x: 0, y: 0, radius: 0 });
  const [typedText, setTypedText] = useState("");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Refs
  const bgCanvasRef = useRef(null);
  const mainCanvasRef = useRef(null);
  const dotRef = useRef(null);
  const circleRef = useRef(null);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const mainCanvasContainerRef = useRef(null);
  const pointsRef = useRef([]);
  const rotationRef = useRef({ x: 0, y: 0 });
  const consoleRef = useRef(null);

  // Palette based on theme
  const palette = useMemo(
    () => isLightMode 
      ? ["#0f172a", "#334155", "#475569", "#2563eb"] 
      : ["#00f2ff", "#bd00ff", "#ffffff", "#22d3ee"],
    [isLightMode]
  );

  const addLog = useCallback((msg) => {
    setLogs((prev) => [msg, ...prev].slice(0, 6));
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLightMode((prev) => !prev);
    addLog(`[THEME] Switched to ${!isLightMode ? 'DARK' : 'LIGHT'} mode.`);
  }, [isLightMode, addLog]);

  const cycleGeom = useCallback(() => {
    const modes = ['text', 'cube', 'sphere'];
    setGeomMode((prev) => {
      const next = modes[(modes.indexOf(prev) + 1) % modes.length];
      addLog(`[GEOM] Morphing into ${next.toUpperCase()} structure.`);
      return next;
    });
  }, [addLog]);

  // --- NEW: Typewriter Effect ---
  useEffect(() => {
    const fullText = "Hello, World.";
    let i = 0;
    setTypedText("");
    const interval = setInterval(() => {
      setTypedText(fullText.slice(0, i + 1));
      i++;
      if (i === fullText.length) clearInterval(interval);
    }, 150);
    return () => clearInterval(interval);
  }, []);

  // --- Auto Text Cycle ---
  useEffect(() => {
    const interval = setInterval(() => {
      if (geomMode === 'text') {
        setSequenceIndex((prev) => (prev + 1) % names.length);
      }
    }, 3000); 
    return () => clearInterval(interval);
  }, [geomMode, names.length]);

  // Apply theme class
  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [isLightMode]);

  // Mouse event handlers & 3D Tilt Logic
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { clientX: x, clientY: y } = e;
      const dx = x - lastMousePos.current.x;
      const dy = y - lastMousePos.current.y;
      setMouseSpeed(Math.sqrt(dx * dx + dy * dy));
      setMousePos({ x, y });
      lastMousePos.current = { x, y };

      // Cursor movement
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      if (circleRef.current) {
        setTimeout(() => {
            if(circleRef.current) circleRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        }, 50);
      }

      // Sidebar Tilt Logic
      if (consoleRef.current) {
        const rect = consoleRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const tiltX = (y - centerY) / 20;
        const tiltY = (centerX - x) / 20;
        setTilt({ x: tiltX, y: tiltY });
      }
    };

    const handleMouseDown = () => setIsMouseDown(true);
    const handleMouseUp = () => setIsMouseDown(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Background Canvas
  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = Array.from({ length: 60 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
        pulseOffset: Math.random() * Math.PI * 2
      }));
    };

    const draw = () => {
      ctx.fillStyle = isLightMode ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = isLightMode ? "#0f172a" : "#00f2ff";
      ctx.strokeStyle = isLightMode ? "rgba(15, 23, 42, 0.05)" : "rgba(0, 242, 255, 0.05)";

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        // Pulse size
        const pulsingSize = p.size + Math.sin(Date.now() * 0.002 + p.pulseOffset) * 0.5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0, pulsingSize), 0, Math.PI * 2);
        ctx.fill();

        particles.forEach((p2, j) => {
           if (i === j) return;
           const dx = p.x - p2.x;
           const dy = p.y - p2.y;
           const dist = Math.sqrt(dx*dx + dy*dy);
           if (dist < 150) {
             ctx.beginPath();
             ctx.lineWidth = 1 - (dist / 150);
             ctx.moveTo(p.x, p.y);
             ctx.lineTo(p2.x, p2.y);
             ctx.stroke();
           }
        });
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    init();
    draw();
    window.addEventListener('resize', init);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
    };
  }, [isLightMode]);

  // Main Particle Engine
  useEffect(() => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    class Point {
      constructor() {
        this.x = (Math.random() - 0.5) * 2000;
        this.y = (Math.random() - 0.5) * 2000;
        this.z = (Math.random() - 0.5) * 2000;
        this.targetX = 0;
        this.targetY = 0;
        this.targetZ = 0;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.friction = 0.92;
        this.ease = 0.05 + Math.random() * 0.05;
        this.color = palette[Math.floor(Math.random() * palette.length)];
        this.originalColor = this.color;
        // Breathing offset
        this.breathOffset = Math.random() * Math.PI * 2;
      }

      update(sw, isGravity) {
        this.vx += (this.targetX - this.x) * this.ease;
        this.vy += (this.targetY - this.y) * this.ease;
        this.vz += (this.targetZ - this.z) * this.ease;

        if (sw.active) {
          const dx = this.x - (sw.x - canvas.width / 2);
          const dy = this.y - (sw.y - canvas.height / 2);
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < sw.radius && dist > sw.radius - 100) {
            const force = (sw.radius - dist) * 2.5;
            this.vx += (dx / dist) * force;
            this.vy += (dy / dist) * force;
            this.color = isLightMode ? "#000000" : "#ffffff";
          } else {
             if (Math.random() > 0.95) this.color = this.originalColor;
          }
        }

        this.x += this.vx;
        this.y += this.vy;
        this.z += this.vz;
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vz *= this.friction;
      }

      project() {
        // --- NEW: Breathing Effect on Z-axis ---
        const breath = Math.sin(Date.now() * 0.002 + this.breathOffset) * 20;
        const zWithBreath = this.z + breath;

        let rx = this.x * Math.cos(rotationRef.current.y) - zWithBreath * Math.sin(rotationRef.current.y);
        let rz = this.x * Math.sin(rotationRef.current.y) + zWithBreath * Math.cos(rotationRef.current.y);
        let ry = this.y * Math.cos(rotationRef.current.x) - rz * Math.sin(rotationRef.current.x);
        rz = this.y * Math.sin(rotationRef.current.x) + rz * Math.cos(rotationRef.current.x);
        
        const focal = 900;
        const scale = focal / (focal + rz);
        
        return { 
            px: rx * scale + canvas.width / 2, 
            py: ry * scale + canvas.height / 2, 
            scale,
            alpha: (rz + 1000) / 2000
        };
      }
    }

    const setStructure = () => {
      const coords = [];
      const isMobile = window.innerWidth < 768;

      if (geomMode === 'text') {
        const tCanvas = document.createElement('canvas');
        const tCtx = tCanvas.getContext('2d');
        tCanvas.width = 1000;
        tCanvas.height = 300;
        tCtx.fillStyle = "white";
        const fontSize = isMobile ? 120 : 160;
        tCtx.font = `900 ${fontSize}px 'Inter', sans-serif`;
        tCtx.textAlign = "center";
        tCtx.textBaseline = "middle";
        tCtx.fillText(names[sequenceIndex], 500, 150);

        const data = tCtx.getImageData(0, 0, 1000, 300).data;
        const sampling = isMobile ? 6 : 5;
        
        for (let y = 0; y < 300; y += sampling) {
          for (let x = 0; x < 1000; x += sampling) {
            if (data[(y * 1000 + x) * 4 + 3] > 128) {
              coords.push({ 
                  x: (x - 500) * 1.4, 
                  y: (y - 150) * 1.4, 
                  z: (Math.random() - 0.5) * 50
              });
            }
          }
        }
      } else if (geomMode === 'sphere') {
        const r = 280;
        for (let i = 0; i < 1500; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos((Math.random() * 2) - 1);
          coords.push({
            x: r * Math.sin(phi) * Math.cos(theta),
            y: r * Math.sin(phi) * Math.sin(theta),
            z: r * Math.cos(phi)
          });
        }
      } else if (geomMode === 'cube') {
        const size = 350;
        for (let i = 0; i < 1500; i++) {
          const face = Math.floor(Math.random() * 3);
          const p = {
            x: (Math.random() - 0.5) * size,
            y: (Math.random() - 0.5) * size,
            z: (Math.random() - 0.5) * size
          };
          if (face === 0) p.x = Math.random() > 0.5 ? size / 2 : -size / 2;
          else if (face === 1) p.y = Math.random() > 0.5 ? size / 2 : -size / 2;
          else p.z = Math.random() > 0.5 ? size / 2 : -size / 2;
          coords.push(p);
        }
      }

      pointsRef.current.forEach((p, i) => {
        const target = coords[i % coords.length];
        if (target && i < coords.length) {
          p.targetX = target.x;
          p.targetY = target.y;
          p.targetZ = target.z;
          p.color = palette[Math.floor(Math.random() * palette.length)];
          p.originalColor = p.color;
        } else {
          p.targetX = (Math.random()-0.5) * 5000;
          p.targetY = (Math.random()-0.5) * 5000;
          p.targetZ = (Math.random()-0.5) * 5000;
        }
      });
    };

    const init = () => {
      const container = canvas.parentElement;
      canvas.width = container?.clientWidth || 600;
      canvas.height = container?.clientHeight || 500;
      if (pointsRef.current.length === 0) {
          pointsRef.current = Array.from({ length: 3000 }, () => new Point());
      }
      setStructure();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const projected = pointsRef.current
        .map(p => {
            p.update(shockwave, isMouseDown);
            return { ...p.project(), color: p.color, original: p };
        })
        .filter(p => p.scale > 0)
        .sort((a, b) => b.scale - a.scale);

      projected.forEach((p) => {
        if (p.px < -100 || p.px > canvas.width + 100 || p.py < -100 || p.py > canvas.height + 100) return;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, p.alpha));
        
        ctx.beginPath();
        const dotSize = Math.max(0.5, (isMouseDown ? 3 : 1.8) * p.scale);
        ctx.arc(p.px, p.py, dotSize, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    init();
    animate();

    return () => cancelAnimationFrame(animationFrameId);
  }, [names, sequenceIndex, shockwave, isLightMode, palette, isMouseDown, geomMode, mousePos]);

  const handleCanvasClick = useCallback((e) => {
    const container = mainCanvasContainerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setShockwave({ active: true, x, y, radius: 0 });
    
    addLog("[PHYSICS] Kinetic Impact Detected");

    let r = 0;
    const interval = setInterval(() => {
      r += 50;
      setShockwave((prev) => ({ ...prev, radius: r }));
      if (r > 2000) {
        clearInterval(interval);
        setShockwave({ active: false, x: 0, y: 0, radius: 0 });
      }
    }, 16);
  }, [addLog]);

  const floatingTags = [
    { text: "React Physics", position: "top-[10%] right-[10%]", animation: "animate-float-1 delay-0" },
    { text: "Three.js Logic", position: "top-[30%] right-[5%]", animation: "animate-float-2 delay-700" },
    { text: "WebGL", position: "bottom-[30%] right-[15%]", animation: "animate-float-3 delay-1000" },
    { text: "Tailwind", position: "bottom-[10%] right-[8%]", animation: "animate-float-4 delay-300" },
  ];

  return (
    <div className={`relative min-h-screen transition-colors duration-1000 flex flex-col overflow-hidden cursor-none font-mono 
      ${isLightMode ? 'bg-[#f0f9ff] text-[#0f172a]' : 'bg-[#000510] text-white'}`}>
      
      <canvas ref={bgCanvasRef} className="fixed inset-0 z-0 opacity-60" />
      <div className={`fixed inset-0 pointer-events-none z-10 scanline ${isLightMode ? 'opacity-[0.03]' : 'opacity-10'}`} />

      {/* Custom Cursor */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-2 h-2 rounded-full z-[1000] pointer-events-none shadow-lg transition-colors mix-blend-difference bg-white`}
      />
      <div
        ref={circleRef}
        className={`fixed top-0 left-0 w-12 h-12 border rounded-full z-[999] pointer-events-none transition-all duration-300 ease-out flex items-center justify-center
          ${isLightMode ? 'border-blue-600/30' : 'border-cyan-400/30'} 
          ${isMouseDown ? 'scale-50 bg-cyan-400/20' : 'scale-100'}`}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full p-6 md:p-8 flex justify-between items-start z-[60]">
        <div className="flex items-center gap-4 animate-slide-down">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-xl group cursor-pointer
            ${isLightMode ? 'bg-white text-blue-600 shadow-blue-200' : 'bg-cyan-500 text-black shadow-cyan-500/20'}`}>
            <Cpu size={24} strokeWidth={2.5} className="group-hover:rotate-180 transition-transform duration-700" />
          </div>
          <div className="flex flex-col">
            <span className="font-black tracking-[4px] text-xs uppercase">Kinetic v16</span>
            <span className={`text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 ${isLightMode ? 'text-blue-600' : 'text-cyan-400'}`}>
               <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/> Online
            </span>
          </div>
        </div>

        <div className="flex gap-4 animate-slide-down" style={{animationDelay: '100ms'}}>
          <div className={`flex items-center gap-1 p-1.5 rounded-xl border transition-all ${isLightMode ? 'bg-white/60 border-blue-100' : 'bg-white/5 border-white/10'}`}>
            <button onClick={cycleGeom} className={`p-2.5 rounded-lg transition-all ${isLightMode ? 'hover:bg-blue-50' : 'hover:bg-white/10'}`} title="Change Geometry">
              {geomMode === 'text' && <Type size={18} />}
              {geomMode === 'cube' && <BoxSelect size={18} />}
              {geomMode === 'sphere' && <Circle size={18} />}
            </button>
          </div>
          <button
            onClick={toggleTheme}
            className={`w-12 h-12 flex items-center justify-center border rounded-xl transition-all duration-500 hover:rotate-12
              ${isLightMode ? 'bg-white/60 border-blue-100 hover:bg-blue-50' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
          >
            {isLightMode ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>
      </nav>

      {/* Sidebar Console - With 3D Tilt */}
      <aside 
        ref={consoleRef}
        style={{ transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        className={`fixed left-8 top-1/2 -translate-y-1/2 z-50 hidden xl:flex flex-col gap-4 p-8 rounded-3xl border backdrop-blur-xl transition-transform duration-100 ease-out animate-slide-right
        ${isLightMode ? 'bg-white/70 border-blue-100 shadow-2xl shadow-blue-900/5' : 'bg-black/40 border-white/10 shadow-2xl shadow-cyan-500/10'}`}>
        <div className="flex items-center justify-between border-b pb-4 mb-2 border-dashed border-gray-500/20">
          <div className="flex items-center gap-3">
            <Terminal size={16} className={isLightMode ? 'text-blue-600' : 'text-cyan-400'} />
            <span className="text-[10px] font-black tracking-[3px] opacity-60">NEURAL_LINK</span>
          </div>
          <Zap size={12} className="text-yellow-400 animate-pulse" />
        </div>
        <div className="flex flex-col gap-3 min-w-[220px]">
          {logs.map((log, i) => (
            <div key={i} className="text-[10px] font-mono tracking-wide opacity-80 flex gap-3 items-center">
              <span className={isLightMode ? 'text-blue-500' : 'text-cyan-500'}>➜</span>
              <span className="truncate">{log}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-4 border-t border-dashed border-gray-500/20">
          <div className="flex justify-between items-center text-[9px] font-black mb-2 uppercase tracking-widest opacity-60">
            <span>Core_Processing</span>
            <span>{(3.6 + mouseSpeed * 0.05).toFixed(1)} GHz</span>
          </div>
          <div className={`h-1.5 w-full rounded-full overflow-hidden ${isLightMode ? 'bg-blue-100' : 'bg-white/10'}`}>
            <div 
                className={`h-full transition-all duration-100 ease-out ${isLightMode ? 'bg-blue-600' : 'bg-cyan-400'}`} 
                style={{ width: `${Math.min(100, 20 + mouseSpeed * 2)}%` }} 
            />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative z-30 flex-1 flex items-center w-full px-6 md:px-12 lg:px-24 pt-24 pb-12">
        <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left: Text Content */}
          <div className="order-2 lg:order-1 relative z-20">
            <div className="flex flex-col justify-center h-full space-y-8 animate-fade-in-up">
              
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border w-fit backdrop-blur-md
                ${isLightMode ? 'bg-blue-50/50 border-blue-200 text-blue-700' : 'bg-cyan-900/20 border-cyan-500/30 text-cyan-400'}`}>
                <Sparkles size={14} className="animate-spin-slow" />
                <span className="text-xs font-bold tracking-widest uppercase">Full Stack Visionary</span>
              </div>

              <div className="space-y-4">
                <p className={`text-2xl font-light italic h-8 ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
                   {typedText}<span className="animate-pulse">_</span>
                </p>
                <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.9] tracking-tighter relative group cursor-default">
                  <div className="relative inline-block">
                    I'm <span className={`text-transparent bg-clip-text bg-gradient-to-r ${isLightMode ? 'from-blue-600 to-indigo-600' : 'from-cyan-400 via-white to-purple-500'} animate-gradient-x`}>
                      Nazmus Sakib
                    </span>
                    {/* Glitch Effect Layer (Visible on Hover/Interval) */}
                    <span className={`absolute top-0 left-0 -z-10 w-full h-full opacity-0 group-hover:opacity-100 glitch-layer ${isLightMode ? 'text-blue-600/30' : 'text-cyan-400/30'}`} aria-hidden="true">
                       Nazmus Sakib
                    </span>
                  </div>
                </h1>
              </div>

              <p className={`text-lg md:text-xl max-w-xl leading-relaxed ${isLightMode ? 'text-slate-600' : 'text-slate-400'}`}>
                MERN Stack Developer & Secretary of NUBCC. I architect digital experiences where <span className={isLightMode ? 'text-blue-600 font-bold' : 'text-cyan-400 font-bold'}>physics meets pixel</span>.
              </p>

              <div className="flex flex-wrap gap-5 pt-4">
                <button className={`group relative px-8 py-4 rounded-xl font-bold text-sm tracking-widest uppercase overflow-hidden transition-all hover:-translate-y-1 hover:shadow-2xl
                  ${isLightMode ? 'bg-blue-600 text-white shadow-blue-200' : 'bg-white text-black hover:bg-cyan-400 hover:shadow-cyan-500/50'}`}>
                  <span className="relative z-10">View Projects</span>
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-shine" />
                </button>
                <button className={`group relative px-8 py-4 rounded-xl font-bold text-sm tracking-widest uppercase border overflow-hidden transition-all hover:-translate-y-1
                  ${isLightMode ? 'border-slate-200 hover:bg-slate-50 text-slate-700' : 'border-white/20 hover:bg-white/10 text-white'}`}>
                  <span className="relative z-10">Contact Me</span>
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shine" />
                </button>
              </div>

              <div className="flex gap-6 pt-4 opacity-60 hover:opacity-100 transition-opacity">
                {[Github, Linkedin, Mail].map((Icon, i) => (
                    <a key={i} href="#" className={`p-3 rounded-full border transition-all hover:scale-110 hover:rotate-6
                        ${isLightMode ? 'border-slate-200 hover:border-blue-500 hover:text-blue-600' : 'border-white/10 hover:border-cyan-400 hover:text-cyan-400'}`}>
                        <Icon size={20} />
                    </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Particle Canvas */}
          <div className="order-1 lg:order-2 relative min-h-[500px] h-full flex items-center justify-center perspective-1000">
            
            <div className="absolute inset-0 pointer-events-none z-10">
              {floatingTags.map((tag, index) => (
                <div key={index} className={`absolute ${tag.position} ${tag.animation} hover:scale-110 transition-transform duration-300`}>
                  <div className={`px-5 py-3 rounded-2xl backdrop-blur-md border text-xs font-bold uppercase tracking-widest shadow-lg
                    ${isLightMode 
                        ? 'bg-white/80 border-white text-slate-600 shadow-slate-200/50' 
                        : 'bg-black/40 border-white/10 text-cyan-400 shadow-cyan-900/20'}`}>
                    {tag.text}
                  </div>
                </div>
              ))}
            </div>

            <div
              ref={mainCanvasContainerRef}
              className="relative w-full h-[500px] md:h-[600px] cursor-pointer group/engine"
              onClick={handleCanvasClick}
            >
              <canvas ref={mainCanvasRef} className="w-full h-full block" />
              
              <div className={`absolute top-10 left-10 w-32 h-32 border-t border-l transition-all duration-700 opacity-20 group-hover/engine:opacity-100 group-hover/engine:w-24 group-hover/engine:h-24
                ${isLightMode ? 'border-blue-600' : 'border-cyan-400'}`} />
              <div className={`absolute bottom-10 right-10 w-32 h-32 border-b border-r transition-all duration-700 opacity-20 group-hover/engine:opacity-100 group-hover/engine:w-24 group-hover/engine:h-24
                ${isLightMode ? 'border-blue-600' : 'border-cyan-400'}`} />
              
              <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 opacity-0 group-hover/engine:opacity-100 group-hover/engine:scale-110
                 ${isLightMode ? 'text-blue-600/20' : 'text-cyan-400/20'}`}>
                 <Share2 size={100} strokeWidth={0.5} />
              </div>

              <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 text-[9px] tracking-[6px] uppercase font-black transition-all duration-300
                ${isLightMode ? 'text-slate-400 group-hover/engine:text-blue-600' : 'text-slate-500 group-hover/engine:text-cyan-400'}`}>
                 [ CLICK_TO_DISRUPT ]
              </div>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');
        
        body { 
            margin: 0; 
            font-family: 'Inter', sans-serif;
        }

        .font-mono { font-family: 'JetBrains Mono', monospace; }

        .scanline {
          background: linear-gradient(to bottom, transparent 50%, currentColor 50%);
          background-size: 100% 3px;
          animation: scan 8s linear infinite;
        }

        @keyframes scan {
          from { background-position: 0 0; }
          to { background-position: 0 100%; }
        }

        .animate-gradient-x {
            background-size: 200% 200%;
            animation: gradient-x 8s ease infinite;
        }
        @keyframes gradient-x {
            0% { background-position: 0% 50% }
            50% { background-position: 100% 50% }
            100% { background-position: 0% 50% }
        }
        
        @keyframes shine {
          100% { transform: translateX(100%); }
        }
        .animate-shine {
          animation: shine 0.75s;
        }

        /* Glitch Animation */
        .glitch-layer {
          animation: glitch 3s infinite linear alternate-reverse;
        }
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }

        .animate-spin-slow { animation: spin 8s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }

        .animate-float-1 { animation: float 6s ease-in-out infinite; }
        .animate-float-2 { animation: float 7s ease-in-out infinite reverse; }
        .animate-float-3 { animation: float 8s ease-in-out infinite; }
        .animate-float-4 { animation: float 5s ease-in-out infinite reverse; }
        
        @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-20px); }
        }

        .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(20px); }
        @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }

        .animate-slide-down { animation: slideDown 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateY(-20px); }
        @keyframes slideDown { to { opacity: 1; transform: translateY(0); } }

        .animate-slide-right { animation: slideRight 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; transform: translateX(-20px); }
        @keyframes slideRight { to { opacity: 1; transform: translateX(0); } }

        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Index;