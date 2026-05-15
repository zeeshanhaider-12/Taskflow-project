(function () {
  const TaskFlow = (window.TaskFlow = window.TaskFlow || {});
  const { clone, nowIso } = TaskFlow.utils;
  const { emit } = TaskFlow.events;

  const STORAGE_KEYS = {
    db: "taskflow_db",
    session: "taskflow_session",
    preferences: "taskflow_preferences",
  };

  function createEmptyDb() {
    return {
      meta: {
        version: "1.0.0",
        seeded: false,
        lastUpdated: nowIso(),
      },
      users: [],
      projects: [],
      tasks: [],
      comments: [],
      projectMembers: [],
      activityLogs: [],
    };
  }

  function safeParse(value, fallback) {
    try {
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function readDb() {
    const db = safeParse(localStorage.getItem(STORAGE_KEYS.db), null);
    if (!db || typeof db !== "object") {
      return createEmptyDb();
    }
    return db;
  }

  function writeDb(db) {
    const nextDb = clone(db);
    nextDb.meta = nextDb.meta || {};
    nextDb.meta.version = "1.0.0";
    nextDb.meta.lastUpdated = nowIso();
    localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(nextDb));
    emit("db:updated", nextDb);
    return nextDb;
  }

  function updateDb(updater) {
    const db = readDb();
    const workingCopy = clone(db);
    const updated = updater(workingCopy) || workingCopy;
    return writeDb(updated);
  }

  function readSession() {
    return safeParse(localStorage.getItem(STORAGE_KEYS.session), null);
  }

  function writeSession(session) {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    emit("session:updated", session);
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.session);
    emit("session:updated", null);
  }

  function readPreferences() {
    return safeParse(localStorage.getItem(STORAGE_KEYS.preferences), {
      boardProjectId: "",
      timelineProjectId: "",
      dashboardSearch: "",
      notificationLookaheadDays: 7,
      dismissedNotificationIds: {},
      themeMode: "dark",
    });
  }

  function writePreferences(preferences) {
    localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
    emit("preferences:updated", preferences);
  }

  function resetDb(nextDb) {
    localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(nextDb));
    emit("db:updated", nextDb);
  }

  TaskFlow.storage = {
    STORAGE_KEYS,
    createEmptyDb,
    readDb,
    writeDb,
    updateDb,
    readSession,
    writeSession,
    clearSession,
    readPreferences,
    writePreferences,
    resetDb,
  };

  if (typeof window !== "undefined" && !window.__taskflowStorageSyncBound) {
    window.__taskflowStorageSyncBound = true;
    window.addEventListener("storage", function (event) {
      if (event.key === STORAGE_KEYS.db) {
        emit("db:updated", safeParse(event.newValue, createEmptyDb()));
      }
      if (event.key === STORAGE_KEYS.session) {
        emit("session:updated", safeParse(event.newValue, null));
      }
      if (event.key === STORAGE_KEYS.preferences) {
        emit(
          "preferences:updated",
          safeParse(event.newValue, {
            boardProjectId: "",
            timelineProjectId: "",
            dashboardSearch: "",
            notificationLookaheadDays: 7,
            dismissedNotificationIds: {},
            themeMode: "dark",
          })
        );
      }
    });
  }
})();
