const mainToggle = document.getElementById('mainToggle');
const featuresBlock = document.getElementById('featuresBlock');

// Список всех фиче-тоглов
const toggles = {
  main: mainToggle,
  stepsLines: document.getElementById('toggleStepsLines'),
  editMode: document.getElementById('toggleEditMode'),
  titles: document.getElementById('toggleTitles'),
  folderDesc: document.getElementById('toggleFolderDesc')
};

// Загружаем сохраненное состояние при открытии меню
chrome.storage.local.get(Object.keys(toggles), (result) => {
  Object.keys(toggles).forEach(key => {
    // Если состояние еще не сохранялось, по умолчанию ставим true (включено)
    toggles[key].checked = result[key] !== false;
  });
  updateFeaturesBlockState();
});

// Слушаем изменения тоглов
Object.keys(toggles).forEach(key => {
  toggles[key].addEventListener('change', () => {
    const state = {};
    state[key] = toggles[key].checked;
    
    // Сохраняем в память расширения
    chrome.storage.local.set(state, () => {
      if (key === 'main') updateFeaturesBlockState();
      notifyContentScript();
    });
  });
});

// Блокируем саб-тоглы, если главный выключатель выключен
function updateFeaturesBlockState() {
  if (mainToggle.checked) {
    featuresBlock.classList.remove('disabled');
  } else {
    featuresBlock.classList.add('disabled');
  }
}

// Отправляем сигнал на активную вкладку TestRail для мгновенного применения стилей
function notifyContentScript() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, { action: "updateStyles" }).catch(() => {
        // Игнорируем ошибку, если вкладка не является страницей TestRail
      });
    }
  });
}
