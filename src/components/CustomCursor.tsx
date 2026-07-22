import { useEffect, useState } from "react";

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [clicked, setClicked] = useState(false);
  const [linkHovered, setLinkHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseDown = () => setClicked(true);
    const handleMouseUp = () => setClicked(false);

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const addHoverEvents = () => {
      const clickables = document.querySelectorAll(
        'a, button, [role="button"], input, select, textarea, [id="terminal_container"]'
      );
      clickables.forEach((el) => {
        el.addEventListener("mouseenter", () => setLinkHovered(true));
        el.addEventListener("mouseleave", () => setLinkHovered(false));
      });
    };

    window.addEventListener("mousemove", updatePosition);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    // Initial attach
    addHoverEvents();

    // Re-attach periodically in case DOM updates
    const interval = setInterval(addHoverEvents, 2000);

    return () => {
      window.removeEventListener("mousemove", updatePosition);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      clearInterval(interval);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Outer cursor dot ring */}
      <div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-blue-500/30 pointer-events-none -translate-x-1/2 -translate-y-1/2 z-50 transition-transform duration-150 ease-out hidden md:block"
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${
            clicked ? 0.8 : linkHovered ? 1.5 : 1
          })`,
          backgroundColor: linkHovered ? "rgba(59, 130, 246, 0.05)" : "transparent",
        }}
      />
      {/* Inner solid mouse pointer dot */}
      <div
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-gradient-to-tr from-blue-500 to-violet-500 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 z-50 hidden md:block"
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        }}
      />
    </>
  );
}
