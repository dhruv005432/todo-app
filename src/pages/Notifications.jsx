import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faCheckDouble,
  faCircleCheck,
  faClock,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { useTasks } from "../context/TaskContext";

const TYPE_META = {
  due: {
    icon: faClock,
    tone: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
  completed: {
    icon: faCircleCheck,
    tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  reminder: {
    icon: faBell,
    tone: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
  },
};

function Notifications() {
  const {
    notifications,
    stats,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
  } = useTasks();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Task reminders, due date alerts, and completion updates ({stats.unreadNotifications}{" "}
            unread).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {stats.unreadNotifications > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faCheckDouble} /> Mark All Read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={clearNotifications}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            >
              <FontAwesomeIcon icon={faTrashCan} /> Clear All
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center">
          <FontAwesomeIcon icon={faBell} className="text-2xl text-slate-400 mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            You’re all caught up!
          </p>
          <p className="text-xs text-slate-500 mt-1">
            New task reminders and completion alerts will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((item) => {
            const meta = TYPE_META[item.type] || TYPE_META.reminder;
            return (
              <div
                key={item.id}
                onClick={() => markNotificationRead(item.id)}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 flex items-start gap-3.5 transition cursor-pointer ${
                  item.read
                    ? "border-slate-200 dark:border-slate-800 opacity-80"
                    : "border-blue-300 dark:border-blue-700 shadow-xs"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.tone}`}
                >
                  <FontAwesomeIcon icon={meta.icon} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {item.title}
                      {!item.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                      )}
                    </h3>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {item.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Notifications;
