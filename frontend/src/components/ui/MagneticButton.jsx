import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

const VARIANT_CLASSES = {
    primary:
        "bg-[#EEF0F5] text-[#0B0D14] hover:bg-white border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]",
    accent:
        "bg-[#4F8BFF] text-[#07080D] hover:bg-[#669BFF] border border-[#79AAFF]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]",
    secondary:
        "bg-[#1A1E28] text-[#EEF0F5] hover:bg-[#222735] border border-[#EEF0F5]/[0.12] hover:border-[#EEF0F5]/[0.2] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
    ghost:
        "bg-transparent text-[#A3A9B8] hover:text-[#EEF0F5] hover:bg-[#EEF0F5]/[0.06] border border-transparent",
};

/**
 * Magnetic interactive button with damped spring cursor attraction,
 * tactile press feedback, and accessible keyboard focus styling.
 */
function MagneticButton({
    children,
    variant = "primary",
    strength = 0.24,
    maxOffset = 7,
    disabled = false,
    className = "",
    onClick,
    type = "button",
    ...rest
}) {
    const buttonRef = useRef(null);
    const prefersReducedMotion = useReducedMotion();
    const [hovered, setHovered] = useState(false);

    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);

    const springX = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.4 });
    const springY = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.4 });

    const clamp = (val, limit) => Math.max(-limit, Math.min(limit, val));

    const handlePointerMove = (e) => {
        if (disabled || prefersReducedMotion) return;
        const el = buttonRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);

        rawX.set(clamp(relX * strength, maxOffset));
        rawY.set(clamp(relY * strength, maxOffset));
    };

    const handlePointerEnter = () => {
        if (!disabled) setHovered(true);
    };

    const handlePointerLeave = () => {
        setHovered(false);
        rawX.set(0);
        rawY.set(0);
    };

    return (
        <motion.button
            ref={buttonRef}
            type={type}
            disabled={disabled}
            data-magnetic={!disabled ? "true" : undefined}
            onClick={onClick}
            onPointerMove={handlePointerMove}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
            whileTap={disabled || prefersReducedMotion ? undefined : { scale: 0.975 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={`relative inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-[background-color,border-color,color,opacity] duration-150 select-none overflow-hidden cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F8BFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D14] ${
                VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary
            } ${className}`}
            {...rest}
        >
            {/* Subtle diagonal sheen sweep on hover */}
            {!disabled && !prefersReducedMotion && (
                <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{
                        x: hovered ? "140%" : "-140%",
                        opacity: hovered ? 0.25 : 0,
                    }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
            )}

            <span className="relative z-10 inline-flex items-center justify-center gap-2">
                {children}
            </span>
        </motion.button>
    );
}

export default MagneticButton;
