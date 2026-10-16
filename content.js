console.log("🚀 TestRailBeautify успешно активирован на этой странице!");
// 1. Функция для названий кейсов (уже проверенная рабочая логика)
function injectCaseTooltips() {
    const caseLinks = document.querySelectorAll('a[href*="/cases/view/"], a[href*="/tests/view/"]');
    caseLinks.forEach(link => {
        const text = link.textContent.trim();
        if (text && !link.hasAttribute('title')) {
            link.setAttribute('title', text);
        }
    });
}

// 2. Функция для элементов дерева (каталог + тест-раны)
function injectTreeTooltips() {
    // Нацеливаемся на все ссылки внутри дерева jstree по классам со скриншотов
    const treeLinks = document.querySelectorAll('#groupTree a, .caseDroppable, .jstree-clicked, [class*="jstree"] > a');
    
    treeLinks.forEach(link => {
        const text = link.textContent.trim();
        // Если у ссылки еще нет подсказки — прописываем её
        if (text && !link.hasAttribute('title')) {
            link.setAttribute('title', text);
        }
    });
}

// Запуск всех фиксов
function runAllTrackers() {
    injectCaseTooltips();
    injectTreeTooltips();
}

// Инициализация расширения
function init() {
    console.log("🚀 TestRailBeautify: Универсальный трекер каталога и ранов запущен!");
    
    // Запускаем сразу при загрузке страницы
    runAllTrackers();

    // Следим за изменениями контента (пагинация, переключение вкладок)
    const contentArea = document.getElementById('content') || document.body;
    const contentObserver = new MutationObserver(() => {
        runAllTrackers();
    });
    contentObserver.observe(contentArea, { childList: true, subtree: true });

    // Следим за боковой панелью сайдбара (где живет дерево groupTree)
    // Как только дерево раскрывается или обновляется, мы мгновенно вешаем подсказки
    const sidebar = document.getElementById('sidebar') || document.querySelector('.sidebar') || document.body;
    const treeObserver = new MutationObserver(() => {
        injectTreeTooltips();
    });
    treeObserver.observe(sidebar, { childList: true, subtree: true });
}

// Старт скрипта
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
