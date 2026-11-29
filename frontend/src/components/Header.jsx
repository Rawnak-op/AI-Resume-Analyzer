import { FileCheck2, Upload, Search, TrendingUp } from "lucide-react";
import GradientASCII from "./GradientASCII";

function Header() {

    return (

        <header className="relative md:sticky md:top-0 overflow-hidden border-b border-cyan-400/20 z-40 shadow-[0_10px_40px_-10px_rgba(56,189,248,0.2)]">

            {/* GradientASCII background */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
                <GradientASCII
                    colors={['#0f172a', '#1e3fd8', '#7c3aed', '#38bdf8']}
                    shape="rise"
                    characters=" =+xX0S8#@"
                    cellSize={16}
                    density={0.75}
                    glyphOpacity={0.55}
                    gradientOpacity={0.65}
                    glow={0.3}
                    softness={0.55}
                    speed={0.7}
                    flow={0.45}
                    grain={0.06}
                    flicker={0.18}
                    mouseInteraction={true}
                    scrambleRadius={0.12}
                    clickEffect="wave"
                    intro={true}
                    scale={1.15}
                />
            </div>

            {/* Directional dark scrim so foreground typography pops without blurring ASCII */}
            <div
                className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/45 to-slate-950/75 pointer-events-none"
                style={{ zIndex: 1 }}
            />

            <div className="relative max-w-5xl mx-auto px-4 py-4 sm:px-6 sm:py-7" style={{ zIndex: 2 }}>

                {/* Title row */}
                <div className="flex items-center gap-3 sm:gap-3.5 mb-2 sm:mb-2.5">

                    <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/25 to-violet-500/25 border border-cyan-400/40 shadow-[0_0_20px_rgba(56,189,248,0.35)] shrink-0">
                        <FileCheck2 size={22} className="text-cyan-300 sm:w-[26px] sm:h-[26px]" />
                    </div>

                    <h1
                        className="text-xl sm:text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent leading-tight drop-shadow-[0_2px_18px_rgba(56,189,248,0.45)]"
                    >
                        AI Resume Intelligence Platform
                    </h1>

                </div>

                {/* Subtitle */}
                <p className="text-slate-200/95 text-xs sm:text-lg font-medium sm:ml-14 mb-3.5 sm:mb-5 drop-shadow-[0_1px_8px_rgba(2,6,23,0.9)]">
                    Analyze your resume, calculate ATS score, identify missing skills and rewrite using AI.
                </p>

                {/* How it works — highlighted 3-step pill row */}
                <div className="sm:ml-14 flex flex-wrap items-center gap-2 sm:gap-2.5">

                    <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium text-slate-100 bg-slate-950/70 border border-blue-400/30 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full backdrop-blur-md shadow-md">
                        <span className="flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-blue-500/30 border border-blue-400/50 text-blue-300 font-bold text-[10px] sm:text-xs">
                            1
                        </span>
                        <Upload size={12} className="text-blue-300 sm:w-[13px] sm:h-[13px]" />
                        <span>Upload Resume</span>
                    </div>

                    <span className="hidden sm:inline text-cyan-400/70 text-sm font-bold">→</span>

                    <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium text-slate-100 bg-slate-950/70 border border-violet-400/30 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full backdrop-blur-md shadow-md">
                        <span className="flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-violet-500/30 border border-violet-400/50 text-violet-300 font-bold text-[10px] sm:text-xs">
                            2
                        </span>
                        <Search size={12} className="text-violet-300 sm:w-[13px] sm:h-[13px]" />
                        <span>Analyze with AI</span>
                    </div>

                    <span className="hidden sm:inline text-cyan-400/70 text-sm font-bold">→</span>

                    <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-medium text-slate-100 bg-slate-950/70 border border-cyan-400/30 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full backdrop-blur-md shadow-md">
                        <span className="flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-500/30 border border-cyan-400/50 text-cyan-300 font-bold text-[10px] sm:text-xs">
                            3
                        </span>
                        <TrendingUp size={12} className="text-cyan-300 sm:w-[13px] sm:h-[13px]" />
                        <span>Improve &amp; Rewrite</span>
                    </div>

                </div>

            </div>

        </header>

    );

}

export default Header;
