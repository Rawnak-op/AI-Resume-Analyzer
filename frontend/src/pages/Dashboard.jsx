import Header from "../components/Header";
import UploadCard from "../components/UploadCard";
import Footer from "../components/Footer";
import NeonGlyphs from "../components/NeonGlyphs";

function Dashboard() {

    return (

        <div className="relative min-h-screen bg-slate-950 overflow-x-hidden">

            {/* Full-body NeonGlyphs WebGL background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <NeonGlyphs
                    colors={['#38bdf8', '#8b5cf6', '#3b82f6', '#22d3ee', '#a855f7']}
                    cellSize={18}
                    depth={12}
                    tilt={25}
                    turn={0}
                    perspective={60}
                    sway={0.5}
                    density={0.14}
                    speed={0.18}
                    trails={0.25}
                    glow={0.85}
                    scramble={0.5}
                    brightness={1.1}
                    fade={0.55}
                    aberration={0.45}
                    opacity={0.85}
                    mouseInteraction={true}
                    burstOnClick={true}
                />
            </div>

            {/* Foreground content */}
            <div className="relative z-10">
                <Header />

                <UploadCard />

                <Footer />
            </div>

        </div>

    );

}

export default Dashboard;
