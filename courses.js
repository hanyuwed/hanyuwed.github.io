const {languageKey, readLanguage:savedLanguage, writeText} = HanyuCourse;
const buttons = Array.from(document.querySelectorAll('[data-language]'));
const translations = Array.from(document.querySelectorAll('[data-uz]'), node => ({
  node,
  ru: node.textContent,
  uz: node.dataset.uz
}));

function renderLanguage(language) {
  document.documentElement.lang = language;
  document.title = language === 'uz' ? 'LingUWED — Tilni tanla' : 'LingUWED — Выбери язык';
  document.getElementById('interface-language').setAttribute(
    'aria-label', language === 'uz' ? 'Interfeys tili' : 'Язык интерфейса'
  );
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.language === language));
  for (const {node, ru, uz} of translations) node.textContent = language === 'uz' ? uz : ru;
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    const language = button.dataset.language;
    writeText(languageKey,language);
    renderLanguage(language);
  });
}
window.addEventListener('pageshow', () => renderLanguage(savedLanguage()));
window.addEventListener('storage', event => {
  if (event.key === languageKey || event.key === null) renderLanguage(savedLanguage());
});
renderLanguage(savedLanguage());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

const backupStatus = document.getElementById('backup-status');
const backupText = (ru,uz) => document.documentElement.lang === 'uz' ? uz : ru;
const backupKey = key => /^(?:hanyu-(?:language-v1|playback-rate:v1|selected-units?-v1|deck-v1|progress-v[12](?::\d+)?|pinyin-v1|pinyin-(?:options|session)-v2:[0-9,]+(?::[a-z]+:(?:10|20|all))?)|hanyuwed-ko-snu1a-v1|hanyuwed:(?:ko:snu1a|ar:manhaj-a1|fr|it|es):[\p{L}\p{N}:,%. '_-]+)$/u.test(key);
function supportedBackupValue(key,value) {
  if (key===languageKey) return ['ru','uz'].includes(value);
  if (key==='hanyu-playback-rate:v1') return Number(value)>=.25 && Number(value)<=4;
  if (key==='hanyu-selected-unit-v1') return /^\d{1,2}$/u.test(value);
  if (key.includes(':marks:v1:')) return ['known','hard'].includes(value);
  if (key.startsWith('hanyu-progress-v2:')) return ['"known"','"hard"'].includes(value);
  try {
    const parsed = JSON.parse(value);
    return parsed === null || typeof parsed === 'object' || ['known','hard'].includes(parsed);
  } catch { return false; }
}

document.getElementById('export-progress').onclick = () => {
  try {
    const records = Object.entries(localStorage).filter(([key,value])=>backupKey(key) && supportedBackupValue(key,value));
    const file = new Blob([JSON.stringify({version:1,records},null,2)],{type:'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'hanyuwed-progress.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    backupStatus.textContent = backupText('Копия подготовлена.','Nusxa tayyor.');
  } catch {
    backupStatus.textContent = backupText('Браузер не дал сохранить копию.','Brauzer nusxani saqlashga ruxsat bermadi.');
  }
};
document.getElementById('import-progress').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    if (file.size > 12_000_000) throw new Error('Backup too large');
    const {version,records} = JSON.parse(await file.text());
    if (version !== 1 || !Array.isArray(records) || !records.every(pair=>Array.isArray(pair) && pair.length===2 &&
      typeof pair[0]==='string' && backupKey(pair[0]) && typeof pair[1]==='string' && supportedBackupValue(...pair)) ||
      new Set(records.map(pair=>pair[0])).size!==records.length) throw new Error('Invalid backup');
    const prior = records.map(([key])=>[key,localStorage.getItem(key)]);
    const written = [];
    try {
      for (const [key,value] of records) {
        localStorage.setItem(key,value);
        written.push(key);
      }
    } catch (error) {
      for (const [key,value] of prior) {
        if (!written.includes(key)) continue;
        if (value===null) localStorage.removeItem(key);
        else localStorage.setItem(key,value);
      }
      throw error;
    }
    renderLanguage(savedLanguage());
    backupStatus.textContent = backupText('Прогресс восстановлен. Обнови уже открытые курсы.','Natijalar tiklandi. Ochiq kurslarni yangilang.');
  } catch {
    backupStatus.textContent = backupText('Не удалось восстановить прогресс из этого файла.','Bu fayldan natijalarni tiklab bo‘lmadi.');
  }
};
