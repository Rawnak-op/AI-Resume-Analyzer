import { Check, AlertTriangle, Lightbulb } from "lucide-react";
import InteractiveCard from "./ui/InteractiveCard";

function InsightColumn({ title, icon: Icon, iconColor, borderAccent, items, emptyText }) {
    return (
        <InteractiveCard tilt={true} padding="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Icon size={16} strokeWidth={1.5} className={iconColor} />
                    <h3 className="text-base font-medium text-[#EEF0F5]">{title}</h3>
                </div>
                <span className="font-mono-tabular text-xs text-[#7A8296]">
                    {items.length}
                </span>
            </div>

            <div className="space-y-2.5">
                {items.length ? (
                    items.map((item, index) => (
                        <div
                            key={index}
                            className={`rounded-lg border border-[#EEF0F5]/[0.06] border-l-2 ${borderAccent} bg-[#161A24] p-3.5 text-sm leading-relaxed text-[#A3A9B8] transition-colors duration-150 hover:text-[#EEF0F5]`}
                        >
                            {item}
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-[#7A8296]">{emptyText}</p>
                )}
            </div>
        </InteractiveCard>
    );
}

function RecommendationCard({ result }) {
    return (
        <div className="grid lg:grid-cols-3 gap-5">
            <InsightColumn
                title="Strengths"
                icon={Check}
                iconColor="text-[#34D399]"
                borderAccent="border-l-[#34D399]"
                items={result.strengths ?? []}
                emptyText="No strengths detected"
            />
            <InsightColumn
                title="Weaknesses"
                icon={AlertTriangle}
                iconColor="text-[#F87171]"
                borderAccent="border-l-[#F87171]"
                items={result.weaknesses ?? []}
                emptyText="No weaknesses detected"
            />
            <InsightColumn
                title="Recommendations"
                icon={Lightbulb}
                iconColor="text-[#4F8BFF]"
                borderAccent="border-l-[#4F8BFF]"
                items={result.recommendations ?? []}
                emptyText="No recommendations available"
            />
        </div>
    );
}

export default RecommendationCard;
