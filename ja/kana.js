export const kanaRows = [
  ['あいうえお','a i u e o'],
  ['かきくけこ','ka ki ku ke ko'],
  ['さしすせそ','sa shi su se so'],
  ['たちつてと','ta chi tsu te to'],
  ['なにぬねの','na ni nu ne no'],
  ['はひふへほ','ha hi fu he ho'],
  ['まみむめも','ma mi mu me mo'],
  ['やゆよ','ya yu yo'],
  ['らりるれろ','ra ri ru re ro'],
  ['わをん','wa wo n']
];
const symbols = kanaRows.flatMap(([letters, readings]) =>
  [...letters].map((letter, index) => ({letter, reading: readings.split(' ')[index]})));
const katakana = letter => String.fromCodePoint(letter.codePointAt(0) + 0x60);
const storage = 'hanyuwed:ja:minna1:kana:v1';
export const kanaAudio = symbols.map(({letter}) => letter);

export function initKana() {
  const grid = document.getElementById('kana-chart');
  for (const [letters] of kanaRows) {
    const row = document.createElement('div');
    row.className = 'bar kana-row';
    for (const letter of letters) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.lang = 'ja';
      button.dataset.read = letter;
      button.textContent = letter + ' / ' + katakana(letter);
      row.append(button);
    }
    grid.append(row);
  }

  const script = document.getElementById('kana-script');
  const prompt = document.getElementById('kana-prompt');
  const answers = document.getElementById('kana-answers');
  const status = document.getElementById('kana-status');
  const next = document.getElementById('kana-next');
  let choice;
  let picked;
  const t = (ru,uz) => HanyuCourse.readLanguage() === 'uz' ? uz : ru;
  function sample(list) {
    return list[Math.floor(Math.random() * list.length)];
  }
  function question() {
    const previous = choice;
    choice = sample(symbols.filter(symbol => symbol !== previous));
    const options = [choice];
    while (options.length < 4) options.push(sample(symbols.filter(symbol => !options.includes(symbol))));
    const ordered = symbols.filter(symbol => options.includes(symbol));
    prompt.textContent = script.value === 'katakana' ? katakana(choice.letter) : choice.letter;
    picked = false;
    next.hidden = true;
    status.textContent = '';
    answers.replaceChildren(...ordered.map(symbol => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.lang = 'ja-Latn';
      button.textContent = symbol.reading;
      button.onclick = () => {
        if (picked) return;
        picked = true;
        for (const option of answers.children) option.disabled = true;
        const record = HanyuCourse.readStored(storage,{});
        const total = (Number.isSafeInteger(record?.total) ? record.total : 0) + 1;
        const correct = (Number.isSafeInteger(record?.correct) ? record.correct : 0) + Number(symbol === choice);
        HanyuCourse.writeStored(storage,{total,correct});
        status.textContent = (symbol === choice ? t('Верно!','To‘g‘ri!') :
          t('Правильное чтение · ','To‘g‘ri o‘qilishi · ') + choice.reading) + ' · ' + correct + ' / ' + total;
        next.hidden = false;
        next.focus();
      };
      return button;
    }));
  }
  script.onchange = question;
  next.onclick = () => {
    question();
    answers.firstElementChild.focus();
  };
  question();
}
