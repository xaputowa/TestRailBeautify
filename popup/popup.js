const mainToggle = document.getElementById('mainToggle');
const featuresBlock = document.getElementById('featuresBlock');

// Список новых переименованных и разделенных фиче-тоглов
const toggles = {
  main: mainToggle,
  stepsLines: document.getElementById('toggleStepsLines'),
  folderDesc: document.getElementById('toggleFolderDesc'),
  caseTitles: document.getElementById('toggleCaseTitles'),
  treeTitles: document.getElementById('toggleTreeTitles'),
  editMode: document.getElementById('toggleEditMode'),
  modernStyle: document.getElementById('toggleModernStyle'),
  radiusToolbar: document.getElementById('toggleRadiusToolbar'),
  radiusGrid: document.getElementById('toggleRadiusGrid'),
  radiusTree: document.getElementById('toggleRadiusTree'),
  radiusButtons: document.getElementById('toggleRadiusButtons'),
  radiusDialogs: document.getElementById('toggleRadiusDialogs'),
  radiusDropdowns: document.getElementById('toggleRadiusDropdowns'),
  radiusCaseView: document.getElementById('toggleRadiusCaseView')
};

// Загружаем состояние из памяти при открытии всплывающего окна
chrome.storage.local.get(Object.keys(toggles), (result) => {
  Object.keys(toggles).forEach(key => {
    // По умолчанию все фичи включены (true)
    toggles[key].checked = result[key] !== false;
  });
  updateFeaturesBlockState();
});

// Слушаем клики по переключателям
Object.keys(toggles).forEach(key => {
  toggles[key].addEventListener('change', () => {
    const state = {};
    state[key] = toggles[key].checked;
    
    chrome.storage.local.set(state, () => {
      if (key === 'main') updateFeaturesBlockState();
      notifyContentScript();
    });
  });
});

// Блокируем меню, если расширение выключено главным тоглом
function updateFeaturesBlockState() {
  if (mainToggle.checked) {
    featuresBlock.classList.remove('disabled');
  } else {
    featuresBlock.classList.add('disabled');
  }
}

// Отправка сигнала странице TestRail для динамического обновления
function notifyContentScript() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs?.[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, { action: "updateStyles" }).catch(() => {});
    }
  });
}

// Открытие отдельной страницы настроек (адрес TestRail)
document.getElementById('openOptions').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});
