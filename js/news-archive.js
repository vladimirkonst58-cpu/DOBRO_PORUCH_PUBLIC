let archiveLoading = false;
const ARCHIVE_REFRESH_MS = 10 * 60 * 1000;

async function loadNewsArchive() {
    const container = document.querySelector("#all-news-list");
    if (!container || archiveLoading) return;

    archiveLoading = true;

    try {
        const response = await fetch("data/news.json?v=" + Date.now(), {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Не вдалося завантажити новини: " + response.status);
        }

        const news = await response.json();
        const items = Array.isArray(news) ? [...news] : [];
        items.sort((a, b) => new Date(b.date) - new Date(a.date));

        container.innerHTML = "";

        if (!items.length) {
            const empty = document.createElement("p");
            empty.className = "news-empty-status";
            empty.textContent =
                "За останні 24 години нових схвалених повідомлень щодо допомоги чи комунальних сервісів немає. Офіційний канал: t.me/KyivCityOfficial";
            container.appendChild(empty);
            return;
        }

        items.forEach(item => {
            const article = document.createElement("article");
            article.className = "archive-news-item";
            article.style.cursor = "pointer";

            const picture = document.createElement("div");
            picture.className = "archive-news-picture";
            picture.textContent = item.icon || "📰";

            const content = document.createElement("div");
            content.className = "archive-news-content";

            const category = document.createElement("span");
            category.className = "archive-news-category";
            category.textContent = item.category || "Допомога";

            const title = document.createElement("h3");
            title.textContent = item.title || "Без заголовка";

            const date = document.createElement("time");
            date.textContent = item.date
                ? new Date(item.date + "T12:00:00").toLocaleDateString("uk-UA", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                })
                : "Дата невідома";

            const hint = document.createElement("div");
            hint.className = "archive-news-hint";
            hint.textContent = "＋ Натисніть, щоб розгорнути новину";
            hint.style.cssText =
                "margin-top:10px;color:#5b55c8;font-size:14px;";

            const details = document.createElement("div");
            details.className = "archive-news-details";
            details.hidden = true;
            details.style.cssText =
                "margin-top:15px;padding:15px;background:#f0f3fa;" +
                "border-radius:10px;line-height:1.7;";

            const summaryText = document.createElement("p");
            summaryText.textContent = item.summary || "Опис відсутній.";
            summaryText.style.whiteSpace = "pre-wrap";
            details.appendChild(summaryText);

            if (item.source_url) {
                const source = document.createElement("a");
                source.href = item.source_url;
                source.textContent =
                    "Джерело: " +
                    (item.source_name || "КМДА — Telegram");
                source.target = "_blank";
                source.rel = "noopener noreferrer";
                source.className = "news-source";
                source.style.display = "inline-block";
                source.style.marginTop = "12px";

                details.appendChild(source);
            }

            content.append(category, title, date, hint, details);
            article.append(picture, content);
            container.appendChild(article);

            article.addEventListener("click", event => {
                if (event.target.closest("a")) return;

                details.hidden = !details.hidden;

                hint.textContent = details.hidden
                    ? "＋ Натисніть, щоб розгорнути новину"
                    : "− Натисніть, щоб згорнути новину";
            });
        });

        console.log("Завантажено схвалених новин:", items.length);
    } catch (error) {
        console.error("Помилка завантаження новин:", error);
        container.textContent =
            "Не вдалося завантажити новини. Спробуйте оновити сторінку.";
    } finally {
        archiveLoading = false;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadNewsArchive();
    setInterval(loadNewsArchive, ARCHIVE_REFRESH_MS);
});
