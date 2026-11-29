import API from "../services/api";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Upload,
    Sparkles,
    Search,
    FileText,
    CloudUpload,
    CheckCircle2,
} from "lucide-react";

import ATSCard from "./ATSCard";
import BreakdownCard from "./BreakdownCard";
import SkillsCard from "./SkillsCard";
import RecommendationCard from "./RecommendationCard";
import RewriteCard from "./RewriteCard";

// ── Loading Skeleton ──────────────────────────────────────────────────────────
function AnalysisSkeleton() {
    return (
        <div className="mt-10 space-y-6">
            {[180, 140, 200, 160].map((h, i) => (
                <div
                    key={i}
                    className="skeleton-pulse rounded-2xl bg-white/5 border border-white/10"
                    style={{ height: h }}
                />
            ))}
        </div>
    );
}

// ── Tab Switcher ──────────────────────────────────────────────────────────────
const TABS = [
    { id: "breakdown",   label: "📊 Breakdown" },
    { id: "skills",      label: "🎯 Skills" },
    { id: "insights",    label: "💡 Insights" },
];

function ResultTabs({ analysis }) {
    const [activeTab, setActiveTab] = useState("breakdown");

    return (
        <div className="mt-10">
            {/* Tab bar */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6 p-1 bg-white/5 rounded-xl border border-white/10 w-full sm:w-fit">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 sm:flex-initial text-center px-3 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
                            activeTab === tab.id
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                                : "text-slate-400 hover:text-white hover:bg-white/5"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab panels */}
            <AnimatePresence mode="wait">
                {activeTab === "breakdown" && (
                    <motion.div
                        key="breakdown"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <BreakdownCard result={analysis} />
                    </motion.div>
                )}
                {activeTab === "skills" && (
                    <motion.div
                        key="skills"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <SkillsCard result={analysis} />
                    </motion.div>
                )}
                {activeTab === "insights" && (
                    <motion.div
                        key="insights"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <RecommendationCard result={analysis} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Main UploadCard ───────────────────────────────────────────────────────────
function UploadCard() {

    const [resume, setResume] = useState(null);
    const [jobDescription, setJobDescription] = useState("");
    const [analysis, setAnalysis] = useState(null);
    const [rewrite, setRewrite] = useState("");
    const [loading, setLoading] = useState(false);
    const [rewriteLoading, setRewriteLoading] = useState(false);

    // Drag-and-drop state
    const [dragging, setDragging] = useState(false);

    //----------------------------------

    const analyzeResume = async () => {

        if (!resume) {
            alert("Please upload a resume.");
            return;
        }

        if (!jobDescription.trim()) {
            alert("Please paste a Job Description.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", resume);
        formData.append("job_description", jobDescription);

        try {
            setLoading(true);

            const response = await API.post(
                "/match",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setAnalysis(response.data);

            // Auto-scroll to ATS results
            setTimeout(() => {
                document.getElementById("ats-section")?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }

        catch (err) {
            console.error(err);
            alert("Failed to analyze resume.");
        }

        finally {
            setLoading(false);
        }

    };

    //----------------------------------

    const rewriteResume = async () => {

        if (!resume) {
            alert("Please upload a resume.");
            return;
        }

        if (!jobDescription.trim()) {
            alert("Paste Job Description.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", resume);
        formData.append("job_description", jobDescription);
        formData.append("ats_json", JSON.stringify(analysis));

        try {
            setRewriteLoading(true);

            const response = await API.post(
                "/rewrite",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            setRewrite(response.data.rewritten_resume);

            // Auto-scroll to the rewrite section
            setTimeout(() => {
                document.getElementById("rewrite-section")?.scrollIntoView({ behavior: "smooth" });
            }, 100);
        }

        catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.error || err.message;
            alert("Rewrite failed: " + errorMsg);
        }

        finally {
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
        if (file && file.type === "application/pdf") setResume(file);
    };

    //----------------------------------
    // Score bar helpers

    const score = analysis?.total_score ?? 0;

    let scoreColor = "text-red-400";
    let status = "Needs Improvement";

    if (score >= 80) {
        scoreColor = "text-green-400";
        status = "Excellent Match";
    } else if (score >= 60) {
        scoreColor = "text-yellow-400";
        status = "Good Match";
    }

    const formatBytes = (bytes) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    //----------------------------------

    return (

        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 pb-24">

            {/* ── Compact Sleek Upload Card ── */}
            <div className="max-w-4xl mx-auto bg-slate-950/65 backdrop-blur-md rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.6),0_0_40px_-15px_rgba(56,189,248,0.25)] border border-white/10 hover:border-cyan-400/30 transition-all duration-300 p-4 sm:p-6">

                <div className="flex items-center justify-between mb-4 sm:mb-5">
                    <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2 sm:gap-2.5 text-white tracking-tight">
                        <span className="p-1.5 sm:p-2 rounded-lg bg-blue-500/15 border border-blue-400/25 text-cyan-400">
                            <Upload size={16} className="sm:w-[18px] sm:h-[18px]" />
                        </span>
                        Resume &amp; Job Match
                    </h2>
                    <span className="text-[11px] sm:text-xs font-medium px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400">
                        PDF + JD
                    </span>
                </div>

                {/* 2-Column Compact Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">

                    {/* Left: Drag-and-drop zone */}
                    <div className="flex flex-col">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                            Resume (PDF)
                        </label>
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`h-36 sm:h-48 flex flex-col items-center justify-center rounded-xl border border-dashed transition-all duration-200 cursor-pointer select-none px-4 ${
                                dragging
                                    ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.25)]"
                                    : resume
                                    ? "border-emerald-400/60 bg-emerald-500/10"
                                    : "border-white/15 bg-slate-900/50 hover:border-cyan-400/50 hover:bg-slate-900/80"
                            }`}
                            onClick={() => document.getElementById("resume-upload").click()}
                        >
                            {resume ? (
                                <div className="flex flex-col items-center gap-1.5 text-center">
                                    <CheckCircle2 size={28} className="text-emerald-400 sm:w-8 sm:h-8" />
                                    <p className="text-emerald-300 font-semibold text-sm truncate max-w-[220px] sm:max-w-[240px]">
                                        {resume.name}
                                    </p>
                                    <p className="text-slate-400 text-xs">{formatBytes(resume.size)} • Tap to replace</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center">
                                    <div className={`p-2.5 sm:p-3 rounded-full bg-white/5 border border-white/10 transition-colors ${dragging ? "text-cyan-400 border-cyan-400/40" : "text-slate-400"}`}>
                                        <CloudUpload size={22} className="sm:w-[26px] sm:h-[26px]" />
                                    </div>
                                    <p className="text-slate-200 text-sm font-medium">
                                        {dragging ? "Drop PDF here" : "Drop PDF or browse"}
                                    </p>
                                    <span className="text-xs text-cyan-400 hover:text-cyan-300 font-medium">
                                        Choose file
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Job Description */}
                    <div className="flex flex-col">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                            Job Description
                        </label>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className="h-36 sm:h-48 w-full resize-none rounded-xl bg-slate-900/60 border border-white/15 p-3 sm:p-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                            placeholder="Paste the target job description here..."
                        />
                    </div>

                </div>

                {/* Hidden file input */}
                <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => setResume(e.target.files[0])}
                />

                {/* Action buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 mt-4 sm:mt-5 pt-4 border-t border-white/10">

                    <button
                        onClick={analyzeResume}
                        disabled={loading}
                        className="w-full sm:w-auto justify-center bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/35 transition-all cursor-pointer"
                    >
                        <Search size={16} />
                        {loading ? "Analyzing..." : "Analyze Resume"}
                    </button>

                    <button
                        onClick={rewriteResume}
                        disabled={rewriteLoading}
                        className="w-full sm:w-auto justify-center bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50 px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/35 transition-all cursor-pointer"
                    >
                        <Sparkles size={16} />
                        {rewriteLoading ? "Rewriting..." : "Improve Resume"}
                    </button>

                </div>

            </div>

            {/* ── Results ── */}
            {loading && <AnalysisSkeleton />}

            {!loading && analysis && (
                <div id="ats-section">
                    <ATSCard result={analysis} />
                    <ResultTabs analysis={analysis} />
                </div>
            )}

            {rewrite && (
                <div id="rewrite-section">
                    <RewriteCard rewrite={rewrite} />
                </div>
            )}

            {/* ── Fixed bottom score bar ── */}
            <AnimatePresence>
                {analysis && (
                    <motion.div
                        initial={{ y: 100 }}
                        animate={{ y: 0 }}
                        exit={{ y: 100 }}
                        transition={{ type: "spring", damping: 20, stiffness: 200 }}
                        className="fixed bottom-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-xl border-t border-white/10 px-4 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between"
                    >
                        <span className="text-slate-400 text-sm font-medium">ATS Score</span>
                        <span className={`text-2xl font-bold ${scoreColor}`}>
                            {analysis.total_score.toFixed(1)} / 100
                        </span>
                        <span className={`text-sm font-semibold ${scoreColor}`}>{status}</span>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>

    );

}

export default UploadCard;
