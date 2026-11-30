"use client";

import { useEffect, useState } from "react";
import { apiUrl } from "@/shared/api/client";

const SLOW_AFTER_MS = 10000;

export function ServerWakeNotice() {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => active && setWaking(true), SLOW_AFTER_MS);
    const done = () => {
      window.clearTimeout(timer);
      if (active) setWaking(false);
    };
    fetch(apiUrl("/health")).then(done, done);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (!waking) return null;
  return (
    <div role="status" className="border-b border-ra-line bg-ra-panel px-4 py-1.5 text-center text-xs text-ra-yellow">
      Despertando el servidor, la primera carga puede tardar unos 30 segundos.
    </div>
  );
}
