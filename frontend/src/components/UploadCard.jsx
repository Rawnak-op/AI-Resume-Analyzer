import API from "../services/api";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Upload,
    Search,
    CloudUpload,
    CheckCircle2,
    BarChart3,
    Target,
    Lightbulb,
    X,
    AlertCircle,
    Loader2,
} from "lucide-react";

import ATSCard from "./ATSCard";
import BreakdownCard from "./BreakdownCard";
import SkillsCard from "./SkillsCard";
import RecommendationCard from "./RecommendationCard";
import RewriteCard from "./RewriteCard";
import InteractiveCard from "./ui/InteractiveCard";
import MagneticButton from "./ui/MagneticButton";

// ── Loading Skeleton ──────────────────────────────────────────────────────────
function AnalysisSkeleton({ elapsed }) {
    return (
        <div className="mt-8 space-y-5" aria-busy="true" aria-label="Analyzing resume">
            <div className="flex items-center justify-between rounded-xl border border-[#EEF0F5]/[0.08] bg-[#11141C] px-4 py-3 text-xs text-[#A3A9B8]">
                <div className="flex items-center gap-2.5">
                    <Loader2 size={14} strokeWidth={1.5} className="animate-spin text-[#4F8BFF]" />
                    <span>Parsing PDF, running parallel AI extraction, and scoring 7 dimensions</span>
                </div>
                <span className="font-mono-tabular text-[#7A8296]">{elapsed.toFixed(1)}s</span>
            </div>
            <div className="surface-shimmer h-64 rounded-2xl border border-[#EEF0F5]/[0.08] bg-[#11141C]" />
            <div className="surface-shimmer h-11 w-72 rounded-xl border border-[#EEF0F5]/[0.08] bg-[#11141C]" />
            <div className="surface-shimmer h-80 rounded-2xl border border-[#EEF0F5]/[0.08] bg-[#11141C]" />
        </div>
    );
}

// ── Tab Switcher ──────────────────────────────────────────────────────────────
const TABS = [
    { id: "breakdown", label: "Breakdown", icon: BarChart3 },
    { id: "skills", label: "Skills", icon: Target },
    { id: "insights", label: "Insights", icon: Lightbulb },
];

