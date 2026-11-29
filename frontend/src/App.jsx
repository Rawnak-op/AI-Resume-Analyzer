import { MotionConfig } from "framer-motion";
import Dashboard from "./pages/Dashboard";

function App() {
    return (
        <MotionConfig reducedMotion="user">
            <Dashboard />
        </MotionConfig>
    );
}

export default App;
