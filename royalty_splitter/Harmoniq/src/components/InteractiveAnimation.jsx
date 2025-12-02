"use client";
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export default function InteractiveAnimation() {
  const containerRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);

  // Smooth spring animations
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const touchX = useMotionValue(0);
  const touchY = useMotionValue(0);

  const springConfig = { damping: 30, stiffness: 200 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);
  const smoothTouchX = useSpring(touchX, springConfig);
  const smoothTouchY = useSpring(touchY, springConfig);

  // 3D transforms - refined
  const rotateX = useTransform(smoothMouseY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-10, 10]);
  const touchRotateX = useTransform(smoothTouchY, [-0.5, 0.5], [10, -10]);
  const touchRotateY = useTransform(smoothTouchX, [-0.5, 0.5], [-10, 10]);

  // Global cursor position
  const globalCursorX = useMotionValue(0);
  const globalCursorY = useMotionValue(0);
  const smoothGlobalX = useSpring(globalCursorX, { damping: 30, stiffness: 200 });
  const smoothGlobalY = useSpring(globalCursorY, { damping: 30, stiffness: 200 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleGlobalMouseMove = (e) => {
      const normalizedX = (e.clientX / window.innerWidth) - 0.5;
      const normalizedY = (e.clientY / window.innerHeight) - 0.5;
      
      globalCursorX.set(normalizedX);
      globalCursorY.set(normalizedY);
      mouseX.set(normalizedX);
      mouseY.set(normalizedY);
      setIsHovered(true);
    };

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mouseX.set(x - 0.5);
      mouseY.set(y - 0.5);
    };

    const handleTouchStart = (e) => {
      setIsTouching(true);
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = container.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width;
        const y = (touch.clientY - rect.top) / rect.height;
        touchX.set(x - 0.5);
        touchY.set(y - 0.5);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = container.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width;
        const y = (touch.clientY - rect.top) / rect.height;
        touchX.set(x - 0.5);
        touchY.set(y - 0.5);
      }
    };

    const handleTouchEnd = () => {
      setIsTouching(false);
      touchX.set(0);
      touchY.set(0);
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseenter', () => setIsHovered(true));
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchend', handleTouchEnd);
    container.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseenter', () => setIsHovered(true));
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [mouseX, mouseY, touchX, touchY, globalCursorX, globalCursorY]);

  // Global transforms
  const globalRotateX = useTransform(smoothGlobalY, [-0.5, 0.5], [10, -10]);
  const globalRotateY = useTransform(smoothGlobalX, [-0.5, 0.5], [-10, 10]);
  const activeRotateX = isTouching ? touchRotateX : globalRotateX;
  const activeRotateY = isTouching ? touchRotateY : globalRotateY;
  const activeX = isTouching ? smoothTouchX : smoothGlobalX;
  const activeY = isTouching ? smoothTouchY : smoothGlobalY;

  // Glow position based on cursor
  const glowX = useTransform(activeX, [-0.5, 0.5], [-100, 100]);
  const glowY = useTransform(activeY, [-0.5, 0.5], [-100, 100]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden touch-none smooth-edge-mask"
    >
      {/* Subtle Background Glow */}
      <motion.div
        className="absolute w-96 h-96 rounded-full blur-3xl opacity-10"
        style={{
          x: glowX,
          y: glowY,
          background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(6,182,212,0.3) 50%, transparent 70%)',
        }}
        animate={{
          scale: isHovered || isTouching ? [1, 1.1, 1] : 1,
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      {/* Outer Ring - Subtle */}
      <motion.div
        className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full border border-neon-purple/15"
        style={{
          rotateX: activeRotateX,
          rotateY: activeRotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Inner Ring - More Prominent */}
      <motion.div
        className="absolute w-56 h-56 md:w-72 md:h-72 rounded-full border-2 border-neon-purple/30"
        style={{
          rotateX: activeRotateX,
          rotateY: activeRotateY,
          transformStyle: 'preserve-3d',
          boxShadow: '0 0 40px rgba(168,85,247,0.2)',
        }}
        animate={{
          scale: isHovered || isTouching ? 1.03 : 1,
          opacity: [0.4, 0.7, 0.4],
        }}
        transition={{ 
          scale: { duration: 0.3 },
          opacity: { duration: 3, repeat: Infinity }
        }}
      />

      {/* Center Music Icon */}
      <motion.div
        className="relative z-10"
        style={{
          rotateX: activeRotateX,
          rotateY: activeRotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          scale: isHovered || isTouching ? 1.08 : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <motion.svg 
          width="100" 
          height="100" 
          viewBox="0 0 24 24" 
          fill="none" 
          className="md:w-32 md:h-32"
          animate={{
            filter: isHovered || isTouching 
              ? ['drop-shadow(0 0 20px rgba(168,85,247,0.6))', 'drop-shadow(0 0 30px rgba(6,182,212,0.8))', 'drop-shadow(0 0 20px rgba(168,85,247,0.6))']
              : 'drop-shadow(0 0 15px rgba(168,85,247,0.4))',
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <defs>
            <linearGradient id="musicGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <motion.path
            d="M9 18V5l12-2v13"
            stroke="url(#musicGradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            animate={{
              pathLength: [1, 1],
              opacity: [0.9, 1, 0.9],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.circle 
            cx="6" 
            cy="18" 
            r="3" 
            fill="url(#musicGradient)"
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{ duration: 2, repeat: Infinity, delay: 0 }}
          />
          <motion.circle 
            cx="18" 
            cy="16" 
            r="3" 
            fill="url(#musicGradient)"
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
          />
        </motion.svg>
      </motion.div>

      {/* Subtle Accent Dots */}
      {Array.from({ length: 4 }, (_, i) => {
        const angle = (i / 4) * Math.PI * 2;
        const radius = 140;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        return (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-neon-cyan/40"
            style={{
              left: '50%',
              top: '50%',
              x: useTransform(activeX, [-0.5, 0.5], [x - 8, x + 8]),
              y: useTransform(activeY, [-0.5, 0.5], [y - 8, y + 8]),
            }}
            animate={{
              opacity: [0.3, 0.7, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        );
      })}
    </div>
  );
}
