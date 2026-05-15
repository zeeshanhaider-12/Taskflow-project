(function () {
  const TaskFlow = (window.TaskFlow = window.TaskFlow || {});

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function toDate(value) {
    return value ? new Date(value) : new Date();
  }

  function uid(prefix) {
    return [
      prefix,
      Date.now().toString(36),
      Math.random().toString(36).slice(2, 8),
    ].join("_");
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function formatDate(value) {
    if (!value) return "Not set";
    return toDate(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function formatDateTime(value) {
    if (!value) return "Not set";
    return toDate(value).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function toInputDate(value) {
    if (!value) return "";
    const date = toDate(value);
    return [
      date.getFullYear(),
      pad(date.getMonth() + 1),
      pad(date.getDate()),
    ].join("-");
  }

  function initials(name) {
    return String(name || "TF")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((item) => item[0].toUpperCase())
      .join("");
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(Number(value) || 0, min), max);
  }

  function diffInDays(startValue, endValue) {
    const start = new Date(toInputDate(startValue));
    const end = new Date(toInputDate(endValue));
    const milliseconds = end.getTime() - start.getTime();
    return Math.round(milliseconds / (1000 * 60 * 60 * 24));
  }

  function addDays(value, days) {
    const date = new Date(toInputDate(value));
    date.setDate(date.getDate() + Number(days || 0));
    return toInputDate(date);
  }

  function percent(value) {
    return `${clamp(value, 0, 100)}%`;
  }

  function parseQuery() {
    return new URLSearchParams(window.location.search);
  }

  function getQueryParam(name) {
    return parseQuery().get(name);
  }

  function setQueryParams(params) {
    const search = parseQuery();
    Object.keys(params || {}).forEach((key) => {
      const value = params[key];
      if (value === null || value === undefined || value === "") {
        search.delete(key);
      } else {
        search.set(key, value);
      }
    });
    const newUrl = `${window.location.pathname}?${search.toString()}`;
    window.history.replaceState({}, "", newUrl);
  }

  function currency(value) {
    const amount = Number(value || 0);
    return amount.toLocaleString(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  }

  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  TaskFlow.utils = {
    uid,
    nowIso,
    clone,
    formatDate,
    formatDateTime,
    toInputDate,
    initials,
    escapeHtml,
    clamp,
    diffInDays,
    addDays,
    percent,
    getQueryParam,
    setQueryParams,
    currency,
    downloadJson,
  };
})();
