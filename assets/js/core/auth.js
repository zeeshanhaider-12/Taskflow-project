(function () {
  const TaskFlow = (window.TaskFlow = window.TaskFlow || {});
  const { readDb, readSession, writeSession, clearSession } = TaskFlow.storage;
  const { canAccessPage } = TaskFlow.permissions;
  const { ensureSeedData } = TaskFlow.seed;

  function getCurrentUser() {
    ensureSeedData();
    const session = readSession();
    if (!session || !session.userId) return null;
    const db = readDb();
    return db.users.find((user) => user.id === session.userId && user.status === "active") || null;
  }

  function login(identifier, password) {
    ensureSeedData();
    const db = readDb();
    const user = db.users.find((item) => {
      const normalizedIdentifier = String(identifier || "").trim().toLowerCase();
      return (
        item.status === "active" &&
        (item.email.toLowerCase() === normalizedIdentifier ||
          item.name.toLowerCase() === normalizedIdentifier) &&
        item.password === password
      );
    });

    if (!user) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }

    writeSession({
      userId: user.id,
      loginAt: new Date().toISOString(),
    });

    return {
      success: true,
      user,
    };
  }

  function logout() {
    clearSession();
    if (TaskFlow.ui && typeof TaskFlow.ui.navigateWithLoader === "function") {
      TaskFlow.ui.navigateWithLoader("login.html");
      return;
    }
    window.location.href = "login.html";
  }

  function requireGuest() {
    ensureSeedData();
    const user = getCurrentUser();
    if (user) {
      window.location.href = "dashboard.html";
      return false;
    }
    return true;
  }

  function requireAuth(pageName) {
    ensureSeedData();
    const user = getCurrentUser();
    if (!user) {
      window.location.href = "login.html";
      return null;
    }

    if (pageName && !canAccessPage(user, pageName)) {
      window.location.href = "dashboard.html";
      return null;
    }

    return user;
  }

  TaskFlow.auth = {
    getCurrentUser,
    login,
    logout,
    requireGuest,
    requireAuth,
  };
})();
