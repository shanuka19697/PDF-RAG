"use client";

interface CircleRippleProps {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  isDark: boolean;
}

export function CircleRipple({ active, x, y, radius, isDark }: CircleRippleProps) {
  if (!active) return null;

  return (
    <div
      className="circle-fill-ripple"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${radius * 2}px`,
        height: `${radius * 2}px`,
        backgroundColor: isDark ? "#020617" : "#f8fafc",
      }}
    />
  );
}
