"use client";

import { useEffect } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  /** Text appended after the number, e.g. " pts" or " / 100" — kept as a plain string so this
   *  component stays serializable when rendered from a Server Component. */
  suffix?: string;
  className?: string;
}

/** Springs a numeric value in place — used for GW points, squad rating, team value, etc. */
export function AnimatedNumber({ value, suffix = "", className }: AnimatedNumberProps) {
  const spring = useSpring(0, { stiffness: 90, damping: 20, mass: 0.6 });
  const display = useTransform(spring, (v) => `${Math.round(v).toLocaleString()}${suffix}`);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span className={className}>{display}</motion.span>;
}
