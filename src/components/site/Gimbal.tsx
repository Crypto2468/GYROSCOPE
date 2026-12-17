/**
 * HOME HERO GYROSCOPE — a 3D gyroscope drawn with CSS: three rings and an
 * axis, each turning very slowly on its own axis. It stays fully on screen
 * at every size and stands still for visitors who prefer reduced motion.
 * Sizes and speeds are in globals.css (search for ".gyro").
 */
import { cn } from "@/lib/cn";

export function Gimbal({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("gyro", className)}>
      <div className="gyro-glow" />
      <div className="gyro-ring gyro-outer" />
      <div className="gyro-ring gyro-middle" />
      <div className="gyro-ring gyro-gold" />
      <div className="gyro-axis" />
      <div className="gyro-core" />
    </div>
  );
}
