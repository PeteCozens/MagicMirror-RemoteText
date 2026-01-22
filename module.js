/* global Module, Log */

Module.register("MMM-RemoteText", {
  defaults: {
    url: "",
    interval: 10 * 60 * 1000 // 10 minutes
  },

  start() {
    this.text = "";
    this.loaded = false;

    // Ask node_helper to fetch immediately and then on an interval
    this.sendSocketNotification("CONFIG", {
      url: this.config.url,
      interval: this.config.interval
    });
  },

  socketNotificationReceived(notification, payload) {
    if (notification !== "TEXT") return;

    this.text = payload?.text ?? "File not found";
    this.loaded = true;
    this.updateDom();
  },

  getStyles() {
    return ["MMM-RemoteText.css"];
  },

  getDom() {
    const wrap = document.createElement("div");
    wrap.className = "MMM-RemoteText bright";

    const text = this.loaded ? (this.text ?? "") : "...";
    const lines = String(text).split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const lineEl = document.createElement("div");
      lineEl.className = i === 0 ? "line first-line" : "line";
      lineEl.textContent = lines[i];
      wrap.appendChild(lineEl);
    }

    return wrap;
  }
});
