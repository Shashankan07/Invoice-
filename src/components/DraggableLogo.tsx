import React, { useState, useEffect } from 'react';
import { Rnd } from 'react-rnd';

interface DraggableLogoProps {
  className?: string;
  isInteractive?: boolean; // Only make the first one interactive if we want
}

interface LogoState {
  image: string | null;
  x: number;
  y: number;
  width: number | string;
  height: number | string;
}

export function DraggableLogo({ className = "", isInteractive = true }: DraggableLogoProps) {
  const [logoState, setLogoState] = useState<LogoState>({
    image: null,
    x: 0,
    y: 0,
    width: 200,
    height: 60,
  });

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('custom_invoice_logo');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLogoState(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error("Failed to parse saved logo", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const saveState = (newState: LogoState) => {
    setLogoState(newState);
    localStorage.setItem('custom_invoice_logo', JSON.stringify(newState));
    // Trigger a custom event so other instances can update
    window.dispatchEvent(new CustomEvent('logo-updated', { detail: newState }));
  };

  useEffect(() => {
    const handleUpdate = (e: CustomEvent<LogoState>) => {
      setLogoState(e.detail);
    };
    window.addEventListener('logo-updated', handleUpdate as EventListener);
    return () => window.removeEventListener('logo-updated', handleUpdate as EventListener);
  }, []);

  if (!isLoaded) return null;

  const content = logoState.image ? (
    <img 
      src={logoState.image} 
      alt="Custom Logo" 
      className="w-full h-full object-contain pointer-events-none" 
      onError={(e) => {
        // Fallback
        e.currentTarget.style.display = 'none';
      }}
    />
  ) : (
    <img 
      src="/logo.png" 
      alt="Default Logo" 
      className="w-full h-full object-contain pointer-events-none" 
      onError={(e) => {
        e.currentTarget.style.display = 'none';
      }}
    />
  );

  if (!isInteractive) {
    return (
      <div 
        className={`relative ${className}`}
        style={{ 
          width: logoState.width, 
          height: logoState.height, 
          transform: `translate(${logoState.x}px, ${logoState.y}px)` 
        }}
      >
        {content}
      </div>
    );
  }

  return (
    <Rnd
      size={{ width: logoState.width, height: logoState.height }}
      position={{ x: logoState.x, y: logoState.y }}
      onDragStop={(e, d) => {
        saveState({ ...logoState, x: d.x, y: d.y });
      }}
      onResizeStop={(e, direction, ref, delta, position) => {
        saveState({
          ...logoState,
          width: ref.style.width,
          height: ref.style.height,
          ...position,
        });
      }}
      bounds="parent"
      className={`${className} group hover:outline hover:outline-2 hover:outline-blue-500/50 print:outline-none`}
    >
      {content}
      <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none print:hidden flex items-center justify-center">
        <span className="text-[10px] text-blue-600 font-bold bg-white/80 px-1 rounded shadow-sm">Drag to move</span>
      </div>
    </Rnd>
  );
}
