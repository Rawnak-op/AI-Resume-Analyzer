import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

function ProgressBar({
    title,
    value,
    max = 20,
    isAccent = false,
    isExpanded = false,
    onToggle,
    index = 0,
}) {
    const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
    const percentage = Math.round(ratio * 100);
    const gap = Math.max(max - value, 0);

    let barColor = "bg-[#475569]";
    if (isAccent || isExpanded) {
        barColor = "bg-[#4F8BFF]";
    } else if (percentage >= 80) {
        barColor = "bg-[#34D399]/80";
    } else if (percentage < 50) {
        barColor = "bg-[#F87171]/75";
    }

    return (
        <div
            data-interactive="true"
            role="button"
            tabIndex={0}
            aria-expanded={isExpanded}
            onClick={onToggle}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggle?.();
                }
            }}
            className={`group rounded-xl border px-4 py-3.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F8BFF] ${
                isExpanded
                    ? "border-[#4F8BFF]/40 bg-[#161A24]"
                    : "border-[#EEF0F5]/[0.06] bg-[#161A24]/50 hover:border-[#EEF0F5]/[0.14] hover:bg-[#161A24]"
            }`}
        >
            <div className="flex items-center justify-between gap-4 mb-2.5">
                <div className="flex items-center gap-2.5">
                    <span className="text-sm font-medium text-[#EEF0F5]">{title}</span>
                    <span className="font-mono-tabular text-xs text-[#7A8296]">
                        {percentage}%
                    </span>
                </div>

                <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular text-sm text-[#A3A9B8]">
                        <span className="text-[#EEF0F5]">{value.toFixed(2)}</span>
                        <span className="text-[#7A8296]"> / {max}</span>
                    </span>
                    <ChevronDown
                        size={15}
                        strokeWidth={1.5}
                        className={`text-[#7A8296] transition-transform duration-200 ${
                            isExpanded ? "rotate-180 text-[#4F8BFF]" : "group-hover:text-[#A3A9B8]"
                        }`}
                    />
                </div>
            </div>

            {/* GPU-accelerated scaleX bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0D14]">
                <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: ratio }}
                    transition={{
                        duration: 0.7,
                        delay: Math.min(index * 0.05, 0.3),
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ transformOrigin: "left center" }}
                    className={`h-full w-full rounded-full transition-colors duration-200 ${barColor}`}
                />
            </div>

            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="mt-3 pt-3 border-t border-[#EEF0F5]/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A3A9B8]">
                            <span>
                                Weight share:{" "}
                                <span className="font-mono-tabular text-[#EEF0F5]">
                                    {max}%
                                </span>{" "}
                                of total ATS score
                            </span>
                            <span>
                                Available upside:{" "}
                                <span className="font-mono-tabular text-[#EEF0F5]">
                                    +{gap.toFixed(2)} pts
                                </span>
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default ProgressBar;
