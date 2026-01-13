// network.js

export function startNetworkMonitor(onStatusChange) {
    async function checkInternet() {
        try {
            await fetch("https://www.google.com/favicon.ico", {
                method: "HEAD",
                mode: "no-cors"
            });
            onStatusChange(true);
        } catch {
            onStatusChange(false);
        }
    }

    // Initial check
    checkInternet();

    // Browser events
    window.addEventListener("online", checkInternet);
    window.addEventListener("offline", () => onStatusChange(false));

    // Periodic check (every 5s)
    setInterval(checkInternet, 5000);
}
