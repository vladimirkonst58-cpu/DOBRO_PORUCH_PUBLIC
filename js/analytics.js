document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "http://127.0.0.1:8001/api/public/analytics";

    const labels = {
        categories: {
            emergency: "Екстрена допомога",
            food: "Продукти",
            other: "Інші звернення",
            unknown: "Не визначено"
        },
        urgency: {
            critical: "Критична",
            normal: "Звичайна",
            unknown: "Не визначено"
        },
        events: {
            created: "Створено звернень",
            taken: "Прийнято в роботу",
            completed: "Виконано"
        }
    };

    const periodNames = {
        today: "Сьогодні",
        week: "Поточний тиждень",
        month: "Поточний місяць",
        all: "За весь час"
    };

    const elements = {
        total: document.getElementById("a-total"),
        new: document.getElementById("a-new"),
        done: document.getElementById("a-done"),
        critical: document.getElementById("a-critical"),
        categories: document.getElementById("category-chart"),
        urgency: document.getElementById("urgency-chart"),
        events: document.getElementById("events-chart"),
        daily: document.getElementById("daily-chart"),
        status: document.getElementById("analytics-status"),
        period: document.getElementById("analytics-period-label")
    };

    function renderBars(container, data, names) {
        container.replaceChildren();

        const entries = Object.entries(data || {});
        if (!entries.length) {
            container.textContent = "За цей період даних немає.";
            return;
        }

        const maxValue = Math.max(...entries.map(([, value]) => value), 1);

        entries.forEach(([key, value]) => {
            const row = document.createElement("div");
            row.className = "analytics-bar-row";

            const name = document.createElement("span");
            name.className = "analytics-bar-name";
            name.textContent = names[key] || key;

            const track = document.createElement("div");
            track.className = "analytics-bar-track";

            const fill = document.createElement("div");
            fill.className = "analytics-bar-fill";
            fill.style.width = `${(value / maxValue) * 100}%`;

            track.appendChild(fill);

            const number = document.createElement("strong");
            number.textContent = value;

            row.append(name, track, number);
            container.appendChild(row);
        });
    }

    function renderDaily(items) {
        elements.daily.replaceChildren();

        if (!items || !items.length) {
            elements.daily.textContent = "За цей період даних немає.";
            return;
        }

        const maxValue = Math.max(...items.map(item => item.count), 1);

        items.forEach(item => {
            const column = document.createElement("div");
            column.className = "daily-column";

            const number = document.createElement("strong");
            number.textContent = item.count;

            const track = document.createElement("div");
            track.className = "daily-column-track";

            const bar = document.createElement("div");
            bar.className = "daily-column-bar";
            bar.style.height = `${Math.max(item.count / maxValue * 100, item.count ? 8 : 0)}%`;

            track.appendChild(bar);

            const day = document.createElement("span");
            day.textContent = item.date.slice(8, 10) + "." + item.date.slice(5, 7);

            column.append(number, track, day);
            elements.daily.appendChild(column);
        });
    }

    async function loadAnalytics(period) {
        elements.status.textContent = "Завантаження даних...";
        elements.period.textContent = periodNames[period];

        try {
            const response = await fetch(
                `${API_URL}?period=${encodeURIComponent(period)}`,
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error(`Помилка сервера: ${response.status}`);
            }

            const data = await response.json();

            elements.total.textContent = data.total_requests ?? 0;
            elements.new.textContent = data.statuses?.new ?? 0;
            elements.done.textContent = data.statuses?.done ?? 0;
            elements.critical.textContent = data.urgency?.critical ?? 0;

            renderBars(elements.categories, data.categories, labels.categories);
            renderBars(elements.urgency, data.urgency, labels.urgency);
            renderBars(elements.events, data.events, labels.events);
            renderDaily(data.daily);

            elements.status.textContent =
                `Період: ${data.date_from} — ${data.date_to}. Дані отримано з бази звернень.`;

        } catch (error) {
            console.error("Помилка аналітики:", error);
            elements.status.textContent =
                "Не вдалося завантажити дані. Перевірте з'єднання із сервером.";
        }
    }

    document.querySelectorAll(".period-button").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".period-button").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");
            loadAnalytics(button.dataset.period);
        });
    });

    loadAnalytics("week");
});
