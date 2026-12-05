/* ==========================================================================
   TestRailBeautify — Управляющая логика фиче-тоглов (content.js)
   ========================================================================= */

// Переменные для независимого контроля мышиных подсказок
let isCaseTitlesActive = true;
let isTreeTitlesActive = true;

// Главный динамический обработчик наведения мыши
function handleMouseOver(event) {
    const target = event.target;
    if (!target) return;

    // 1. ПРОВЕРКА ДЛЯ КАТАЛОГА И ТЕСТ-РАНОВ (Тогл: Подсказки названий кейсов)
    if (isCaseTitlesActive) {
        const caseLink = target.closest('a[href*="/cases/view/"], a[href*="/tests/view/"]');
        if (caseLink) {
            if (!caseLink.hasAttribute('title')) {
                const titleElement = caseLink.querySelector('.title') || caseLink.querySelector('span') || caseLink;

                if (titleElement && (target === titleElement || titleElement.contains(target))) {
                    showNativeTooltip(titleElement, titleElement.textContent.trim());
                }
            }
            return; // Выходим, если это был кейс
        }
    }

    // 2. ПРОВЕРКА ДЛЯ БОКОВОГО ДЕРЕВА ПАПОК (Тогл: Подсказки в дереве папок)
    if (isTreeTitlesActive) {
        const treeLink = target.closest('#groupTree a, .caseDroppable, .jstree-clicked, [class*="jstree"] > a');
        if (treeLink && !treeLink.hasAttribute('title')) {
            const treeElement = treeLink.querySelector('span[id^="sectionNameAlt-"]') || treeLink.querySelector('span') || treeLink;
            showNativeTooltip(treeElement, treeElement.textContent.trim());
        }
    }
}

// Добавляет нативную подсказку title, не затирая уже существующую, и снимает её при уходе курсора
function showNativeTooltip(element, text) {
    if (!element || !text || element.hasAttribute('title')) return;

    element.setAttribute('title', text);

    element.addEventListener('mouseleave', () => {
        element.removeAttribute('title');
    }, { once: true });
}

// Функция динамического применения классов и конфигураций на тег body
function applyFeatureClasses() {
    const keys = ['main', 'stepsLines', 'folderDesc', 'caseTitles', 'treeTitles', 'editMode'];
    
    chrome.storage.local.get(keys, (res) => {
        if (!document.body) return;

        // Главный выключатель расширения
        const isMainActive = res.main !== false;

        // Если расширение выключено — полностью очищаем body и выключаем все скрипты
        if (!isMainActive) {
            document.body.classList.remove('tr-beautify-steps', 'tr-beautify-edit', 'tr-beautify-folder-desc');
            isCaseTitlesActive = false;
            isTreeTitlesActive = false;
            return;
        }

        // Управляем CSS-классами для стилей (styles.css)
        if (res.stepsLines !== false) document.body.classList.add('tr-beautify-steps');
        else document.body.classList.remove('tr-beautify-steps');

        if (res.editMode !== false) document.body.classList.add('tr-beautify-edit');
        else document.body.classList.remove('tr-beautify-edit');

        if (res.folderDesc !== false) document.body.classList.add('tr-beautify-folder-desc');
        else document.body.classList.remove('tr-beautify-folder-desc');

        // Независимо управляем активностью JS-подсказок
        isCaseTitlesActive = res.caseTitles !== false;
        isTreeTitlesActive = res.treeTitles !== false;

    });
}

// Инициализация расширения
function init() {
    if (!document.body) {
        document.addEventListener('DOMContentLoaded', init);
        return;
    }

    // При загрузке страницы мгновенно накатываем сохраненные настройки
    applyFeatureClasses();

    // Запускаем глобальный слушатель мыши для подсказок
    document.addEventListener('mouseover', handleMouseOver, { passive: true });

    // Слушаем сигналы от всплывающего popup-меню для мгновенного переключения «на лету»
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === "updateStyles") {
            applyFeatureClasses();
        }
    });

    // Синхронизируем настройки во всех открытых вкладках TestRail, а не только в активной
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local') {
            applyFeatureClasses();
        }
    });
}

// Безопасный старт скрипта в зависимости от готовности DOM дерева страницы
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
