/* ==========================================================================
   TestRailBeautify — Управляющая логика фиче-тоглов (content.js)
   ========================================================================= */

// Переменная для контроля работы мышиного трекера подсказок
let isTitlesFeatureActive = true;

// 1. Динамический трекер подсказок (наша стабильная логика)
function handleMouseOver(event) {
    // Если фича подсказок отключена в меню — полностью игнорируем события мыши
    if (!isTitlesFeatureActive) return;

    const target = event.target;
    if (!target) return;

    // Проверка для каталога и тест-ранов
    const caseLink = target.closest('a[href*="/cases/view/"], a[href*="/tests/view/"]');
    if (caseLink) {
        const titleElement = caseLink.querySelector('.title') || caseLink.querySelector('span') || caseLink;
        if (titleElement && (target === titleElement || titleElement.contains(target))) {
            const pureTitle = titleElement.textContent.trim();
            if (pureTitle && !titleElement.hasAttribute('title')) {
                titleElement.setAttribute('title', pureTitle);
                if (caseLink !== titleElement) {
                    caseLink.removeAttribute('title');
                }
                titleElement.addEventListener('mouseleave', () => {
                    titleElement.removeAttribute('title');
                }, { once: true });
            }
        }
        return;
    }

    // Проверка для бокового дерева папок
    const treeLink = target.closest('#groupTree a, .caseDroppable, .jstree-clicked, [class*="jstree"] > a');
    if (treeLink) {
        const treeElement = treeLink.querySelector('span[id^="sectionNameAlt-"]') || treeLink.querySelector('span') || treeLink;
        const pureTreeTitle = treeElement.textContent.trim();
        if (pureTreeTitle && !treeElement.hasAttribute('title')) {
            treeElement.setAttribute('title', pureTreeTitle);
            if (treeLink !== treeElement) {
                treeLink.removeAttribute('title');
            }
            treeElement.addEventListener('mouseleave', () => {
                treeElement.removeAttribute('title');
            }, { once: true });
        }
    }
}

// 2. Функция применения классов конфигурации на тег body
function applyFeatureClasses() {
    const keys = ['main', 'stepsLines', 'editMode', 'titles', 'folderDesc'];
    
    chrome.storage.local.get(keys, (res) => {
        if (!document.body) return;

        // Главный выключатель расширения
        const isMainActive = res.main !== false;

        // Если расширение выключено — полностью очищаем body от наших классов и отключаем подсказки
        if (!isMainActive) {
            document.body.classList.remove('tr-beautify-steps', 'tr-beautify-edit', 'tr-beautify-folder-desc');
            isTitlesFeatureActive = false;
            console.log("💤 TestRailBeautify: Расширение полностью отключено.");
            return;
        }

        // Управляем классами для стилей (styles.css) в зависимости от тоглов
        // Чекбокс включен, если в базе нет значения false
        if (res.stepsLines !== false) document.body.classList.add('tr-beautify-steps');
        else document.body.classList.remove('tr-beautify-steps');

        if (res.editMode !== false) document.body.classList.add('tr-beautify-edit');
        else document.body.classList.remove('tr-beautify-edit');

        if (res.folderDesc !== false) document.body.classList.add('tr-beautify-folder-desc');
        else document.body.classList.remove('tr-beautify-folder-desc');

        // Управляем активностью JS-фичи подсказок
        isTitlesFeatureActive = res.titles !== false;

        console.log("🚀 TestRailBeautify: Конфигурация фич успешно обновлена!");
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
}

// Безопасный старт скрипта
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
