console.log("🚀 TestRailBeautify успешно активирован на этой странице!");
// Функция, которая находит названия кейсов везде (в каталоге и в тест-ранах) и прописывает им title
function injectCaseTooltips() {
    // Расширяем поиск: ищем ссылки, содержащие ЛИБО "/cases/view/", ЛИБО "/tests/view/"
    const caseLinks = document.querySelectorAll('a[href*="/cases/view/"], a[href*="/tests/view/"]');
    
    caseLinks.forEach(link => {
        const text = link.textContent.trim();
        
        // Если у ссылки еще нет подсказки — записываем в title полное название
        if (text && !link.hasAttribute('title')) {
            link.setAttribute('title', text);
        }
    });
}


// Инициализация точечного трекера
function init() {
    console.log("🚀 TestRailBeautify: Нативный трекер названий кейсов запущен!");
    
    // 1. Запускаем сразу при загрузке страницы
    injectCaseTooltips();

    // 2. Настраиваем слежку только за контентом (чтобы подсказки работали при пагинации и переключении фильтров)
    const contentArea = document.getElementById('content') || document.body;
    const observer = new MutationObserver(() => {
        injectCaseTooltips();
    });

    observer.observe(contentArea, {
        childList: true,
        subtree: true
    });
}

// Старт скрипта
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