function ResultTabs({ analysis }) {
    const [activeTab, setActiveTab] = useState("breakdown");
    const matchedReq = analysis?.matched_required?.length ?? 0;
    const totalReq = matchedReq + (analysis?.missing_required?.length ?? 0);

    return (
        <div id="details-section" className="mt-8">
            {/* Segmented tab bar with sliding indicator */}
            <div
                role="tablist"
                aria-label="Analysis views"
                className="inline-flex w-full sm:w-auto items-center gap-1 rounded-xl border border-[#EEF0F5]/[0.08] bg-[#07080D] p-1 mb-6"
            >
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F8BFF] ${
                                isActive
                                    ? "text-[#EEF0F5]"
                                    : "text-[#7A8296] hover:text-[#A3A9B8]"
                            }`}
                        >
                            {isActive && (
                                <motion.span
                                    layoutId="result-tab-pill"
                                    transition={{
                                        type: "spring",
                                        stiffness: 420,
                                        damping: 34,
                                    }}
                                    className="absolute inset-0 rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                                />
                            )}
                            <span className="relative z-10 inline-flex items-center gap-2">
                                <Icon size={15} strokeWidth={1.5} />
                                <span>{tab.label}</span>
                                {tab.id === "skills" && totalReq > 0 && (
                                    <span className="font-mono-tabular text-[11px] text-[#7A8296]">
                                        {matchedReq}/{totalReq}
                                    </span>
                                )}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Tab panels */}
            <AnimatePresence mode="wait">
                {activeTab === "breakdown" && (
                    <motion.div
                        key="breakdown"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <BreakdownCard result={analysis} />
                    </motion.div>
                )}
                {activeTab === "skills" && (
                    <motion.div
                        key="skills"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <SkillsCard result={analysis} />
                    </motion.div>
                )}
                {activeTab === "insights" && (
                    <motion.div
                        key="insights"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <RecommendationCard result={analysis} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Main UploadCard ───────────────────────────────────────────────────────────
function UploadCard({ onStageChange }) {
    const fileInputRef = useRef(null);

    const [resume, setResume] = useState(null);
    const [jobDescription, setJobDescription] = useState("");
    const [analysis, setAnalysis] = useState(null);
    const [rewrite, setRewrite] = useState("");
    const [loading, setLoading] = useState(false);
    const [rewriteLoading, setRewriteLoading] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [errorMessage, setErrorMessage] = useState("");
    const [dragging, setDragging] = useState(false);

    useEffect(() => {
        if (!loading && !rewriteLoading) {
            return undefined;
        }
        const started = performance.now();
        const id = window.setInterval(() => {
            setElapsed((performance.now() - started) / 1000);
        }, 100);
        return () => window.clearInterval(id);
    }, [loading, rewriteLoading]);

    useEffect(() => {
        onStageChange?.({
            hasResume: Boolean(resume),
            hasJD: Boolean(jobDescription.trim()),
            hasAnalysis: Boolean(analysis),
            hasRewrite: Boolean(rewrite),
        });
    }, [resume, jobDescription, analysis, rewrite, onStageChange]);

    //----------------------------------

    const analyzeResume = async () => {
        if (!resume) {
            setErrorMessage("Upload a PDF resume before running an analysis.");
            return;
        }

        if (!jobDescription.trim()) {
            setErrorMessage("Paste the target job description before analyzing.");
            return;
        }

        setErrorMessage("");
        setElapsed(0);
        const formData = new FormData();
        formData.append("resume", resume);
        formData.append("job_description", jobDescription);

        try {
            setLoading(true);

            const response = await API.post("/match", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setAnalysis(response.data);

            setTimeout(() => {
                document
                    .getElementById("ats-section")
                    ?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        } catch (err) {
            console.error(err);
            const serverMsg = err.response?.data?.error || err.message;
            setErrorMessage(`Failed to analyze resume: ${serverMsg}`);
        } finally {
            setLoading(false);
        }
    };

    //----------------------------------

    const rewriteResume = async () => {
        if (!resume) {
            setErrorMessage("Upload a PDF resume before generating a rewrite.");
            return;
        }

        if (!jobDescription.trim()) {
            setErrorMessage("Paste the target job description before generating a rewrite.");
            return;
        }

        setErrorMessage("");
        setElapsed(0);
        const formData = new FormData();
        formData.append("resume", resume);
        formData.append("job_description", jobDescription);
        formData.append("ats_json", JSON.stringify(analysis ?? {}));

        try {
            setRewriteLoading(true);

            const response = await API.post("/rewrite", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setRewrite(response.data.rewritten_resume);

            setTimeout(() => {
                document
                    .getElementById("rewrite-section")
                    ?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.error || err.message;
            setErrorMessage(`Rewrite failed: ${errorMsg}`);
        } finally {
            setRewriteLoading(false);
        }
    };

    //----------------------------------
    // Dropzone handlers

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (!file) return;

        if (
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf")
        ) {
            setResume(file);
            setErrorMessage("");
        } else {
            setErrorMessage("Only PDF files are supported for resume parsing.");
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setResume(file);
            setErrorMessage("");
        }
    };

    const clearResume = (e) => {
        e.stopPropagation();
        setResume(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    //----------------------------------
    // Formatting helpers

    const score = analysis?.total_score ?? 0;
    let scoreColor = "text-[#F87171]";
    let statusDot = "bg-[#F87171]";
    let status = "Needs improvement";

    if (score >= 80) {
        scoreColor = "text-[#34D399]";
        statusDot = "bg-[#34D399]";
        status = "Strong match";
    } else if (score >= 60) {
        scoreColor = "text-[#FBBF24]";
        statusDot = "bg-[#FBBF24]";
        status = "Competitive match";
    }

    const formatBytes = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const wordCount = jobDescription.trim()
        ? jobDescription.trim().split(/\s+/).length
        : 0;

    return (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-10 sm:pt-14 pb-28">
            {/* Editorial Workspace Header */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mb-8 sm:mb-10"
            >
                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-medium tracking-[-0.025em] text-[#EEF0F5] leading-[1.15]">
                    Match your resume against a job description
                </h1>
                <p className="mt-2.5 text-sm sm:text-[15px] text-[#A3A9B8] leading-relaxed">
                    Evaluate ATS alignment across seven dimensions, inspect missing skills, and generate a tailored markdown rewrite.
                </p>
            </motion.section>

            {/* Primary Workspace Card */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
                <InteractiveCard padding="p-5 sm:p-6">
                    {/* Card top bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#EEF0F5]/[0.08]">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A1E28] border border-[#EEF0F5]/[0.08] text-[#A3A9B8]">
                                <Upload size={16} strokeWidth={1.5} />
                            </span>
                            <h2 className="text-base font-medium text-[#EEF0F5]">
                                Workspace inputs
                            </h2>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#7A8296]">
                            PDF + Job description
                        </span>
                    </div>

                    {/* Inline validation / error notice */}
                    <AnimatePresence>
                        {errorMessage && (
                            <motion.div
                                role="alert"
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#F87171]/30 bg-[#F87171]/10 px-4 py-3 text-xs sm:text-sm text-[#FECACA]"
                            >
                                <div className="flex items-center gap-2.5">
                                    <AlertCircle
                                        size={16}
                                        strokeWidth={1.5}
                                        className="shrink-0 text-[#F87171]"
                                    />
                                    <span>{errorMessage}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setErrorMessage("")}
                                    aria-label="Dismiss error"
                                    className="rounded-md p-1 text-[#FECACA]/70 hover:text-[#FECACA] hover:bg-[#F87171]/15 transition-colors cursor-pointer"
                                >
                                    <X size={14} strokeWidth={1.5} />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* 2-Column Input Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Left: Drag-and-drop PDF zone */}
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <label
                                    htmlFor="resume-upload"
                                    className="text-xs font-medium text-[#A3A9B8]"
                                >
                                    Resume PDF
                                </label>
                                {resume && (
                                    <button
                                        type="button"
                                        onClick={clearResume}
                                        className="text-xs text-[#7A8296] hover:text-[#EEF0F5] transition-colors cursor-pointer"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>

                            <div
                                role="button"
                                tabIndex={0}
                                data-interactive="true"
                                aria-label={
                                    resume
                                        ? `Selected resume ${resume.name}. Press Enter to replace.`
                                        : "Upload PDF resume"
                                }
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        fileInputRef.current?.click();
                                    }
                                }}
                                className={`h-44 sm:h-52 flex flex-col items-center justify-center rounded-xl border border-dashed px-4 transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F8BFF] ${
                                    dragging
                                        ? "border-[#4F8BFF] bg-[#4F8BFF]/10"
                                        : resume
                                        ? "border-[#34D399]/40 bg-[#34D399]/[0.06] hover:border-[#34D399]/60"
                                        : "border-[#EEF0F5]/[0.14] bg-[#0B0D14]/80 hover:border-[#EEF0F5]/[0.28] hover:bg-[#161A24]/70"
                                }`}
                            >
                                {resume ? (
                                    <div className="flex flex-col items-center gap-2 text-center">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#34D399]/30 bg-[#34D399]/10 text-[#34D399]">
                                            <CheckCircle2 size={20} strokeWidth={1.5} />
                                        </span>
                                        <p className="text-sm font-medium text-[#EEF0F5] truncate max-w-[240px]">
                                            {resume.name}
                                        </p>
                                        <p className="font-mono-tabular text-xs text-[#7A8296]">
                                            {formatBytes(resume.size)} — Click to replace
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2.5 text-center">
                                        <span
                                            className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 ${
                                                dragging
                                                    ? "border-[#4F8BFF]/50 bg-[#4F8BFF]/15 text-[#4F8BFF]"
                                                    : "border-[#EEF0F5]/[0.1] bg-[#161A24] text-[#A3A9B8]"
                                            }`}
                                        >
                                            <CloudUpload size={20} strokeWidth={1.5} />
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-[#EEF0F5]">
                                                {dragging
                                                    ? "Drop PDF to attach"
                                                    : "Drop a PDF or browse"}
                                            </p>
                                            <p className="mt-1 text-xs text-[#7A8296]">
                                                Standard text-based PDF resume
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: Job Description */}
                        <div className="flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                                <label
                                    htmlFor="job-description-input"
                                    className="text-xs font-medium text-[#A3A9B8]"
                                >
                                    Job description
                                </label>
                                <div className="flex items-center gap-3">
                                    <span className="font-mono-tabular text-xs text-[#7A8296]">
                                        {wordCount} words
                                    </span>
                                    {jobDescription && (
                                        <button
                                            type="button"
                                            onClick={() => setJobDescription("")}
                                            className="text-xs text-[#7A8296] hover:text-[#EEF0F5] transition-colors cursor-pointer"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </div>

                            <textarea
                                id="job-description-input"
                                value={jobDescription}
                                onChange={(e) => {
                                    setJobDescription(e.target.value);
                                    if (errorMessage) setErrorMessage("");
                                }}
                                onKeyDown={(e) => {
                                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                                        e.preventDefault();
                                        if (!loading) analyzeResume();
                                    }
                                }}
                                className="h-44 sm:h-52 w-full resize-none rounded-xl border border-[#EEF0F5]/[0.12] bg-[#0B0D14]/80 p-3.5 text-sm leading-relaxed text-[#EEF0F5] placeholder:text-[#7A8296] outline-none transition-[border-color,background-color] duration-150 focus:border-[#4F8BFF] focus:bg-[#0B0D14]"
                                placeholder="Paste the target job description"
                            />
                        </div>
                    </div>

                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        id="resume-upload"
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleFileSelect}
                    />

                    {/* Action Footer */}
                    <div className="mt-5 pt-4 border-t border-[#EEF0F5]/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="hidden sm:flex items-center gap-2 text-xs text-[#7A8296]">
                            <span>Shortcut</span>
                            <kbd className="rounded border border-[#EEF0F5]/[0.12] bg-[#1A1E28] px-1.5 py-0.5 font-mono-tabular text-[11px] text-[#A3A9B8]">
                                Ctrl + Enter
                            </kbd>
                            <span>to analyze</span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:ml-auto">
                            <MagneticButton
                                variant="secondary"
                                onClick={rewriteResume}
                                disabled={rewriteLoading || loading}
                                className="w-full sm:w-auto"
                            >
                                {rewriteLoading && (
                                    <Loader2
                                        size={15}
                                        strokeWidth={1.5}
                                        className="animate-spin"
                                    />
                                )}
                                {rewriteLoading ? "Rewriting resume..." : "Improve resume"}
                            </MagneticButton>

                            <MagneticButton
                                variant="primary"
                                onClick={analyzeResume}
                                disabled={loading}
                                className="w-full sm:w-auto"
                            >
                                {loading ? (
                                    <Loader2
                                        size={15}
                                        strokeWidth={1.5}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Search size={15} strokeWidth={1.5} />
                                )}
                                {loading ? "Analyzing resume..." : "Analyze resume"}
                            </MagneticButton>
                        </div>
                    </div>
                </InteractiveCard>
            </motion.div>

            {/* ── Results ── */}
            {loading && <AnalysisSkeleton elapsed={elapsed} />}

            {!loading && analysis && (
                <div id="ats-section">
                    <ATSCard
                        result={analysis}
                        onRewrite={rewriteResume}
                        rewriteLoading={rewriteLoading}
                        hasRewrite={Boolean(rewrite)}
                    />
                    <ResultTabs analysis={analysis} />
                </div>
            )}

            {rewrite && (
                <div id="rewrite-section">
                    <RewriteCard rewrite={rewrite} />
                </div>
            )}

            {/* ── Floating Score Telemetry Dock ── */}
            <AnimatePresence>
                {analysis && (
                    <motion.div
                        initial={{ y: 72, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 72, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#EEF0F5]/[0.1] bg-[#07080D]/90 backdrop-blur-md"
                    >
                        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 py-3">
                            <div className="flex items-center gap-3">
                                <span className={`h-2 w-2 rounded-full ${statusDot}`} />
                                <span className="text-xs text-[#7A8296]">ATS score</span>
                                <span
                                    className={`font-mono-tabular text-lg font-medium ${scoreColor}`}
                                >
                                    {(analysis.total_score ?? 0).toFixed(1)}
                                    <span className="text-xs text-[#7A8296]"> / 100</span>
                                </span>
                                <span className="hidden sm:inline text-xs text-[#A3A9B8]">
                                    {status}
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        document
                                            .getElementById("ats-section")
                                            ?.scrollIntoView({ behavior: "smooth" })
                                    }
                                    className="rounded-md px-2.5 py-1 text-xs font-medium text-[#A3A9B8] hover:text-[#EEF0F5] hover:bg-[#EEF0F5]/[0.06] transition-colors cursor-pointer"
                                >
                                    Overview
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        document
                                            .getElementById("details-section")
                                            ?.scrollIntoView({ behavior: "smooth" })
                                    }
                                    className="rounded-md px-2.5 py-1 text-xs font-medium text-[#A3A9B8] hover:text-[#EEF0F5] hover:bg-[#EEF0F5]/[0.06] transition-colors cursor-pointer"
                                >
                                    Details
                                </button>
                                {rewrite && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            document
                                                .getElementById("rewrite-section")
                                                ?.scrollIntoView({ behavior: "smooth" })
                                        }
                                        className="rounded-md px-2.5 py-1 text-xs font-medium text-[#4F8BFF] hover:bg-[#4F8BFF]/10 transition-colors cursor-pointer"
                                    >
                                        Rewrite
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default UploadCard;
