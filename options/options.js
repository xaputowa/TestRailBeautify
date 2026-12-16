// ==========================================================================
// TestRailBeautify — страница настроек (options.js)
// Поле «Адрес TestRail»: ограничивает работу расширения указанным доменом.
// В storage.local хранится массив testrailHosts (имена хостов без схемы/пути).
// Пустой/отсутствующий массив = ограничение не задано (автоопределение).
// ==========================================================================

const input = document.getElementById('testrailUrlInput');
const saveBtn = document.getElementById('saveBtn');
const statusMsg = document.getElementById('statusMsg');

// Нормализация введённых адресов: «https://qa.site.com/path» → «qa.site.com».
// Схему можно не писать — подставляем https:// автоматически.
// Ошибочные записи отбрасываются (попадут в предупреждение).
function normalizeHosts(raw) {
    const entries = raw.split(/[,\s;]+/).map(s => s.trim()).filter(Boolean);
    const hosts = [];
    const invalid = [];
    entries.forEach(entry => {
        let url = entry;
        if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'https://' + url;
        try {
            const host = new URL(url).hostname.toLowerCase();
            if (host && !hosts.includes(host)) hosts.push(host);
        } catch (e) {
            invalid.push(entry);
        }
    });
    return { hosts, invalid };
}

// Загрузка текущего значения при открытии страницы
chrome.storage.local.get(['testrailHosts'], (res) => {
    const hosts = res.testrailHosts || [];
    input.value = hosts.join(', ');
});

// Сохранение
saveBtn.addEventListener('click', () => {
    const { hosts, invalid } = normalizeHosts(input.value);

    chrome.storage.local.set({ testrailHosts: hosts }, () => {
        input.value = hosts.join(', ');
        let text = hosts.length
            ? 'Сохранено: ' + hosts.join(', ')
            : 'Сохранено: адрес не задан — работает автоопределение.';
        statusMsg.classList.remove('warn');
        if (invalid.length) {
            statusMsg.classList.add('warn');
            text += ' Пропущены некорректные адреса: ' + invalid.join(', ');
        }
        statusMsg.textContent = text;
    });
});

// Сохранение по Enter
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveBtn.click();
});
