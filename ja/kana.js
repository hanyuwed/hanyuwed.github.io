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
const roman = new Map(symbols.map(({letter,reading})=>[letter,reading]));
for (const [letters, sounds] of [
  ['がぎぐげご','ga gi gu ge go'], ['ざじずぜぞ','za ji zu ze zo'], ['だぢづでど','da ji zu de do'],
  ['ばびぶべぼ','ba bi bu be bo'], ['ぱぴぷぺぽ','pa pi pu pe po'], ['ゔ','vu']
]) [...letters].forEach((letter,index)=>roman.set(letter,sounds.split(' ')[index]));
export function romaji(reading) {
  return reading.replace(/[ぁ-ゖー]+/gu, run => {
    let output = '';
    for (let i=0; i<run.length; i++) {
      const letter=run[i], next=run[i+1];
      if (letter==='っ') { output += (roman.get(next)||'').replace(/^ch/u,'t').charAt(0); continue; }
      if (letter==='ー') { output += output.match(/[aeiou]$/u)?.[0] || ''; continue; }
      const syllable=roman.get(letter)||letter;
      if (['ゃ','ゅ','ょ'].includes(next)) {
        output += syllable.replace(/i$/u,'') +
          (/^(shi|chi|ji)$/u.test(syllable)?'':'y') + ({ゃ:'a',ゅ:'u',ょ:'o'})[next];
        i++;
      } else if ('ぁぃぅぇぉ'.includes(next || ' ') && next) {
        output += syllable.replace(/[aeiou]$/u,'') + 'aiueo'['ぁぃぅぇぉ'.indexOf(next)];
        i++;
      } else output += syllable;
    }
    return output;
  });
}
const katakana = letter => String.fromCodePoint(letter.codePointAt(0) + 0x60);
const extraKana = [...'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ',
  ...'きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ'.split(' ')]
  .map(letter=>({letter,reading:romaji(letter)}));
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
  const extension = document.createElement('p');
  extension.className = 'meta';
  extension.textContent = extraKana.map(({letter,reading})=>letter+' / '+[...letter].map(katakana).join('')+' '+reading).join(' · ');
  grid.append(extension);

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
    const pool = [...symbols,...extraKana];
    const previous = choice;
    choice = sample(pool.filter(symbol => symbol !== previous));
    const options = [choice];
    while (options.length < 4) options.push(sample(pool.filter(symbol => !options.includes(symbol))));
    const ordered = [...options];
    for (let i=ordered.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [ordered[i],ordered[j]]=[ordered[j],ordered[i]];
    }
    prompt.textContent = script.value === 'katakana' ? [...choice.letter].map(katakana).join('') : choice.letter;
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
