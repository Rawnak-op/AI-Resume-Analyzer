import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import InteractiveCard from "./ui/InteractiveCard";

function SkillTag({ text, type }) {
    const isMatched = type === "success";

    return (
        <motion.span
            whileHover={{ y: -1 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                isMatched
                    ? "border-[#34D399]/25 bg-[#34D399]/10 text-[#A7F3D0] hover:border-[#34D399]/45"
                    : "border-[#F87171]/25 bg-[#F87171]/10 text-[#FECACA] hover:border-[#F87171]/45"
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    isMatched ? "bg-[#34D399]" : "bg-[#F87171]"
                }`}
            />
            {text}
        </motion.span>
    );
}

function SkillsCard({ result }) {
    const [tier, setTier] = useState("required");

    const tiers = [
        {
            id: "required",
            label: "Required",
            matched: result.matched_required ?? [],
            missing: result.missing_required ?? [],
        },
        {
            id: "preferred",
            label: "Preferred",
            matched: result.matched_preferred ?? [],
            missing: result.missing_preferred ?? [],
        },
        {
            id: "optional",
            label: "Optional",
            matched: result.matched_optional ?? [],
            missing: result.missing_optional ?? [],
        },
    ];

    const hasSecondaryTiers =
        tiers[1].matched.length +
            tiers[1].missing.length +
            tiers[2].matched.length +
            tiers[2].missing.length >
        0;

    const currentTier = tiers.find((t) => t.id === tier) ?? tiers[0];

    return (
        <InteractiveCard padding="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#EEF0F5]/[0.08]">
                <div>
                    <h2 className="text-lg font-medium tracking-[-0.01em] text-[#EEF0F5]">
                        Skill alignment
                    </h2>
                    <p className="text-xs text-[#7A8296]">
                        Direct comparison between parsed resume skills and role requirements
                    </p>
                </div>

                {hasSecondaryTiers && (
                    <div className="flex items-center gap-1 rounded-lg border border-[#EEF0F5]/[0.08] bg-[#0B0D14] p-1">
                        {tiers.map((t) => {
                            const count = t.matched.length + t.missing.length;
                            const isActive = tier === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setTier(t.id)}
                                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                                        isActive
                                            ? "bg-[#1A1E28] text-[#EEF0F5]"
                                            : "text-[#7A8296] hover:text-[#A3A9B8]"
                                    }`}
                                >
                                    {t.label}
                                    <span className="ml-1.5 font-mono-tabular text-[11px] text-[#7A8296]">
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Matched */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle2
                                size={16}
                                strokeWidth={1.5}
                                className="text-[#34D399]"
                            />
                            <h3 className="text-sm font-medium text-[#EEF0F5]">
                                Matched skills
                            </h3>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#7A8296]">
                            {currentTier.matched.length}
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {currentTier.matched.length ? (
                            currentTier.matched.map((skill) => (
                                <SkillTag key={skill} text={skill} type="success" />
                            ))
                        ) : (
                            <p className="text-sm text-[#7A8296]">
                                No matched skills in this tier
                            </p>
                        )}
                    </div>
                </div>

                {/* Missing */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <XCircle
                                size={16}
                                strokeWidth={1.5}
                                className="text-[#F87171]"
                            />
                            <h3 className="text-sm font-medium text-[#EEF0F5]">
                                Missing skills
                            </h3>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#7A8296]">
                            {currentTier.missing.length}
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {currentTier.missing.length ? (
                            currentTier.missing.map((skill) => (
                                <SkillTag key={skill} text={skill} type="danger" />
                            ))
                        ) : (
                            <p className="text-sm text-[#34D399]">
                                All skills in this tier are covered
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </InteractiveCard>
    );
}

export default SkillsCard;
