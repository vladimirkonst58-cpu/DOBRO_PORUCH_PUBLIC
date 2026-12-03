document.addEventListener("DOMContentLoaded", async function () {
    const totalElement = document.getElementById("stat-total");
    const pendingElement = document.getElementById("stat-pending");
    const doneElement = document.getElementById("stat-done");
    const statusElement = document.getElementById("stats-status");

    if (!totalElement || !pendingElement || !doneElement) {
        return;
    }

    try {
        const response = await fetch(
            "http://127.0.0.1:8001/api/public/stats",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Сервер вернул ошибку: " + response.status);
        }

        const data = await response.json();

        const total = Number(data.total_requests) || 0;
        const done = Number(data.statuses?.done) || 0;
        const pending = Math.max(0, total - done);

        totalElement.textContent = total;
        pendingElement.textContent = pending;
        doneElement.textContent = done;

        statusElement.textContent = "Дані отримано з бази звернень";
    } catch (error) {
        console.error("Помилка завантаження статистики:", error);
        statusElement.textContent =
            "Не вдалося завантажити статистику. Перевірте з'єднання із сервером.";
    }
});
