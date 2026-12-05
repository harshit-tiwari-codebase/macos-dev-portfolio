import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Custom hook for advanced window animations
 * Provides genie effect, bounce, and smooth transitions
 */
export const useWindowAnimations = (isMinimized, isMinimizedHidden) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    if (isMinimized && !isMinimizedHidden) {
      // Genie effect animation - window sucked into dock
      const tl = gsap.timeline();

      tl.to(ref.current, {
        scaleY: 0.3,
        scaleX: 0.8,
        y: window.innerHeight * 0.6,
        opacity: 0.4,
        duration: 0.15,
        ease: "power2.in",
      })
      .to(ref.current, {
        scaleY: 0.05,
        scaleX: 0.3,
        y: window.innerHeight * 0.8,
        opacity: 0,
        duration: 0.25,
        ease: "power3.in",
      });
    }
  }, [isMinimized, isMinimizedHidden]);

  return ref;
};

/**
 * Window opening animation with bounce effec
 */
export const getWindowOpenAnimation = () => ({
  initial: {
    scale: 0.5,
    opacity: 0,
    y: 100,
    filter: "blur(10px)",
  },
  animate: {
    scale: 1,
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
  },
  exit: {
    scale: 0.9,
    opacity: 0,
    y: 20,
    filter: "blur(5px)",
  },
  transition: {
    type: "spring",
    damping: 25,
    stiffness: 300,
    mass: 0.8,
  },
});

/**
 * App launch bounce animation (like macOS dock)
 */
export const getAppLaunchBounce = () => ({
  animate: {
    y: [0, -40, -20, -30, -15, -20, -10, -15, -5, 0],
  },
  transition: {
    duration: 0.8,
    ease: "easeOut",
  },
});

/**
 * Smooth fade transition for window focus changes
 */
export const getFocusTransition = (isActive) => ({
  opacity: isActive ? 1 : 0.85,
  scale: isActive ? 1 : 0.98,
  transition: { duration: 0.2 },
});

/**
 * Notification slide animation
 */
export const getNotificationSlide = (from = "right") => {
  const directions = {
    right: { x: 400, y: 0 },
    top: { x: 0, y: -100 },
    bottom: { x: 0, y: 100 },
  };

  return {
    initial: { ...directions[from], opacity: 0 },
    animate: { x: 0, y: 0, opacity: 1 },
    exit: { ...directions[from], opacity: 0 },
    transition: {
      type: "spring",
      damping: 30,
      stiffness: 280,
    },
  };
};

/**
 * Window maximize animation
 */
export const getMaximizeAnimation = (isMaximized) => ({
  scale: isMaximized ? [1, 1.02, 1] : [1, 0.98, 1],
  transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
});

/**
 * Loading shimmer effec
 */
export const getShimmerEffect = () => ({
  animate: {
    backgroundPosition: ["200% 0", "-200% 0"],
  },
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: "linear",
  },
});
