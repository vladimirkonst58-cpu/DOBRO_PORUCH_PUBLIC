let newsLoading = false;
const NEWS_REFRESH_MS = 10 * 60 * 1000;

function renderStatusMessage(container, text) {
    const heading = container.querySelector(".section-heading");
    container.innerHTML = "";
    if (heading) container.appendChild(heading);

    const statusEl = document.createElement("p");
    statusEl.className = "news-empty-status";
    statusEl.textContent = text;
    container.appendChild(statusEl);
}

async function loadNews() {
    const newsContainer = document.querySelector(".news-card");
    if (!newsContainer || newsLoading) return;

    newsLoading = true;

    try {
        const response = await fetch(`data/news.json?t=${Date.now()}`, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`Ошибка загрузки новостей: ${response.status}`);
        }

        const news = await response.json();
        if (!Array.isArray(news)) {
            throw new Error("Некорректный формат news.json");
        }

        news.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (news.length === 0) {
            renderStatusMessage(
                newsContainer,
                "За останні 24 години нових повідомлень щодо допомоги чи комунальних сервісів не надходило. Офіційний канал: t.me/KyivCityOfficial"
            );
            return;
        }

        const heading = newsContainer.querySelector(".section-heading");
        newsContainer.innerHTML = "";
        if (heading) newsContainer.appendChild(heading);

        news.slice(0, 2).forEach(item => {
            const article = document.createElement("article");
            article.className = "news-item";

            const picture = document.createElement("div");
            picture.className = "news-picture";
            picture.textContent = item.icon || "📰";

            const text = document.createElement("div");
            text.className = "news-text";

            const title = document.createElement("h3");
            title.textContent = item.title;

            const summary = document.createElement("p");
            summary.textContent = item.summary;

            const date = document.createElement("time");
            date.dateTime = item.date;
            date.textContent = new Date(item.date + "T12:00:00")
                .toLocaleDateString("uk-UA", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                });

            const source = document.createElement("a");
            source.href = item.source_url;
            source.textContent = `Джерело: ${item.source_name}`;
            source.target = "_blank";
            source.rel = "noopener noreferrer";
            source.className = "news-source";

            text.append(title, summary, date, source);
            article.append(picture, text);
            newsContainer.appendChild(article);
        });
    } catch (error) {
        console.error("Не вдалося завантажити новини:", error);
        renderStatusMessage(
            newsContainer,
            "Не вдалося оновити стрічку новин. Спробуємо автоматично за кілька хвилин."
        );
    } finally {
        newsLoading = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadNews();
    setInterval(loadNews, NEWS_REFRESH_MS);
});
