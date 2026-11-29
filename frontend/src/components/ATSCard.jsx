import { useEffect, useState } from "react";
import { Gauge } from "lucide-react";
import { motion, useMotionValue, animate } from "framer-motion";
import InteractiveCard from "./ui/InteractiveCard";
import MagneticButton from "./ui/MagneticButton";

const DIMENSION_META = [
    { key: "semantic", label: "Semantic match", max: 20 },
    { key: "skills", label: "Skills", max: 25 },
    { key: "experience", label: "Experience", max: 15 },
    { key: "projects", label: "Projects", max: 10 },
    { key: "keywords", label: "Keywords", max: 10 },
    { key: "sections", label: "Resume sections", max: 10 },
    { key: "quality", label: "Resume quality", max: 10 },
];

function ATSCard({ result, onRewrite, rewriteLoading, hasRewrite }) {
    const score = result.total_score ?? 0;

    let statusColor = "text-[#F87171]";
    let strokeHex = "#F87171";
    let statusBg = "bg-[#F87171]/10 border-[#F87171]/25";
    let status = "Needs improvement";

    if (score >= 80) {
        statusColor = "text-[#34D399]";
        strokeHex = "#34D399";
        statusBg = "bg-[#34D399]/10 border-[#34D399]/25";
        status = "Strong match";
    } else if (score >= 60) {
        statusColor = "text-[#FBBF24]";
        strokeHex = "#FBBF24";
        statusBg = "bg-[#FBBF24]/10 border-[#FBBF24]/25";
        status = "Competitive match";
    }

    const radius = 82;
    const circumference = 2 * Math.PI * radius;
    const progressOffset = circumference - (Math.min(Math.max(score, 0), 100) / 100) * circumference;

    // Animated score readout using Framer Motion animate()
    const count = useMotionValue(0);
    const [displayScore, setDisplayScore] = useState(0);

    useEffect(() => {
        const controls = animate(count, score, {
            duration: 1.1,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (latest) => setDisplayScore(latest),
        });
        return () => controls.stop();
    }, [score, count]);

    // Derived telemetry metrics from existing ATSAnalysis payload
    const matchedReq = result.matched_required?.length ?? 0;
    const missingReq = result.missing_required?.length ?? 0;
    const totalReq = matchedReq + missingReq;

    const breakdown = result.breakdown ?? {};
    const rankedDimensions = DIMENSION_META.map((d) => {
        const val = breakdown[d.key] ?? 0;
        const pct = d.max > 0 ? (val / d.max) * 100 : 0;
        return { ...d, val, pct };
    }).sort((a, b) => b.pct - a.pct);

    const strongest = rankedDimensions[0];
    const weakest = rankedDimensions[rankedDimensions.length - 1];

    // 36 precision dial ticks around the perimeter
    const ticks = Array.from({ length: 36 }, (_, i) => i * 10);

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            <InteractiveCard tilt={true} padding="p-6 sm:p-8" className="mt-8">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EEF0F5]/[0.08]">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/[0.08] text-[#A3A9B8]">
                            <Gauge size={16} strokeWidth={1.5} />
                        </span>
                        <div>
                            <h2 className="text-lg font-medium tracking-[-0.01em] text-[#EEF0F5]">
                                ATS match overview
                            </h2>
                            <p className="text-xs text-[#7A8296]">
                                Weighted compatibility across seven evaluation criteria
                            </p>
                        </div>
                    </div>

                    <span
                        className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium ${statusBg} ${statusColor}`}
                    >
                        <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: strokeHex }}
                        />
                        {status}
                    </span>
                </div>

                {/* Main two-part instrument layout */}
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Radial gauge */}
                    <div className="lg:col-span-5 flex flex-col items-center justify-center py-2">
                        <div className="relative flex items-center justify-center">
                            <svg
                                width="216"
                                height="216"
                                viewBox="0 0 216 216"
                                role="img"
                                aria-label={`ATS score ${score.toFixed(1)} out of 100`}
                            >
                                {/* Subtle perimeter dial ticks */}
                                {ticks.map((deg) => {
                                    const rad = (deg * Math.PI) / 180;
                                    const isMajor = deg % 90 === 0;
                                    const r1 = isMajor ? 98 : 100;
                                    const r2 = 104;
                                    return (
                                        <line
                                            key={deg}
                                            x1={108 + r1 * Math.cos(rad)}
                                            y1={108 + r1 * Math.sin(rad)}
                                            x2={108 + r2 * Math.cos(rad)}
                                            y2={108 + r2 * Math.sin(rad)}
                                            stroke={
                                                isMajor
                                                    ? "rgba(238,240,245,0.22)"
                                                    : "rgba(238,240,245,0.08)"
                                            }
                                            strokeWidth={isMajor ? 1.5 : 1}
                                        />
                                    );
                                })}

                                {/* Track */}
                                <circle
                                    cx="108"
                                    cy="108"
                                    r={radius}
                                    fill="none"
                                    stroke="#1A1E28"
                                    strokeWidth="12"
                                />

                                {/* Animated progress arc */}
                                <motion.circle
                                    cx="108"
                                    cy="108"
                                    r={radius}
                                    fill="none"
                                    stroke={strokeHex}
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                    strokeDasharray={circumference}
                                    initial={{ strokeDashoffset: circumference }}
                                    animate={{ strokeDashoffset: progressOffset }}
                                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                                    transform="rotate(-90 108 108)"
                                />
                            </svg>

                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="font-mono-tabular text-4xl font-medium tracking-[-0.03em] text-[#EEF0F5]">
                                    {displayScore.toFixed(1)}
                                </span>
                                <span className="mt-1 font-mono-tabular text-xs text-[#7A8296]">
                                    / 100 pts
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Summary telemetry tiles */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="rounded-xl border border-[#EEF0F5]/[0.07] bg-[#161A24] p-4 transition-colors duration-150 hover:border-[#EEF0F5]/[0.14]">
                                <p className="text-xs text-[#7A8296]">Required skills matched</p>
                                <p className="mt-2 font-mono-tabular text-2xl font-medium text-[#EEF0F5]">
                                    {matchedReq}
                                    <span className="text-sm text-[#7A8296]">
                                        {" "}
                                        / {totalReq}
                                    </span>
                                </p>
                            </div>

                            <div className="rounded-xl border border-[#EEF0F5]/[0.07] bg-[#161A24] p-4 transition-colors duration-150 hover:border-[#EEF0F5]/[0.14]">
                                <p className="text-xs text-[#7A8296]">Missing required skills</p>
                                <p
                                    className={`mt-2 font-mono-tabular text-2xl font-medium ${
                                        missingReq === 0 ? "text-[#34D399]" : "text-[#EEF0F5]"
                                    }`}
                                >
                                    {missingReq}
                                </p>
                            </div>

                            <div className="rounded-xl border border-[#EEF0F5]/[0.07] bg-[#161A24] p-4 transition-colors duration-150 hover:border-[#EEF0F5]/[0.14]">
                                <p className="text-xs text-[#7A8296]">Strongest dimension</p>
                                <div className="mt-2 flex items-baseline justify-between gap-2">
                                    <span className="text-sm font-medium text-[#EEF0F5] truncate">
                                        {strongest?.label ?? "—"}
                                    </span>
                                    <span className="font-mono-tabular text-sm text-[#34D399]">
                                        {strongest ? `${Math.round(strongest.pct)}%` : "—"}
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-xl border border-[#EEF0F5]/[0.07] bg-[#161A24] p-4 transition-colors duration-150 hover:border-[#EEF0F5]/[0.14]">
                                <p className="text-xs text-[#7A8296]">Highest leverage gap</p>
                                <div className="mt-2 flex items-baseline justify-between gap-2">
                                    <span className="text-sm font-medium text-[#EEF0F5] truncate">
                                        {weakest?.label ?? "—"}
                                    </span>
                                    <span className="font-mono-tabular text-sm text-[#FBBF24]">
                                        {weakest ? `${Math.round(weakest.pct)}%` : "—"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {onRewrite && !hasRewrite && (
                            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EEF0F5]/[0.08] bg-[#0B0D14]/70 px-4 py-3">
                                <p className="text-xs text-[#A3A9B8]">
                                    Ready to close missing skill and keyword gaps in a tailored draft
                                </p>
                                <MagneticButton
                                    variant="accent"
                                    onClick={onRewrite}
                                    disabled={rewriteLoading}
                                    className="px-3.5 py-2 text-xs"
                                >
                                    {rewriteLoading ? "Rewriting resume..." : "Generate rewrite"}
                                </MagneticButton>
                            </div>
                        )}
                    </div>
                </div>
            </InteractiveCard>
        </motion.div>
    );
}

export default ATSCard;
