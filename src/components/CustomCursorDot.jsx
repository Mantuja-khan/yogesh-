import { useEffect, useRef } from "react";

/**
 * Small circle indicator positioned directly on the cursor's main point.
 * Automatically hidden on touch devices and when the pointer leaves the viewport.
 */
export function CustomCursorDot() {
  const dotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const dot = dotRef.current;
    if (!dot) return;

    let visible = false;

    const show = () => {
      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
      }
    };

    const hide = () => {
      visible = false;
      dot.style.opacity = "0";
    };

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") {
        hide();
        return;
      }
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      show();

      const target = e.target;
      const isInteractive =
        target &&
        typeof target.closest === "function" &&
        Boolean(target.closest("a, button, [role='button'], input, textarea, select"));
      dot.classList.toggle("is-interactive", isInteractive);
    };

    const onPointerDown = () => dot.classList.add("is-pressed");
    const onPointerUp = () => dot.classList.remove("is-pressed");

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return <div ref={dotRef} className="cursor-point-circle" aria-hidden="true" />;
}
