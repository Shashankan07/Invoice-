import React from 'react';

interface LogoProps {
  className?: string;
  width?: string | number;
  height?: string | number;
}

export function Logo({ className = "", width, height }: LogoProps) {
  return (
    <img 
      src="/logo.png" 
      alt="Logo"
      className={className} 
      width={width}
      height={height}
      onError={(e) => {
        // Fallback to text if the image is not uploaded yet
        e.currentTarget.style.display = 'none';
        const nextSibling = e.currentTarget.nextElementSibling as HTMLElement;
        if (nextSibling) nextSibling.style.display = 'flex';
      }}
    />
  );
}


