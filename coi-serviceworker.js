/*! coi-serviceworker (robust reload edition) - original by Guido Zuidhof, MIT */
let coepCredentialless = false;
if (typeof window === 'undefined') {
    self.addEventListener("install", () => self.skipWaiting());
    self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
    self.addEventListener("message", (ev) => {
        if (!ev.data) return;
        if (ev.data.type === "coepCredentialless") coepCredentialless = ev.data.value;
    });
    self.addEventListener("fetch", function (event) {
        const r = event.request;
        if (r.cache === "only-if-cached" && r.mode !== "same-origin") return;
        const request = (coepCredentialless && r.mode === "no-cors")
            ? new Request(r, { credentials: "omit" }) : r;
        event.respondWith(
            fetch(request).then((response) => {
                if (response.status === 0) return response;
                const newHeaders = new Headers(response.headers);
                newHeaders.set("Cross-Origin-Embedder-Policy", coepCredentialless ? "credentialless" : "require-corp");
                newHeaders.set("Cross-Origin-Opener-Policy", "same-origin");
                return new Response(response.body, { status: response.status, statusText: response.statusText, headers: newHeaders });
            }).catch((e) => console.error("[coi]", e))
        );
    });
} else {
    (() => {
        const n = navigator;
        if (window.crossOriginIsolated) {
            if (n.serviceWorker && n.serviceWorker.controller) {
                try { n.serviceWorker.controller.postMessage({ type: "coepCredentialless", value: false }); } catch (e) {}
            }
            return;
        }
        if (!window.isSecureContext) { window.__coiFailed = "当前页面不是安全上下文（HTTPS/localhost），无法注册跨源隔离 Service Worker。"; return; }
        if (!n.serviceWorker) { window.__coiFailed = "当前浏览器不支持 Service Worker，无法启用跨源隔离。"; return; }
        const KEY = "kios_coi_reload_at";
        function reloadOnce() {
            const last = Number(sessionStorage.getItem(KEY) || 0);
            if (Date.now() - last < 15000) {
                window.__coiFailed = "Service Worker 已注册，但页面仍未进入跨源隔离状态（浏览器可能禁用了 Service Worker 或禁用了共享内存）。";
                return;
            }
            sessionStorage.setItem(KEY, String(Date.now()));
            window.location.reload();
        }
        n.serviceWorker.register("./coi-serviceworker.js").then((reg) => {
            if (n.serviceWorker.controller || reg.active) { reloadOnce(); return; }
            const inst = reg.installing || reg.waiting;
            if (inst) inst.addEventListener("statechange", () => { if (inst.state === "activated") reloadOnce(); });
            reg.addEventListener("updatefound", () => {
                const w = reg.installing;
                if (w) w.addEventListener("statechange", () => { if (w.state === "activated") reloadOnce(); });
            });
            n.serviceWorker.ready.then(() => { if (!window.crossOriginIsolated) reloadOnce(); });
            setTimeout(() => { if (!window.crossOriginIsolated && !window.__coiFailed) reloadOnce(); }, 2500);
        }).catch((err) => {
            console.error("[coi] register failed", err);
            window.__coiFailed = "跨源隔离 Service Worker 注册失败：" + (err && err.message ? err.message : err);
        });
        n.serviceWorker.addEventListener("controllerchange", () => { if (!window.crossOriginIsolated) reloadOnce(); });
    })();
}
