import useGridStore from "./store/useGridStore";
import { useSocket } from "./hooks/useSocket";

import Grid from "./components/Grid";
import HUD from "./components/HUD";
import Leaderboard from "./components/Leaderboard";
import RegisterModal from "./components/RegisterModal";
import Notification from "./components/Notification";

export default function App() {
  const { register, sendCapture } = useSocket();
  const isRegistered = useGridStore((s) => s.isRegistered);
  const userColor = useGridStore((s) => s.userColor);

  // We block the game UI until registration so every socket action has a stable player identity.
  if (!isRegistered) {
    return (
      <div
        className="app dark-theme"
        style={{ "--user-color": userColor || "#54A0FF" }}
      >
        <RegisterModal register={register} />
      </div>
    );
  }

  return (
    <div
      className="app dark-theme"
      style={{ "--user-color": userColor || "#54A0FF" }}
    >
      <HUD />
      <main className="flex flex-1 min-h-0 pr-64">
        <div className="flex-1 min-h-0">
          <Grid onCapture={sendCapture} />
        </div>
        <div className="w-64 fixed right-0 top-14 bottom-0">
          <Leaderboard />
        </div>
      </main>
      <Notification />
    </div>
  );
}
