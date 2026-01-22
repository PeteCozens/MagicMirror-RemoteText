/* eslint-disable no-console */
const NodeHelper = require("node_helper");
const https = require("https");
const http = require("http");
const { URL } = require("url");

module.exports = NodeHelper.create({
  start() {
    this.url = null;
    this.interval = 10 * 60 * 1000;
    this.timer = null;
  },

  socketNotificationReceived(notification, payload) {
    if (notification !== "CONFIG") return;

    this.url = payload?.url || null;
    this.interval = Number(payload?.interval) || (10 * 60 * 1000);

    if (this.timer) clearInterval(this.timer);

    this.fetchAndSend();
    this.timer = setInterval(() => this.fetchAndSend(), this.interval);
  },

  fetchAndSend() {
    if (!this.url) {
      this.sendSocketNotification("TEXT", { error: true });
      return;
    }

    let u;
    try {
      u = new URL(this.url);
    } catch {
      this.sendSocketNotification("TEXT", { error: true });
      return;
    }

    const client = u.protocol === "https:" ? https : http;

    const req = client.get(u, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        this.sendSocketNotification("TEXT", { error: true });
        return;
      }

      res.setEncoding("utf8");
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        // Empty means no content
        if (!data || data.length === 0) {
          this.sendSocketNotification("TEXT", { text: "" });
          return;
        }
        // Display "as is"
        this.sendSocketNotification("TEXT", { text: data });
      });
    });

    req.on("error", () => {
      this.sendSocketNotification("TEXT", { error: true });
    });

    req.setTimeout(15000, () => {
      req.destroy(new Error("timeout"));
    });
  }
});
