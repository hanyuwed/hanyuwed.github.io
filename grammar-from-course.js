const languages = [0, 1];
const endOfSentence = /[。！？.!?]+$/u;
const punctuation = /[、，,。！？.!?]/u;
const unique = values => [...new Set(values)];
const withoutEnding = value => value.replace(endOfSentence, '');

function classify(cue) {
  const ru = cue[0];
  if (/^([А-ЯЁ].+\?|Я |Это |Эт[ио] |Мне |Сегодня |Вчера |Кошка |Тот |У нас |Ка[кк] |На |В |Чей |Какой |Сколько )/u.test(ru) &&
      !/^(?:Выбери|Впиши|Вставь|Восстанови|Коротко|Скажи|Добавь|Используй|Отметь|Закончи|Действие|Предмет|Первое|Ответь|Место |Покажи|Ты |Нужно |Сделай)/u.test(ru)) return 'direct';
  return 'instruction';
}

function glossesFor(answer, vocabulary, unit, config) {
  const seen = new Set();
  const vocabularyParts = config.words(answer)
    .flatMap(part => config.lexicalParts(part, vocabulary, unit))
    .filter(entry => entry && entry.unit <= unit && entry.ru && entry.uz)
    .filter(entry => {
      if (seen.has(entry.ru)) return false;
      seen.add(entry.ru);
      return true;
    });
  return languages.map(language => vocabularyParts.map(entry => config.clean(language ? entry.uz : entry.ru)).filter(Boolean).join(' · '));
}

function addPunctuation(value, config) {
  return endOfSentence.test(value) ? value : value + config.stop;
}

function cueFor(row, topic, vocabulary, config) {
  const specialCue = config.cue?.(row.source, topic, row.answers[0]);
  if (specialCue) return specialCue;
  const cue = row.cue.map(config.clean);
  if (classify(cue) === 'direct' && cue.every(Boolean)) return cue;
  const concepts = glossesFor(row.answers[0] + ' ' + (config.cueWords?.(row.cue[0]) || ''), vocabulary, topic.unit, config);
  return languages.map(language => {
    const instruction = cue[language] || config.defaultCue[language];
    return concepts[language] ? instruction + ' (' + concepts[language] + ')' : instruction;
  });
}

function rowFromTask(task, topic, config) {
  const prompt = config.prompt(task);
  const render = inserted => addPunctuation(config.complete(prompt.replace('___', () => inserted).trim(), topic.id, task), config);
  const answers = unique(task.answers.map(render));
  return {
    answers, cue: task.cue, explanation: task.why, render, source: task,
    options: (task.options ?? []).map(render),
    buildParts: config.parts(answers[0], task, topic),
  };
}

function replyRow(row, config) {
  const reply = config.reply(row.answers[0]);
  if (!reply || /[?!？！]/u.test(row.answers[0])) return null;
  const render = inserted => reply + row.render(inserted);
  return {
    ...row, render, answers: row.answers.map(answer => reply + answer),
    options: row.options.map(option => reply + option),
    buildParts: config.replyParts(reply, row.buildParts),
    reply: true,
  };
}

function take(rows, used, limit, accepts = () => true, distinctAnswers = false) {
  const out = [];
  const chosenAnswers = new Set();
  for (const row of rows) {
    const key = row.answers[0] + '\n' + row.cue[0];
    if (used.has(key) || !accepts(row) || distinctAnswers && chosenAnswers.has(row.answers[0])) continue;
    used.add(key);
    chosenAnswers.add(row.answers[0]);
    out.push(row);
    if (out.length === limit) break;
  }
  return out;
}

function groupRows(rows) {
  const groups = new Map();
  for (const row of rows) {
    const cue = row.source.cue[0].replace(/\p{Script=Hangul}+/gu, '').replace(/\p{Script=Han}+/gu, '');
    const group = groups.get(cue) ?? [];
    group.push(row);
    groups.set(cue, group);
  }
  const sorted = [...groups.values()];
  return Array.from({length: Math.max(...sorted.map(group => group.length))},
    (_, position) => sorted.map(group => group[position]).filter(Boolean)).flat();
}

function explainRow(row, topic, config) {
  const [form, ...alternatives] = row.source.answers;
  const specific = config.explain?.(row.source, topic);
  const extra = specific ?? [
    'В этой реплике подходит форма «' + form + '».',
    'Bu gapga «' + form + '» shakli mos keladi.',
  ];
  const variants = alternatives.length ? [
    ' Для этой же реплики также подходят ' + alternatives.map(value => '«' + value + '»').join(', ') + '.',
    ' Shu gapga ' + alternatives.map(value => '«' + value + '»').join(', ') + ' shakllari ham mos keladi.',
  ] : ['', ''];
  return languages.map(i => row.explanation[i] + ' ' + extra[i] + variants[i]);
}

