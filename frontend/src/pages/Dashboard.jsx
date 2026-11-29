import { useState } from "react";
import Header from "../components/Header";
import UploadCard from "../components/UploadCard";
import Footer from "../components/Footer";
import Topography from "../components/Topography";
import CursorTracker from "../components/ui/CursorTracker";

function Dashboard() {
    const [stage, setStage] = useState({
        hasResume: false,
        hasJD: false,
        hasAnalysis: false,
        hasRewrite: false,
    });

    return (
        <div className="relative min-h-screen bg-[#0B0D14] text-[#EEF0F5] overflow-x-hidden flex flex-col">
            {/* Interactive WebGL contour backdrop */}
            <div className="pointer-events-none fixed inset-0 z-0">
                <Topography
                    color="#4F8BFF"
                    lineCount={22}
                    lineWidth={1.25}
                    elevation={1.05}
                    foreground={0.22}
                    tilt={32}
                    speed={0.22}
                    direction="forward"
                    morph={0.18}
                    glow={0.48}
                    depthOfField={0.35}
                    fog={0.32}
                    brightness={1.45}
                    opacity={0.9}
                    hoverEffect="lift"
                    clickEffect="pulse"
                    mouseStrength={0.65}
                    parallax={0.45}
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-[#0B0D14]/25 via-transparent to-[#0B0D14]/45"
                />
            </div>

            <CursorTracker />

            <div className="relative z-10 flex w-full min-w-0 flex-1 flex-col">
                <Header stage={stage} />

                <main className="w-full min-w-0 flex-1">
                    <UploadCard onStageChange={setStage} />
                </main>

                <Footer />
            </div>
        </div>
    );
}

export default Dashboard;
