const {languageKey, readLanguage, writeText} = HanyuCourse;
const buttons = document.querySelectorAll('[data-language]');
const translations = Array.from(document.querySelectorAll('[data-uz]'), node => ({
  node,
  ru: node.textContent,
  uz: node.dataset.uz
}));

function renderLanguage() {
  const language = readLanguage();
  document.documentElement.lang = language;
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  for (const {node, ru, uz} of translations) {
    node.textContent = language === 'uz' ? uz : ru;
  }
  document.title = 'LingUWED — ' + document.querySelector('h1').textContent;
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    writeText(languageKey, button.dataset.language);
    renderLanguage();
  });
}
window.addEventListener('pageshow', renderLanguage);
window.addEventListener('storage', event => {
  if (event.key === languageKey || event.key === null) renderLanguage();
});
renderLanguage();
