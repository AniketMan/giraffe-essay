// =============================================================
// DamageCounter — Fixed sidebar that tallies unauthorized actions
// Design: Dark Cinematic Documentary / Brutalist Editorial
// Increments as user scrolls past damage chapters
// =============================================================

import { useEffect, useRef, useState } from "react";

interface DamageCounterProps {
  count: number;
}

export default function DamageCounter({ count }: DamageCounterProps) {
  const prevRef = useRef(count);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (count !== prevRef.current) {
      prevRef.current = count;
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 600);
      return () => clearTimeout(t);
    }
  }, [count]);

  return (
    <div className="damage-counter" aria-label={`Unauthorized actions: ${count}`}>
      <div className="damage-counter-label">UNAUTHORIZED ACTIONS</div>
      <div
        className="damage-counter-number"
        style={{
          transform: flash ? "scale(1.4)" : "scale(1)",
          transition: "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        {count}
      </div>
      <div
        className="damage-counter-label"
        style={{ color: "#cc3333", opacity: 0.6 }}
      >
        COMMITTED
      </div>
    </div>
  );
}
