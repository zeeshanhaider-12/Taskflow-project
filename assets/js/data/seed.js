(function () {
  const TaskFlow = (window.TaskFlow = window.TaskFlow || {});
  const { nowIso } = TaskFlow.utils;
  const { readDb, resetDb } = TaskFlow.storage;

  function buildSeedDatabase() {
    const now = nowIso();

    const users = [
      {
        id: "user_admin",
        name: "Admin",
        email: "admin@gmail.com",
        password: "admin123",
        role: "admin",
        avatar: "A",
        status: "active",
        createdAt: now,
      },
    ];

    return {
      meta: {
        version: "1.0.0",
        seeded: true,
        seedProfile: "clean-admin",
        lastUpdated: now,
      },
      users,
      projects: [],
      tasks: [],
      comments: [],
      projectMembers: [],
      activityLogs: [],
    };
  }

  function hasLegacyDemoData(db) {
    if (!db || !db.meta || !db.meta.seeded) return false;

    const demoUserIds = ["user_ali", "user_sara", "user_hamza"];
    const demoProjectIds = ["proj_brand", "proj_mobile", "proj_content"];
    const hasDemoUsers = (db.users || []).some((user) => demoUserIds.includes(user.id));
    const hasDemoProjects = (db.projects || []).some((project) => demoProjectIds.includes(project.id));
    const hasDemoActivity = (db.activityLogs || []).some(
      (activity) => activity && activity.message === "Demo workspace created"
    );

    return hasDemoUsers || hasDemoProjects || hasDemoActivity;
  }

  function ensureSeedData() {
    const db = readDb();
    if (!db.meta || !db.meta.seeded || !Array.isArray(db.users) || !db.users.length) {
      const seededDb = buildSeedDatabase();
      resetDb(seededDb);
      return seededDb;
    }

    if (hasLegacyDemoData(db) || db.meta.seedProfile !== "clean-admin") {
      const cleanDb = buildSeedDatabase();
      resetDb(cleanDb);
      return cleanDb;
    }

    return db;
  }

  TaskFlow.seed = {
    buildSeedDatabase,
    ensureSeedData,
  };
})();
