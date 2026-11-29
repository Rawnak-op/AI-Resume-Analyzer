import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

/**
 * Tactile interactive card surface with cursor-tracked radial border sheen,
 * interior spotlight (via CSS custom properties for zero-rerender tracking),
 * and optional micro-3D tilt.
 */
function InteractiveCard({
    children,
    className = "",
    tilt = false,
    interactive = false,
    padding = "p-6",
    ...rest
}) {
    const cardRef = useRef(null);
    const prefersReducedMotion = useReducedMotion();
    const [hovered, setHovered] = useState(false);

    const rawRotateX = useMotionValue(0);
    const rawRotateY = useMotionValue(0);
    const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24 });
    const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24 });

    const handlePointerMove = (e) => {
        const el = cardRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        el.style.setProperty("--spot-x", `${x}px`);
        el.style.setProperty("--spot-y", `${y}px`);

        if (tilt && !prefersReducedMotion) {
            const normX = (x / rect.width - 0.5) * 2;
            const normY = (y / rect.height - 0.5) * 2;
            rawRotateX.set(-normY * 1.6);
            rawRotateY.set(normX * 1.6);
        }
    };

    const handlePointerEnter = () => {
        setHovered(true);
    };

    const handlePointerLeave = () => {
        setHovered(false);
        rawRotateX.set(0);
        rawRotateY.set(0);
    };

    return (
        <motion.div
            ref={cardRef}
            data-interactive={interactive ? "true" : undefined}
            onPointerMove={handlePointerMove}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            style={{
                "--spot-x": "50%",
                "--spot-y": "50%",
                ...(tilt && !prefersReducedMotion
                    ? {
                          transformPerspective: 1100,
                          rotateX,
                          rotateY,
                      }
                    : {}),
            }}
            className={`relative rounded-2xl bg-[#11141C]/95 border border-[#EEF0F5]/[0.08] transition-[border-color,background-color] duration-200 ${
                hovered ? "border-[#EEF0F5]/[0.14]" : ""
            } ${padding} ${className}`}
            {...rest}
        >
            {/* Pointer-tracked hairline border highlight */}
            {!prefersReducedMotion && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-200"
                    style={{
                        opacity: hovered ? 1 : 0,
                        background:
                            "radial-gradient(300px circle at var(--spot-x) var(--spot-y), rgba(79, 139, 255, 0.34), transparent 68%)",
                        WebkitMask:
                            "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                        WebkitMaskComposite: "xor",
                        maskComposite: "exclude",
                        padding: "1px",
                    }}
                />
            )}

            {/* Pointer-tracked surface sheen */}
            {!prefersReducedMotion && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                    style={{
                        opacity: hovered ? 1 : 0,
                        background:
                            "radial-gradient(420px circle at var(--spot-x) var(--spot-y), rgba(79, 139, 255, 0.065), transparent 65%)",
                    }}
                />
            )}

            {/* Subtle top hairline highlight */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#EEF0F5]/12 to-transparent"
            />

            <div className="relative z-10">{children}</div>
        </motion.div>
    );
}

export default InteractiveCard;