function generatedOptions(row, topic, config) {
  const form = row.source.answers[0];
  return new Map(config.invalid(form, topic, row.source).map(value => [row.render(value), value.slice(form.length)]));
}

function addedEnding(ending, form) {
  return [
    'К форме «' + form + '» здесь ошибочно добавлено «' + ending + '».',
    'Bu yerda «' + form + '» shakliga «' + ending + '» xato qo‘shilgan.',
  ];
}

function properOptions(row, topic, config) {
  const invalid = [...generatedOptions(row, topic, config).keys()];
  const correct = new Set(row.answers.map(config.normalize));
  const original = config.allowOriginalOptions?.(topic, row.source) === false ? [] : row.options;
  const offered = unique([...original, ...invalid]).filter(option => !correct.has(config.normalize(option)));
  const seen = new Set();
  const filtered = offered.filter(option => {
    const key = config.normalize(option);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (filtered.length < 3) throw new Error('Too few options for ' + topic.id + ' / ' + row.answers[0]);
  return [row.answers[0], ...filtered.slice(0, 3)];
}

function correctTask(row, topic, config, premise) {
  const options = properOptions(row, topic, config);
  const added = generatedOptions(row, topic, config);
  return {
    ...premise, find: false, options,
    optionExplanations: options.map((value, i) => i > 0 && added.has(value)
      ? addedEnding(added.get(value), row.source.answers[0]) : null),
  };
}

function validPeers(row, rows, config) {
  const canonical = config.normalize(row.answers[0]);
  const available = unique(rows.map(item => item.answers[0])).filter(item => config.normalize(item) !== canonical);
  return unique([row.answers[0], ...available]).slice(0, 3);
}

function findTask(row, topic, rows, config) {
  const [[error, ending]] = generatedOptions(row, topic, config);
  const peers = validPeers(row, rows, config);
  return {
    find: true, correction: row.answers[0], options: [error, ...peers],
    scene: config.findScene, explanation: explainRow(row, topic, config),
    optionExplanations: [
      addedEnding(ending, row.source.answers[0]),
      ...peers.map(peer => {
        const peerRow = rows.find(item => item.answers[0] === peer);
        const form = peerRow.source.answers[0];
        return [
          'В отмеченном предложении форма «' + form + '» употреблена правильно.',
          'Belgilagan gapingda «' + form + '» shakli to‘g‘ri ishlatilgan.',
        ];
      }),
    ],
  };
}

export function adaptCourseTopics(topics, vocabulary, config) {
  return Object.fromEntries(topics.map(topic => {
    const additions = (config.additional?.[topic.id] || []).map(row => ({...row, why: row.why || topic.rule}));
    const baseRows = groupRows([...topic.tasks, ...additions].map(task => rowFromTask(task, topic, config)));
    const extraRows = baseRows.map(row => replyRow(row, config)).filter(Boolean);
    const rows = [...baseRows, ...extraRows];
    const used = new Set();
    const incorrectRows = take(baseRows, used, 4, () => true, true);
    const buildRows = take(rows, used, 8, row => row.buildParts.parts.length > 1);
    const writeRows = take(rows, used, 8);
    const correctRows = take(rows, used, 4, row => properOptions(row, topic, config).length === 4, true);
    const scene = row => row.reply ? config.replyScene : config.scenes[topic.id];
    const premise = row => ({
      scene: scene(row), meaning: cueFor(row, topic, vocabulary, config), explanation: explainRow(row, topic, config),
    });
    const bank = {
      pick: [
        ...correctRows.map(row => correctTask(row, topic, config, premise(row))),
        ...incorrectRows.map(row => findTask(row, topic, baseRows, config)),
      ],
      build: buildRows.map(row => ({...premise(row), ...row.buildParts, alternatives: row.answers})),
      write: writeRows.map(row => ({...premise(row), answers: row.answers, construction: topic.term})),
    };
    for (const [format, tasks] of Object.entries(bank)) {
      if (tasks.length !== 8) throw new Error('Too few ' + format + ' tasks for ' + topic.id + ': ' + tasks.length);
      if (format === 'pick' && tasks.some(task => task.options.length !== 4 || new Set(task.options).size !== 4)) {
        throw new Error('Invalid choice set for ' + topic.id);
      }
    }
    return [topic.id, bank];
  }));
}

export function sentenceParts(tokens) {
  const parts = [];
  for (const token of tokens.filter(Boolean)) {
    if (parts.length && punctuation.test(token) && token.length === 1) parts[parts.length - 1] += token;
    else parts.push(token);
  }
  if (parts.length) parts[parts.length - 1] = withoutEnding(parts.at(-1));
  return parts.filter(Boolean);
}
