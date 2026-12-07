"use client";

import { useEffect, useRef } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  type LucideProps,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type CursorArrowVariant = "up-right" | "down-right" | "right";

interface CursorArrowProps extends LucideProps {
  variant?: CursorArrowVariant;
}

const VARIANT_CONFIG: Record<
  CursorArrowVariant,
  {
    Icon: typeof ArrowUpRight;
    baseAngle: number;
    hoverAngle: number;
    reducedHoverClass: string;
  }
> = {
  "up-right": {
    Icon: ArrowUpRight,
    baseAngle: -45,
    hoverAngle: 45,
    reducedHoverClass: "motion-reduce:group-hover:rotate-45",
  },
  "down-right": {
    Icon: ArrowDownRight,
    baseAngle: 45,
    hoverAngle: -45,
    reducedHoverClass: "motion-reduce:group-hover:-rotate-45",
  },
  right: {
    Icon: ArrowRight,
    baseAngle: 0,
    hoverAngle: 0,
    reducedHoverClass: "",
  },
};

interface ArrowEntry {
  el: SVGSVGElement;
  hoverTarget: Element;
  baseAngle: number;
  hoverAngle: number;
  current: number;
  onEnter: () => void;
  onLeave: () => void;
}

const entries = new Set<ArrowEntry>();

let pointerX = 0;
let pointerY = 0;
let hasPointer = false;
let rafId: number | null = null;
let lastFrameTime = 0;
let listenersAttached = false;
let reducedMotionQuery: MediaQueryList | null = null;
let finePointerQuery: MediaQueryList | null = null;

function shortestDelta(from: number, to: number): number {
  return ((((to - from + 180) % 360) + 360) % 360) - 180;
}

function isTrackingEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (reducedMotionQuery?.matches) return false;
  if (finePointerQuery && !finePointerQuery.matches) return false;
  return true;
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastFrameTime = 0;
}

function resetAllArrows() {
  stopLoop();
  for (const entry of entries) {
    entry.current = 0;
    entry.el.style.rotate = "";
  }
}

function scheduleTick() {
  if (!isTrackingEnabled() || entries.size === 0) return;
  if (rafId === null) {
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }
}

function tick(now: number) {
  rafId = null;

  if (!isTrackingEnabled() || entries.size === 0) {
    resetAllArrows();
    return;
  }

  const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05);
  lastFrameTime = now;

  // Batch DOM reads first to avoid layout thrashing
  const measurements: Array<{
    entry: ArrowEntry;
    rect: DOMRect;
    hovered: boolean;
  }> = [];

  for (const entry of entries) {
    measurements.push({
      entry,
      rect: entry.el.getBoundingClientRect(),
      hovered: entry.hoverTarget.matches(":hover"),
    });
  }

  let needsMoreFrames = false;

  for (const { entry, rect, hovered } of measurements) {
    if (rect.width === 0 && rect.height === 0) continue;

    let rawTarget: number;
    let speed: number;

    if (hovered) {
      rawTarget = entry.hoverAngle;
      speed = 12;
    } else if (hasPointer) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = pointerX - cx;
      const dy = pointerY - cy;

      if (dx * dx + dy * dy < 1) {
        rawTarget = entry.current;
      } else {
        const cursorAngle = Math.atan2(dy, dx) * (180 / Math.PI);
        rawTarget = cursorAngle - entry.baseAngle;
      }
      speed = 22;
    } else {
      rawTarget = 0;
      speed = 12;
    }

    const delta = shortestDelta(entry.current, rawTarget);

    if (Math.abs(delta) < 0.08) {
      // Normalize angle cleanly once settled
      entry.current = hovered ? entry.hoverAngle : hasPointer ? rawTarget : 0;
      entry.el.style.rotate =
        entry.current === 0 ? "" : `${entry.current.toFixed(2)}deg`;
    } else {
      const factor = 1 - Math.exp(-speed * dt);
      entry.current += delta * factor;
      entry.el.style.rotate = `${entry.current.toFixed(2)}deg`;
      needsMoreFrames = true;
    }
  }

  if (needsMoreFrames) {
    rafId = requestAnimationFrame(tick);
  } else {
    lastFrameTime = 0;
  }
}

function handlePointerMove(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  pointerX = e.clientX;
  pointerY = e.clientY;
  hasPointer = true;
  scheduleTick();
}

function handlePointerLeaveWindow() {
  if (!hasPointer) return;
  hasPointer = false;
  scheduleTick();
}

function handleScroll() {
  if (!hasPointer) return;
  scheduleTick();
}

function handleMediaChange() {
  if (!isTrackingEnabled()) {
    resetAllArrows();
  } else if (hasPointer) {
    scheduleTick();
  }
}

function attachGlobalListeners() {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;

  reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.documentElement.addEventListener(
    "mouseleave",
    handlePointerLeaveWindow,
  );
  window.addEventListener("blur", handlePointerLeaveWindow);
  window.addEventListener("scroll", handleScroll, {
    passive: true,
    capture: true,
  });
  reducedMotionQuery.addEventListener("change", handleMediaChange);
  finePointerQuery.addEventListener("change", handleMediaChange);
}

function detachGlobalListeners() {
  if (!listenersAttached || typeof window === "undefined") return;
  listenersAttached = false;

  stopLoop();
  window.removeEventListener("pointermove", handlePointerMove);
  document.documentElement.removeEventListener(
    "mouseleave",
    handlePointerLeaveWindow,
  );
  window.removeEventListener("blur", handlePointerLeaveWindow);
  window.removeEventListener("scroll", handleScroll, { capture: true });
  reducedMotionQuery?.removeEventListener("change", handleMediaChange);
  finePointerQuery?.removeEventListener("change", handleMediaChange);
  reducedMotionQuery = null;
  finePointerQuery = null;
}

export function CursorArrow({
  variant = "up-right",
  className,
  ...props
}: CursorArrowProps) {
  const ref = useRef<SVGSVGElement>(null);
  const { Icon, baseAngle, hoverAngle, reducedHoverClass } =
    VARIANT_CONFIG[variant];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const hoverTarget =
      el.closest("a, button, [data-cursor-arrow-group]") ?? el;

    const onEnter = () => scheduleTick();
    const onLeave = () => scheduleTick();

    const entry: ArrowEntry = {
      el,
      hoverTarget,
      baseAngle,
      hoverAngle,
      current: 0,
      onEnter,
      onLeave,
    };

    if (entries.size === 0) {
      attachGlobalListeners();
    }
    entries.add(entry);
    hoverTarget.addEventListener("pointerenter", onEnter);
    hoverTarget.addEventListener("pointerleave", onLeave);

    if (hasPointer && isTrackingEnabled()) {
      scheduleTick();
    }

    return () => {
      hoverTarget.removeEventListener("pointerenter", onEnter);
      hoverTarget.removeEventListener("pointerleave", onLeave);
      entries.delete(entry);
      el.style.rotate = "";
      if (entries.size === 0) {
        detachGlobalListeners();
      }
    };
  }, [baseAngle, hoverAngle]);

  return (
    <Icon
      ref={ref}
      className={cn("origin-center", reducedHoverClass, className)}
      {...props}
    />
  );
}
