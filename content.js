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
            return; // Выходим, если это был кейс
        }
    }

    // 2. ПРОВЕРКА ДЛЯ БОКОВОГО ДЕРЕВА ПАПОК (Тогл: Подсказки в дереве папок)
    if (isTreeTitlesActive) {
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
}

// Проверка, что открытая страница — TestRail.
// Скрипт инжектится на ВСЕ сайты (matches: <all_urls> в манифесте — TestRail бывает
// и self-hosted на любом домене), а styles.css содержит !important-правила по общим
// селекторам (.dialog, .dropdown-menu, .form-control, .chzn-*). Без проверки классы
// tr-beautify-* ставились бы на body любого сайта и стили утекали на чужие страницы.
// Главный маркер — глобальный объект App с фирменными модулями (App.Cases, App.Editor,
// App.Dialogs, ...): определяется синхронно в <head>, поэтому к моменту DOMContentLoaded
// уже доступен на всех страницах TestRail, включая страницу входа.
function isTestRailPage() {
    if (typeof window.App === 'object' && window.App !== null) {
        const modules = ['Cases', 'Editor', 'Dialogs', 'Ajax', 'Translations', 'Sidebar', 'Plans'];
        for (let i = 0; i < modules.length; i++) {
            if (window.App[modules[i]]) return true;
        }
    }
    // Фолбэк: фирменная маршрутизация в ссылках (index.php?/... или ЧПУ-адреса кейсов)
    // и в action формы входа
    return !!document.querySelector(
        'a[href*="index.php?/"], a[href*="/cases/view/"], a[href*="/tests/view/"], '
        + 'form[action*="index.php?/"]'
    );
}

// Проверка адреса, заданного на странице настроек (options page).
// В storage.local хранится массив testrailHosts — имена хостов без схемы/пути.
// Пустой/отсутствующий список = ограничение не задано, работаем по маркерам
// TestRail (см. выше). Если список задан — страница должна быть с одного
// из указанных доменов (file:// и локальные страницы без хоста не пройдут — это корректно).
function isDomainAllowed(hosts) {
    if (!hosts || hosts.length === 0) return true;
    return hosts.indexOf(String(location.hostname).toLowerCase()) !== -1;
}

// Функция динамического применения классов и конфигураций на тег body
function applyFeatureClasses() {
    // Защита: классы ставим только на TestRail (см. комментарий к isTestRailPage)
    if (!isTestRailPage()) return;

    const radiusKeys = ['radiusToolbar', 'radiusGrid', 'radiusTree', 'radiusButtons', 'radiusDialogs', 'radiusDropdowns', 'radiusCaseView'];
    const keys = ['main', 'stepsLines', 'folderDesc', 'caseTitles', 'treeTitles', 'editMode', 'modernStyle', 'testrailHosts'].concat(radiusKeys);
    
    chrome.storage.local.get(keys, (res) => {
        if (!document.body) return;

        // Главный выключатель расширения: тумблер «Включить» И совпадение адреса
        // со страницей настроек (при несовпадении домена действуем как при выключении:
        // снимаем классы, чтобы стили не оставались после смены адреса в настройках)
        const isMainActive = res.main !== false && isDomainAllowed(res.testrailHosts);

        // Если расширение выключено — полностью очищаем body и выключаем все скрипты
        if (!isMainActive) {
            const offClasses = ['tr-beautify-steps', 'tr-beautify-edit', 'tr-beautify-folder-desc', 'tr-beautify-modern'];
            radiusKeys.forEach(key => offClasses.push('tr-beautify-radius-' + key.slice(6).toLowerCase()));
            document.body.classList.remove(...offClasses);
            isCaseTitlesActive = false;
            isTreeTitlesActive = false;
            console.log("💤 TestRailBeautify: Расширение полностью отключено.");
            return;
        }

        // Управляем CSS-классами для стилей (styles.css)
        if (res.stepsLines !== false) document.body.classList.add('tr-beautify-steps');
        else document.body.classList.remove('tr-beautify-steps');

        if (res.editMode !== false) document.body.classList.add('tr-beautify-edit');
        else document.body.classList.remove('tr-beautify-edit');

        if (res.folderDesc !== false) document.body.classList.add('tr-beautify-folder-desc');
        else document.body.classList.remove('tr-beautify-folder-desc');

        if (res.modernStyle !== false) {
            document.body.classList.add('tr-beautify-modern');
            radiusKeys.forEach(key => {
                const cls = 'tr-beautify-radius-' + key.slice(6).toLowerCase();
                if (res[key] !== false) document.body.classList.add(cls);
                else document.body.classList.remove(cls);
            });
        } else {
            const offClasses = ['tr-beautify-modern'];
            radiusKeys.forEach(key => offClasses.push('tr-beautify-radius-' + key.slice(6).toLowerCase()));
            document.body.classList.remove(...offClasses);
        }

        // Независимо управляем активностью JS-подсказок
        isCaseTitlesActive = res.caseTitles !== false;
        isTreeTitlesActive = res.treeTitles !== false;

        console.log("🚀 TestRailBeautify: Конфигурация фич успешно обновлена!");
    });
}

// Инициализация расширения
function init() {
    if (!document.body) {
        document.addEventListener('DOMContentLoaded', init);
        return;
    }

    // На чужих сайтах не делаем ничего: ни классов, ни слушателей
    if (!isTestRailPage()) {
        console.debug("TestRailBeautify: страница не TestRail — расширение неактивно.");
        return;
    }

    // Проверка адреса из настроек происходит внутри applyFeatureClasses (асинхронно,
    // после чтения storage), поэтому при смене адреса в настройках chrome.storage.onChanged
    // пересчитает состояние без перезагрузки страницы — включая ВКЛЮЧЕНИЕ ранее
    // выключенного домена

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
