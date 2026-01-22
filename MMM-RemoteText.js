/* global Module */

Module.register("MMM-RemoteText", {
  defaults: {
    url: "",
    interval: 10 * 60 * 1000, // 10 minutes
    fadeSpeed: 500
  },

  start() {
    this.text = "...";
    this.loaded = false;

    this.sendSocketNotification("CONFIG", {
      url: this.config.url,
      interval: this.config.interval
    });
  },

  getStyles() {
    return ["MMM-RemoteText.css"];
  },

  socketNotificationReceived(notification, payload) {
    if (notification !== "TEXT") return;

    if (payload?.error) {
      this.text = "File not found";
    } else if (!payload?.text || payload.text.length === 0) {
      this.text = "...";
    } else {
      this.text = payload.text;
    }

    this.loaded = true;
    this.updateDom(this.config.fadeSpeed);
  },

  // Minimal HTML escaping to avoid injection while preserving text "as is"
  escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  },

  getDom() {
    const wrapper = document.createElement("div");
    wrapper.className = "mmm-remote-text calendar";

    const title = document.createElement("div");
    title.className = "title";

    // Render first line bold, preserve all whitespace/newlines
    const s = String(this.text ?? "");
    const idx = s.search(/\r?\n/);
    const first = idx === -1 ? s : s.slice(0, idx);
    const rest = idx === -1 ? "" : s.slice(idx);

    title.innerHTML = `<strong>${this.escapeHtml(first)}</strong>${this.escapeHtml(rest)}`;

    wrapper.appendChild(title);
    return wrapper;
  }
});
