import { useEffect, useRef, useState } from "react";
import { Bell, Check } from "lucide-react";

export default function NotificationCenter({ notifications, onMarkAllRead, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="notification-center" ref={ref}>
      <button
        className="icon-action notification-bell"
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell size={16} />
        {unread > 0 ? <span className="notification-dot">{unread}</span> : null}
      </button>
      {open ? (
        <div className="notification-panel app-surface scale-in">
          <div className="notification-header">
            <strong>Notifications</strong>
            <button
              className="link-button"
              type="button"
              onClick={onMarkAllRead}
              disabled={unread === 0}
            >
              <Check size={12} />
              Mark all read
            </button>
          </div>
          <div className="notification-list">
            {notifications.length === 0 ? (
              <p className="notification-empty">No notifications yet.</p>
            ) : (
              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  className={
                    notification.read
                      ? "notification-item read"
                      : `notification-item unread ${notification.type}`
                  }
                  onClick={() => {
                    onSelect(notification);
                    setOpen(false);
                  }}
                >
                  <div className="notification-meta">
                    <strong>{notification.title}</strong>
                    <span>{notification.time}</span>
                  </div>
                  <p>{notification.message}</p>
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
