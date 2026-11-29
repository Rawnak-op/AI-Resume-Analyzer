import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Architectural dot-matrix backdrop with gentle cursor illumination.
 * Uses muted ink neutrals and a single subtle cobalt pointer radius.
 */
function BackgroundField() {
    const canvasRef = useRef(null);
    const prefersReducedMotion = useReducedMotion();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;

        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;

        let width = window.innerWidth;
        let height = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let rafId = 0;

        const targetPointer = { x: width * 0.5, y: height * 0.28, active: false };
        const smoothPointer = { x: width * 0.5, y: height * 0.28, strength: 0 };

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const renderFrame = () => {
            ctx.clearRect(0, 0, width, height);

            // Smooth pointer interpolation
            smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.12;
            smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.12;
            const targetStrength = targetPointer.active && !prefersReducedMotion ? 1 : 0;
            smoothPointer.strength += (targetStrength - smoothPointer.strength) * 0.1;

            // Subtle ambient top light falloff
            const ambient = ctx.createRadialGradient(
                width * 0.5,
                0,
                0,
                width * 0.5,
                0,
                Math.max(width, height) * 0.72
            );
            ambient.addColorStop(0, "rgba(79, 139, 255, 0.06)");
            ambient.addColorStop(0.55, "rgba(17, 20, 28, 0.02)");
            ambient.addColorStop(1, "rgba(11, 13, 20, 0)");
            ctx.fillStyle = ambient;
            ctx.fillRect(0, 0, width, height);

            // Cursor spotlight field
            if (smoothPointer.strength > 0.01) {
                const spotlight = ctx.createRadialGradient(
                    smoothPointer.x,
                    smoothPointer.y,
                    0,
                    smoothPointer.x,
                    smoothPointer.y,
                    260
                );
                spotlight.addColorStop(0, `rgba(79, 139, 255, ${0.06 * smoothPointer.strength})`);
                spotlight.addColorStop(1, "rgba(79, 139, 255, 0)");
                ctx.fillStyle = spotlight;
                ctx.fillRect(0, 0, width, height);
            }

            // Crisp architectural dot matrix
            const spacing = 28;
            const radius = 210;
            const cols = Math.ceil(width / spacing);
            const rows = Math.ceil(height / spacing);

            for (let row = 0; row <= rows; row += 1) {
                const y = row * spacing;
                for (let col = 0; col <= cols; col += 1) {
                    const x = col * spacing;
                    let influence = 0;

                    if (smoothPointer.strength > 0.01) {
                        const dx = x - smoothPointer.x;
                        const dy = y - smoothPointer.y;
                        const distSq = dx * dx + dy * dy;
                        if (distSq < radius * radius) {
                            const dist = Math.sqrt(distSq);
                            influence = (1 - dist / radius) * smoothPointer.strength;
                        }
                    }

                    if (influence > 0.02) {
                        const r = 1 + influence * 0.9;
                        ctx.fillStyle = `rgba(79, 139, 255, ${(0.08 + influence * 0.38).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.arc(x, y, r, 0, Math.PI * 2);
                        ctx.fill();
                    } else {
                        ctx.fillStyle = "rgba(238, 240, 245, 0.055)";
                        ctx.fillRect(x - 0.5, y - 0.5, 1.25, 1.25);
                    }
                }
            }
        };

        const loop = () => {
            renderFrame();
            if (!prefersReducedMotion) {
                rafId = window.requestAnimationFrame(loop);
            }
        };

        const onPointerMove = (e) => {
            targetPointer.x = e.clientX;
            targetPointer.y = e.clientY;
            targetPointer.active = true;
        };

        const onPointerLeave = () => {
            targetPointer.active = false;
        };

        const onVisibilityChange = () => {
            if (document.hidden) {
                window.cancelAnimationFrame(rafId);
            } else if (!prefersReducedMotion) {
                rafId = window.requestAnimationFrame(loop);
            }
        };

        resize();
        renderFrame();

        if (!prefersReducedMotion) {
            window.addEventListener("pointermove", onPointerMove, { passive: true });
            document.documentElement.addEventListener("mouseleave", onPointerLeave);
            document.addEventListener("visibilitychange", onVisibilityChange);
            rafId = window.requestAnimationFrame(loop);
        }

        window.addEventListener("resize", resize);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onPointerMove);
            document.documentElement.removeEventListener("mouseleave", onPointerLeave);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, [prefersReducedMotion]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        />
    );
}

export default BackgroundField;
