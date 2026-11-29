import { useState } from "react";
import { BarChart3 } from "lucide-react";
import ProgressBar from "./ProgressBar";
import InteractiveCard from "./ui/InteractiveCard";

const DIMENSIONS = [
    { key: "semantic", title: "Semantic match", max: 20 },
    { key: "skills", title: "Skills", max: 25 },
    { key: "experience", title: "Experience", max: 15 },
    { key: "projects", title: "Projects", max: 10 },
    { key: "keywords", title: "Keywords", max: 10 },
    { key: "sections", title: "Resume sections", max: 10 },
    { key: "quality", title: "Resume quality", max: 10 },
];

function BreakdownCard({ result }) {
    const b = result.breakdown ?? {};
    const [expandedKey, setExpandedKey] = useState("skills");

    // Identify highest relative dimension to highlight in accent
    const topKey = DIMENSIONS.reduce((best, item) => {
        const currentRatio = (b[item.key] ?? 0) / item.max;
        const bestRatio = (b[best] ?? 0) / (DIMENSIONS.find((d) => d.key === best)?.max || 1);
        return currentRatio > bestRatio ? item.key : best;
    }, DIMENSIONS[0].key);

    return (
        <InteractiveCard padding="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/[0.08] text-[#A3A9B8]">
                        <BarChart3 size={16} strokeWidth={1.5} />
                    </span>
                    <div>
                        <h2 className="text-lg font-medium tracking-[-0.01em] text-[#EEF0F5]">
                            Score breakdown
                        </h2>
                        <p className="text-xs text-[#7A8296]">
                            Select any dimension to inspect weight share and point upside
                        </p>
                    </div>
                </div>

                <span className="font-mono-tabular text-xs text-[#A3A9B8]">
                    Total {(result.total_score ?? 0).toFixed(1)} / 100
                </span>
            </div>

            <div className="space-y-3">
                {DIMENSIONS.map((dim, index) => (
                    <ProgressBar
                        key={dim.key}
                        index={index}
                        title={dim.title}
                        value={b[dim.key] ?? 0}
                        max={dim.max}
                        isAccent={dim.key === topKey}
                        isExpanded={expandedKey === dim.key}
                        onToggle={() =>
                            setExpandedKey((prev) => (prev === dim.key ? null : dim.key))
                        }
                    />
                ))}
            </div>
        </InteractiveCard>
    );
}

export default BreakdownCard;
