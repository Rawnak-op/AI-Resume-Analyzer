import { Check } from "lucide-react";
import { motion } from "framer-motion";
import BrandLogo from "./BrandLogo";

function StepItem({ index, label, completed, active }) {
    return (
        <div className="flex items-center gap-2">
            <span
                className={`flex h-5 w-5 items-center justify-center rounded-md border font-mono-tabular text-[11px] transition-colors duration-200 ${
                    completed
                        ? "border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]"
                        : active
                        ? "border-[#4F8BFF]/50 bg-[#4F8BFF]/15 text-[#4F8BFF]"
                        : "border-[#EEF0F5]/10 bg-[#11141C] text-[#7A8296]"
                }`}
            >
                {completed ? <Check size={12} strokeWidth={2} /> : index}
            </span>
            <span
                className={`text-xs font-medium transition-colors duration-200 ${
                    completed || active ? "text-[#EEF0F5]" : "text-[#7A8296]"
                }`}
            >
                {label}
            </span>
        </div>
    );
}

function Header({ stage = {} }) {
    const {
        hasResume = false,
        hasJD = false,
        hasAnalysis = false,
        hasRewrite = false,
    } = stage;

    const uploadDone = hasResume && hasJD;
    const analyzeActive = uploadDone && !hasAnalysis;
    const rewriteActive = hasAnalysis && !hasRewrite;

    return (
        <header className="sticky top-0 z-40 border-b border-[#EEF0F5]/[0.08] bg-[#07080D]/85 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6"
            >
                {/* Brand */}
                <div className="flex items-center gap-2.5">
                    <BrandLogo size={32} className="shrink-0" />
                    <span className="text-[15px] font-medium tracking-[-0.01em] text-[#EEF0F5]">
                        Resume Matcher
                    </span>
                </div>

                {/* Live workflow pipeline indicator */}
                <nav
                    aria-label="Analysis workflow"
                    className="hidden sm:flex items-center gap-3"
                >
                    <StepItem
                        index="01"
                        label="Upload"
                        completed={uploadDone}
                        active={!uploadDone}
                    />
                    <span className="h-px w-5 bg-[#EEF0F5]/12" aria-hidden="true" />
                    <StepItem
                        index="02"
                        label="Analyze"
                        completed={hasAnalysis}
                        active={analyzeActive}
                    />
                    <span className="h-px w-5 bg-[#EEF0F5]/12" aria-hidden="true" />
                    <StepItem
                        index="03"
                        label="Rewrite"
                        completed={hasRewrite}
                        active={rewriteActive}
                    />
                </nav>

                {/* Compact mobile progress indicator */}
                <div className="flex sm:hidden items-center gap-1.5 font-mono-tabular text-xs text-[#A3A9B8]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#4F8BFF]" />
                    <span>
                        {hasRewrite
                            ? "3 / 3"
                            : hasAnalysis
                            ? "2 / 3"
                            : uploadDone
                            ? "1 / 3"
                            : "Ready"}
                    </span>
                </div>
            </motion.div>
        </header>
    );
}

export default Header;
