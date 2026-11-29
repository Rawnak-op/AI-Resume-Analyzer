import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { FileText, Copy, Check, Download, Code2, Eye } from "lucide-react";
import { motion } from "framer-motion";
import InteractiveCard from "./ui/InteractiveCard";
import MagneticButton from "./ui/MagneticButton";

function RewriteCard({ rewrite }) {
    const [copied, setCopied] = useState(false);
    const [viewMode, setViewMode] = useState("preview"); // "preview" | "raw"

    const handleCopy = async () => {
        await navigator.clipboard.writeText(rewrite);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([rewrite], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "rewritten-resume.md";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            <InteractiveCard padding="p-6 sm:p-8" className="mt-8">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#EEF0F5]/[0.08]">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/[0.08] text-[#4F8BFF]">
                            <FileText size={16} strokeWidth={1.5} />
                        </span>
                        <div>
                            <h2 className="text-lg font-medium tracking-[-0.01em] text-[#EEF0F5]">
                                Tailored resume rewrite
                            </h2>
                            <p className="text-xs text-[#7A8296]">
                                Optimized wording and structure preserving your original facts
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Preview / Markdown mode switcher */}
                        <div className="flex items-center gap-1 rounded-lg border border-[#EEF0F5]/[0.08] bg-[#0B0D14] p-1">
                            <button
                                type="button"
                                onClick={() => setViewMode("preview")}
                                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                                    viewMode === "preview"
                                        ? "bg-[#1A1E28] text-[#EEF0F5]"
                                        : "text-[#7A8296] hover:text-[#A3A9B8]"
                                }`}
                            >
                                <Eye size={13} strokeWidth={1.5} />
                                Preview
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("raw")}
                                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                                    viewMode === "raw"
                                        ? "bg-[#1A1E28] text-[#EEF0F5]"
                                        : "text-[#7A8296] hover:text-[#A3A9B8]"
                                }`}
                            >
                                <Code2 size={13} strokeWidth={1.5} />
                                Markdown
                            </button>
                        </div>

                        <MagneticButton
                            variant="secondary"
                            onClick={handleDownload}
                            className="px-3 py-1.5 text-xs"
                        >
                            <Download size={14} strokeWidth={1.5} />
                            Export .md
                        </MagneticButton>

                        <MagneticButton
                            variant="primary"
                            onClick={handleCopy}
                            className="px-3 py-1.5 text-xs"
                        >
                            {copied ? (
                                <Check size={14} strokeWidth={1.5} />
                            ) : (
                                <Copy size={14} strokeWidth={1.5} />
                            )}
                            {copied ? "Copied" : "Copy"}
                        </MagneticButton>
                    </div>
                </div>

                {viewMode === "raw" ? (
                    <pre className="overflow-x-auto rounded-xl border border-[#EEF0F5]/[0.08] bg-[#0B0D14] p-5 font-mono-tabular text-xs leading-relaxed text-[#A3A9B8] whitespace-pre-wrap">
                        {rewrite}
                    </pre>
                ) : (
                    <div className="max-w-[74ch] space-y-4 text-sm leading-relaxed text-[#A3A9B8] [&_h1]:text-2xl [&_h1]:font-medium [&_h1]:tracking-[-0.02em] [&_h1]:text-[#EEF0F5] [&_h1]:mb-2 [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:pb-1.5 [&_h2]:border-b [&_h2]:border-[#EEF0F5]/[0.08] [&_h2]:text-base [&_h2]:font-medium [&_h2]:text-[#EEF0F5] [&_h3]:mt-4 [&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-[#EEF0F5] [&_strong]:font-medium [&_strong]:text-[#EEF0F5] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_li]:text-[#A3A9B8] [&_p]:text-[#A3A9B8] [&_a]:text-[#4F8BFF] [&_a]:underline [&_hr]:border-[#EEF0F5]/[0.08]">
                        <ReactMarkdown>{rewrite}</ReactMarkdown>
                    </div>
                )}
            </InteractiveCard>
        </motion.div>
    );
}

export default RewriteCard;
