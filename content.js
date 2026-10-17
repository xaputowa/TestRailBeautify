/* ==========================================================================
   TestRailBeautify — Динамический трекер подсказок для всего сайта (content.js)
   ========================================================================= */

// Обработчик наведения мыши
function handleMouseOver(event) {
    const target = event.target;
    if (!target) return;

    // 1. ПРОВЕРКА ДЛЯ КАТАЛОГА И ТЕСТ-РАНОВ
    // Ищем, наведен ли курсор на само название кейса (в каталоге это .title, в ранах может быть ссылка или ячейка)
    const caseLink = target.closest('a[href*="/cases/view/"], a[href*="/tests/view/"]');
    
    if (caseLink) {
        // Вытаскиваем изолированный текстовый элемент названия, чтобы проигнорировать соседние колонки
        const titleElement = caseLink.querySelector('.title') || caseLink.querySelector('span') || caseLink;
        
        // Вешаем подсказку только если мышка находится на самом текстовом элементе
        if (titleElement && (target === titleElement || titleElement.contains(target))) {
            const pureTitle = titleElement.textContent.trim();

            if (pureTitle && !titleElement.hasAttribute('title')) {
                titleElement.setAttribute('title', pureTitle);

                // Очищаем title у родительской ссылки-строки, чтобы не вызывать грязную плашку
                if (caseLink !== titleElement) {
                    caseLink.removeAttribute('title');
                }

                // Как только мышка уходит — мгновенно удаляем атрибут
                titleElement.addEventListener('mouseleave', () => {
                    titleElement.removeAttribute('title');
                }, { once: true });
            }
        }
        return; // Выходим из функции, если это был кейс
    }

    // 2. ПРОВЕРКА ДЛЯ БОКОВОГО ДЕРЕВА ПАПОК (Каталог + Тест-раны)
    // Ищем, наведен ли курсор на папку в дереве jstree
    const treeLink = target.closest('#groupTree a, .caseDroppable, .jstree-clicked, [class*="jstree"] > a');
    
    if (treeLink) {
        // Пытаемся взять чистый внутренний спан с именем папки, если он есть, иначе саму ссылку дерева
        const treeElement = treeLink.querySelector('span[id^="sectionNameAlt-"]') || treeLink.querySelector('span') || treeLink;
        const pureTreeTitle = treeElement.textContent.trim();

        if (pureTreeTitle && !treeElement.hasAttribute('title')) {
            treeElement.setAttribute('title', pureTreeTitle);

            // Очищаем родительскую ссылку
            if (treeLink !== treeElement) {
                treeLink.removeAttribute('title');
            }

            // Стираем подсказку при уходе мыши
            treeElement.addEventListener('mouseleave', () => {
                treeElement.removeAttribute('title');
            }, { once: true });
        }
    }
}

// Инициализация расширения
function init() {
    console.log("🚀 TestRailBeautify: Глобальный динамический трекер успешно запущен!");
    
    // Слушаем движение мыши по всему документу. Никаких тяжелых MutationObserver!
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
}

// Безопасный старт скрипта
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
