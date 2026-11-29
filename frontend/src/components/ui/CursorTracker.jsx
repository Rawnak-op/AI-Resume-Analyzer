import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

/**
 * Precision pointer-tracking ring and reticle for fine-pointer desktop devices.
 * Automatically hides on touch devices, text inputs, and when reduced motion is preferred.
 */
function CursorTracker() {
    const prefersReducedMotion = useReducedMotion();
    const [enabled, setEnabled] = useState(false);
    const [visible, setVisible] = useState(false);
    const [mode, setMode] = useState("default"); // "default" | "interactive" | "hidden"
    const [pressed, setPressed] = useState(false);

    const rawX = useMotionValue(-100);
    const rawY = useMotionValue(-100);

    const ringX = useSpring(rawX, { stiffness: 360, damping: 32, mass: 0.35 });
    const ringY = useSpring(rawY, { stiffness: 360, damping: 32, mass: 0.35 });

    const dotX = useSpring(rawX, { stiffness: 800, damping: 40, mass: 0.1 });
    const dotY = useSpring(rawY, { stiffness: 800, damping: 40, mass: 0.1 });

    useEffect(() => {
        if (typeof window === "undefined" || prefersReducedMotion) return;

        const media = window.matchMedia("(pointer: fine)");
        const updateSupport = () => setEnabled(media.matches);
        updateSupport();
        media.addEventListener("change", updateSupport);

        return () => media.removeEventListener("change", updateSupport);
    }, [prefersReducedMotion]);

    useEffect(() => {
        if (!enabled) return;

        const onPointerMove = (e) => {
            rawX.set(e.clientX);
            rawY.set(e.clientY);
            setVisible(true);

            const target = e.target;
            if (!(target instanceof Element)) {
                setMode("default");
                return;
            }

            if (target.closest("textarea, input[type='text'], [contenteditable='true']")) {
                setMode("hidden");
                return;
            }

            if (
                target.closest(
                    "button:not(:disabled), a, [role='button'], [data-interactive='true'], [data-magnetic]"
                )
            ) {
                setMode("interactive");
                return;
            }

            setMode("default");
        };

        const onPointerDown = () => setPressed(true);
        const onPointerUp = () => setPressed(false);
        const onMouseLeave = () => setVisible(false);

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("pointerup", onPointerUp, { passive: true });
        document.documentElement.addEventListener("mouseleave", onMouseLeave);

        return () => {
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointerup", onPointerUp);
            document.documentElement.removeEventListener("mouseleave", onMouseLeave);
        };
    }, [enabled, rawX, rawY]);

    if (!enabled || !visible || mode === "hidden") {
        return null;
    }

    const isInteractive = mode === "interactive";
    const ringSize = isInteractive ? 36 : 24;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
        >
            {/* Outer tracking ring */}
            <motion.div
                style={{
                    x: ringX,
                    y: ringY,
                    translateX: "-50%",
                    translateY: "-50%",
                }}
                animate={{
                    width: ringSize,
                    height: ringSize,
                    scale: pressed ? 0.82 : 1,
                    borderColor: isInteractive
                        ? "rgba(79, 139, 255, 0.72)"
                        : "rgba(238, 240, 245, 0.24)",
                    backgroundColor: isInteractive
                        ? "rgba(79, 139, 255, 0.08)"
                        : "rgba(79, 139, 255, 0)",
                }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-0 left-0 rounded-full border"
            />

            {/* Precision inner reticle dot */}
            <motion.div
                style={{
                    x: dotX,
                    y: dotY,
                    translateX: "-50%",
                    translateY: "-50%",
                }}
                animate={{
                    scale: pressed ? 1.5 : isInteractive ? 0.65 : 1,
                    backgroundColor: isInteractive ? "#4f8bff" : "rgba(238, 240, 245, 0.75)",
                }}
                transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-0 left-0 h-1 w-1 rounded-full"
            />
        </div>
    );
}

export default CursorTracker;
