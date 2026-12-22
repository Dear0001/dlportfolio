"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

/**
 * Pan and zoom for a fixed-size drawing inside a viewport.
 *
 * Inline, the viewport is as tall as the drawing at "fit" scale, plain wheel
 * scrolls the page and Ctrl/Cmd + wheel (or a trackpad pinch) zooms. Touch
 * uses `touch-action: pan-y`, so vertical swipes still scroll the page while
 * horizontal drags pan the drawing. In fullscreen, wheel pans, one finger
 * drags and two fingers pinch.
 */

export type View = { x: number; y: number; k: number };
type Size = { w: number; h: number };

const MAX_ZOOM = 2;
const DRAG_THRESHOLD = 4;
/** Pixels of the drawing that always stay inside the viewport. */
const KEEP_VISIBLE = 80;

const clampNum = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function useZoomPan(viewport: RefObject<HTMLDivElement | null>, content: Size | null, full: boolean) {
  const [box, setBox] = useState<Size>({ w: 0, h: 0 });
  const [view, setViewState] = useState<View>({ x: 0, y: 0, k: 1 });
  const [dragging, setDragging] = useState(false);
  const viewRef = useRef(view);
  const moved = useRef(false); // the user has panned or zoomed since the last fit
  const suppressClick = useRef(false);

  // Inline the viewport height follows the drawing; in fullscreen it fills the screen.
  const inlineScale = content && box.w ? Math.min(1, box.w / content.w) : 1;
  const inlineHeight = content ? Math.ceil(content.h * inlineScale) : undefined;
  const height = full ? box.h : (inlineHeight ?? 0);
  const fitScale = content && box.w ? (full ? Math.min(1, box.w / content.w, box.h / content.h) : inlineScale) : 1;
  const minScale = Math.min(fitScale, 0.5) * 0.8;

  // Read by event handlers and effects; refreshed after every render.
  const limits = useRef({ content, box: { w: box.w, h: height }, minScale });
  useLayoutEffect(() => {
    limits.current = { content, box: { w: box.w, h: height }, minScale };
  });

  const setView = useCallback((next: View | ((v: View) => View)) => {
    const { content, box, minScale } = limits.current;
    const v = typeof next === "function" ? next(viewRef.current) : next;
    const k = clampNum(v.k, minScale, MAX_ZOOM);
    const w = (content?.w ?? 0) * k;
    const h = (content?.h ?? 0) * k;
    const clamped = {
      k,
      x: clampNum(v.x, Math.min(0, KEEP_VISIBLE - w), Math.max(0, box.w - KEEP_VISIBLE)),
      y: clampNum(v.y, Math.min(0, KEEP_VISIBLE - h), Math.max(0, box.h - KEEP_VISIBLE)),
    };
    viewRef.current = clamped;
    setViewState(clamped);
  }, []);

  const fit = useCallback(() => {
    if (!content || !box.w) return;
    moved.current = false;
    const k = fitScale;
    setView({ k, x: (box.w - content.w * k) / 2, y: Math.max(0, (height - content.h * k) / 2) });
  }, [content, box.w, height, fitScale, setView]);

  /** Actual size, from the top left (centred if it fits). */
  const reset = useCallback(() => {
    if (!content) return;
    moved.current = true;
    setView({ k: 1, x: Math.max(0, (box.w - content.w) / 2), y: Math.max(0, (height - content.h) / 2) });
  }, [content, box.w, height, setView]);

  const zoomAt = useCallback(
    (factor: number, px?: number, py?: number) => {
      moved.current = true;
      const { box } = limits.current;
      const cx = px ?? box.w / 2;
      const cy = py ?? box.h / 2;
      setView((v) => {
        const k = clampNum(v.k * factor, limits.current.minScale, MAX_ZOOM);
        return { k, x: cx - ((cx - v.x) * k) / v.k, y: cy - ((cy - v.y) * k) / v.k };
      });
    },
    [setView],
  );

  // Track the viewport's size.
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewport]);

  // Refit when the size changes, unless the user has moved the view.
  useEffect(() => {
    if (!moved.current) fit();
    else setView((v) => v); // re-clamp
  }, [fit, setView]);

  // Entering or leaving fullscreen starts from a fitted view.
  useEffect(() => {
    moved.current = false;
  }, [full]);

  // Wheel: native listener, since React's is passive and cannot prevent scrolling.
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomAt(Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
      } else if (full) {
        e.preventDefault();
        moved.current = true;
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [viewport, full, zoomAt, setView]);

  /* ---------- drag and pinch ---------- */

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; view: View; dist: number; active: boolean } | null>(null);

  const startGesture = () => {
    const pts = [...pointers.current.values()];
    const x = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const y = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { x, y, view: viewRef.current, dist, active: gesture.current?.active ?? false };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Inline, pinch belongs to the page; only fullscreen takes two fingers.
    if (pointers.current.size >= (full ? 2 : 1)) return;
    const r = e.currentTarget.getBoundingClientRect();
    pointers.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    suppressClick.current = false;
    startGesture();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    pointers.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    const x = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const y = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    if (!g.active) {
      if (Math.hypot(x - g.x, y - g.y) < DRAG_THRESHOLD && pts.length < 2) return;
      g.active = true;
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    moved.current = true;
    const s = g.view;
    if (pts.length > 1 && g.dist > 0) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const k = clampNum((s.k * dist) / g.dist, limits.current.minScale, MAX_ZOOM);
      setView({ k, x: x - ((g.x - s.x) * k) / s.k, y: y - ((g.y - s.y) * k) / s.k });
    } else {
      setView({ k: s.k, x: s.x + x - g.x, y: s.y + y - g.y });
    }
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (pointers.current.size) {
      startGesture(); // carry on with the remaining finger
    } else {
      gesture.current = null;
      setDragging(false);
    }
  };

  /** True once if the last pointer interaction was a drag, so the click after it is ignored. */
  const consumeDrag = () => {
    const was = suppressClick.current;
    suppressClick.current = false;
    return was;
  };

  return {
    view,
    height: full ? undefined : inlineHeight,
    ready: content !== null && box.w > 0,
    dragging,
    fit,
    reset,
    zoomIn: () => zoomAt(1.25),
    zoomOut: () => zoomAt(0.8),
    consumeDrag,
    handlers: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd },
  };
}
