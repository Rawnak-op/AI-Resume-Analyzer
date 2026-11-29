import { useState } from "react";
import Header from "../components/Header";
import UploadCard from "../components/UploadCard";
import Footer from "../components/Footer";
import BackgroundField from "../components/ui/BackgroundField";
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
            <BackgroundField />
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
