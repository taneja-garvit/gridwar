import { AnimatePresence, motion } from "framer-motion";
import useGridStore from "../store/useGridStore";

function toastStyles(type) {
  switch (type) {
    case "success":
      return "border-green-400/30 bg-green-500/15 text-green-100";
    case "error":
      return "border-red-400/30 bg-red-500/15 text-red-100";
    case "info":
    default:
      return "border-blue-400/30 bg-blue-500/15 text-blue-100";
  }
}

export default function Notification() {
  const notifications = useGridStore((s) => s.notifications);
  const removeNotification = useGridStore((s) => s.removeNotification);

  return (
    <div className="fixed right-3 bottom-3 z-[9999] flex flex-col gap-2 w-[320px] max-w-[92vw]">
      <AnimatePresence initial={false}>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            className={`border rounded-md px-3 py-2 text-sm backdrop-blur ${toastStyles(
              n.type
            )}`}
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 60, opacity: 0 }}
            transition={{ type: "tween", duration: 0.2 }}
            onClick={() => removeNotification(n.id)}
          >
            {n.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

