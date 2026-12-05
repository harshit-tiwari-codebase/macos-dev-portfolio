import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Trash2, Settings } from "lucide-react";

const GLASS_STYLE = {
  background: "linear-gradient(180deg, rgba(42,42,48,0.86) 0%, rgba(32,32,38,0.92) 100%)",
  backdropFilter: "blur(50px) saturate(190%) brightness(1.03)",
  WebkitBackdropFilter: "blur(50px) saturate(190%) brightness(1.03)",
  border: "0.5px solid rgba(255,255,255,0.18)",
  boxShadow: [
    "inset 0 0.5px 0 rgba(255,255,255,0.35)",
    "0 0 0 0.5px rgba(0,0,0,0.4)",
    "0 20px 50px rgba(0,0,0,0.5)",
  ].join(", "),
};

const FONT_STACK = '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';

const NotificationItem = ({ notification, onDismiss }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 100 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative rounded-xl p-3 transition-colors mb-2"
      style={{
        background: hovered
          ? "rgba(255,255,255,0.08)"
          : "rgba(255,255,255,0.04)",
        border: "0.5px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="flex items-start gap-3">
        {/* App Icon */}
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{
            background: `linear-gradient(180deg, ${notification.color || "#4aa8ff"} 0%, ${notification.colorDark || "#0a64e8"} 100%)`,
            boxShadow: "inset 0 0.5px 0 rgba(255,255,255,0.4), 0 1px 3px rgba(0,0,0,0.3)",
          }}
        >
          {notification.icon ? (
            <img src={notification.icon} alt="" className="h-5 w-5" />
          ) : (
            <Bell className="h-4 w-4 text-white" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-[13px] font-semibold text-white/90 truncate">
              {notification.app || "System"}
            </h4>
            <span className="text-[11px] text-white/50 shrink-0">
              {notification.time || "now"}
            </span>
          </div>
          <p className="text-[13px] text-white/80 mt-0.5 line-clamp-2">
            {notification.message}
          </p>
          {notification.action && (
            <button
              onClick={notification.action}
              className="mt-2 text-[12px] font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              {notification.actionLabel || "View"}
            </button>
          )}
        </div>

        {/* Dismiss button */}
        <button
          onClick={() => onDismiss(notification.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 flex items-center justify-center rounded-full hover:bg-white/10"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5 text-white/60" />
        </button>
      </div>
    </motion.div>
  );
};

const NotificationCenter = ({ isOpen, onClose, initialNotifications = [] }) => {
  const [notifications, setNotifications] = useState(initialNotifications);

  // Listen for new notifications
  useEffect(() => {
    const handleNewNotification = (event) => {
      const newNotif = {
        id: Date.now(),
        time: "now",
        ...event.detail,
      };
      setNotifications((prev) => [newNotif, ...prev]);
    };

    window.addEventListener("portfolio:notification-center", handleNewNotification);
    return () =>
      window.removeEventListener("portfolio:notification-center", handleNewNotification);
  }, []);

  const handleDismiss = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[55] bg-black/20"
        style={{ backdropFilter: "blur(2px)" }}
      />

      {/* Notification Center Panel */}
      <motion.div
        initial={{ opacity: 0, x: 400, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 400, scale: 0.95 }}
        transition={{ type: "spring", damping: 32, stiffness: 300 }}
        className="fixed top-8 right-3 z-[56] w-[380px] max-h-[calc(100vh-100px)] rounded-[24px] overflow-hidden select-none"
        style={{ ...GLASS_STYLE, fontFamily: FONT_STACK }}
      >
        {/* Header */}
        <div className="p-4 pb-3 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-white/80" />
              <h3 className="text-[15px] font-semibold text-white/90">
                Notification Center
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearAll}
                disabled={notifications.length === 0}
                className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                aria-label="Clear all notifications"
              >
                <Trash2 className="h-3.5 w-3.5 text-white/70" />
              </button>
              <button
                onClick={onClose}
                className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close notification center"
              >
                <X className="h-4 w-4 text-white/70" />
              </button>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="overflow-y-auto max-h-[calc(100vh-200px)] p-3 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
          <AnimatePresence>
            {notifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <Bell className="h-12 w-12 text-white/20 mb-3" />
                <p className="text-[14px] text-white/50">No notifications</p>
              </motion.div>
            ) : (
              notifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  notification={notif}
                  onDismiss={handleDismiss}
                />
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/10">
          <button
            className="w-full h-8 rounded-lg text-[12px] font-medium text-white/80 hover:bg-white/8 transition-colors flex items-center justify-center gap-2"
          >
            <Settings className="h-3.5 w-3.5" />
            Notification Settings
          </button>
        </div>
      </motion.div>
    </>
  );
};

export default NotificationCenter;
