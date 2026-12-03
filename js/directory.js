const DIRECTORY_SOURCES = {
    pharmacies: {
        title: "Аптеки",
        icon: "💊",
        file: "data/pharmacies.json"
    },
    water: {
        title: "Питна вода",
        icon: "💧",
        file: "data/water.json"
    },
    heating: {
        title: "Пункти обігріву",
        icon: "🔥",
        file: "data/heating.json"
    },
    help: {
        title: "Допомога",
        icon: "🤝",
        file: "data/help.json"
    }
};

let directoryData = [];
let filteredDirectoryData = [];
let visibleDirectoryCount = 30;
const DIRECTORY_PAGE_SIZE = 30;

const searchInput = document.getElementById("directory-search");
const categorySelect = document.getElementById("directory-category");
const districtSelect = document.getElementById("directory-district");
const resultsContainer = document.getElementById("directory-results");
const countElement = document.getElementById("directory-count");
const noticeElement = document.getElementById("directory-notice");

function normalize(value) {
    return String(value ?? "").toLocaleLowerCase("uk-UA").trim();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getName(item, category) {
    return item.name || item.address || DIRECTORY_SOURCES[category].title;
}

function getDescription(item, category) {
    if (category === "pharmacies") {
        return [
            item.opening_hours ? `Графік: ${item.opening_hours}` : "",
            item.phone ? `Телефон: ${item.phone}` : "",
            item.website ? `Сайт: ${item.website}` : ""
        ].filter(Boolean);
    }

    if (category === "water") {
        return [
            item.status ? `Статус: ${item.status}` : "",
            item.generator ? "Є генератор" : "",
            item.well_depth ? `Глибина свердловини: ${item.well_depth} м` : "",
            item.water_analysis ? "Є аналіз води" : ""
        ].filter(Boolean);
    }

    if (category === "heating") {
        return [
            item.destination || "",
            item.working_time ? `Графік: ${item.working_time}` : "",
            item.availability || ""
        ].filter(Boolean);
    }

    return [
        item.description || "",
        item.phones?.length ? `Телефон: ${item.phones.join(", ")}` : "",
        item.working_time ? `Графік: ${item.working_time}` : ""
    ].filter(Boolean);
}

function getSearchText(item) {
    return normalize([
        item.name,
        item.address,
        item.district,
        item.phone,
        ...(item.phones || []),
        item.description,
        item.availability,
        item.working_time
    ].join(" "));
}

function renderCard(entry) {
    const {item, category} = entry;
    const source = DIRECTORY_SOURCES[category];
    const description = getDescription(item, category);

    const district = item.district
        ? `<span>📍 ${escapeHTML(item.district)} район</span>`
        : `<span>📍 Район уточнюється</span>`;

    const phone = item.phone
        ? `<a href="tel:${escapeHTML(item.phone)}">${escapeHTML(item.phone)}</a>`
        : "";

    const phones = item.phones?.length
        ? item.phones.map(number =>
            `<a href="tel:${escapeHTML(number)}">${escapeHTML(number)}</a>`
          ).join(", ")
        : "";

    const mapLink = item.lat != null && item.lon != null
        ? `https://www.openstreetmap.org/?mlat=${encodeURIComponent(item.lat)}&mlon=${encodeURIComponent(item.lon)}#map=17/${encodeURIComponent(item.lat)}/${encodeURIComponent(item.lon)}`
        : "";

    return `
        <article class="directory-card">
            <div class="directory-card-heading">
                <span class="directory-card-icon">${source.icon}</span>
                <span class="directory-card-category">${source.title}</span>
            </div>
            <h3>${escapeHTML(getName(item, category))}</h3>
            <p class="directory-address">${escapeHTML(item.address || "Адреса уточнюється")}</p>
            <div class="directory-card-details">
                ${district}
                ${description.map(text =>
                    `<p>${escapeHTML(text)}</p>`
                ).join("")}
                ${phone ? `<p>☎ ${phone}</p>` : ""}
                ${phones ? `<p>☎ ${phones}</p>` : ""}
            </div>
            ${mapLink ? `
                <a class="directory-map-link"
                   href="${mapLink}" target="_blank" rel="noopener">
                    Відкрити на карті →
                </a>` : ""}
        </article>
    `;
}

function updateDistrictOptions() {
    const districts = [...new Set(
        directoryData
            .map(entry => entry.item.district)
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "uk"));

    const current = districtSelect.value;

    districtSelect.innerHTML =
        '<option value="all">Усі райони</option>' +
        districts.map(district =>
            `<option value="${escapeHTML(district)}">${escapeHTML(district)}</option>`
        ).join("");

    if (districts.includes(current)) {
        districtSelect.value = current;
    }
}

function renderDirectory() {
    const query = normalize(searchInput.value);
    const category = categorySelect.value;
    const district = districtSelect.value;

    filteredDirectoryData = directoryData.filter(entry => {
        if (category !== "all" && entry.category !== category) return false;
        if (district !== "all" && entry.item.district !== district) return false;
        return !query || getSearchText(entry.item).includes(query);
    });

    visibleDirectoryCount = DIRECTORY_PAGE_SIZE;

    countElement.textContent =
        `Знайдено записів: ${filteredDirectoryData.length}`;

    const pharmacyWarning = filteredDirectoryData.some(
        entry => entry.category === "pharmacies" && !entry.item.district
    );

    noticeElement.hidden = !pharmacyWarning;
    noticeElement.textContent = pharmacyWarning
        ? "Для аптек район ще не визначений. У загальному списку Києва вони відображаються за адресами та координатами."
        : "";

    if (!filteredDirectoryData.length) {
        resultsContainer.innerHTML = `
            <div class="directory-empty">
                <span>🔎</span>
                <h3>Нічого не знайдено</h3>
                <p>Спробуйте змінити пошуковий запит або фільтри.</p>
            </div>
        `;
        return;
    }

    renderVisibleDirectory();
}

function renderVisibleDirectory() {
    const visibleEntries = filteredDirectoryData.slice(0, visibleDirectoryCount);
    resultsContainer.innerHTML = visibleEntries.map(renderCard).join("");

    if (visibleDirectoryCount < filteredDirectoryData.length) {
        const remaining = filteredDirectoryData.length - visibleDirectoryCount;
        const nextCount = Math.min(DIRECTORY_PAGE_SIZE, remaining);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "directory-load-more";
        button.textContent =
            `Показати ще ${nextCount} (залишилося ${remaining})`;

        button.addEventListener("click", () => {
            visibleDirectoryCount += DIRECTORY_PAGE_SIZE;
            renderVisibleDirectory();
        });

        resultsContainer.appendChild(button);
    }
}

async function loadDirectory() {
    try {
        const entries = await Promise.all(
            Object.entries(DIRECTORY_SOURCES).map(async ([category, source]) => {
                const response = await fetch(source.file);

                if (!response.ok) {
                    throw new Error(`Не вдалося завантажити ${source.file}`);
                }

                const items = await response.json();

                if (!Array.isArray(items)) {
                    throw new Error(`Невірний формат ${source.file}`);
                }

                return items.map(item => ({item, category}));
            })
        );

        directoryData = entries.flat();

        updateDistrictOptions();
        renderDirectory();
    } catch (error) {
        console.error("Помилка довідника:", error);

        countElement.textContent = "Не вдалося завантажити дані";

        resultsContainer.innerHTML = `
            <div class="directory-empty">
                <h3>Помилка завантаження</h3>
                <p>Перевірте підключення та доступність файлів довідника.</p>
            </div>
        `;
    }
}

searchInput.addEventListener("input", renderDirectory);
categorySelect.addEventListener("change", renderDirectory);
districtSelect.addEventListener("change", renderDirectory);

loadDirectory();
