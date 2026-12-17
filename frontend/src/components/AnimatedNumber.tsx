import { motion, useSpring, useTransform } from 'motion/react';
import { useEffect } from 'react';

/** Springs between values instead of jumping. */
export function AnimatedNumber({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 160, damping: 24 });
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString());

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
}
