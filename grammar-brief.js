// The answer is displayed separately. Keep the rule and the example-specific
// detail, including an exception where the longer note covers several cases.
function ruleKey(value) {
  return value.replace(/[\s.。؟！？!?,،]/gu, '');
}

function arabicBrief(topic, answer, lines, uz) {
  const words = answer.replace(/[\u064b-\u0652]/gu, '');
  const both = (a, b) => [lines[a], lines[b]].filter(Boolean).join(' ');
  switch (topic) {
    case 'ar-extension-3-1':
      if (/هذه/.test(words)) return uz
        ? 'Jonsiz narsalar ko‘plikda bo‘lsa ham, ularga ayol jinsining birlik shakli هذه bilan ishora qilinadi.'
        : 'Для неодушевлённого множественного числа ставим هذه в женском роде единственного числа.';
      if (/هؤلاء/.test(words)) return uz
        ? 'Odamlar guruhini ko‘rsatish uchun هؤلاء ishlatiladi. Bu shakl erkaklar va ayollar uchun bir xil.'
        : 'На группу людей указывают с помощью هؤلاء. Эта форма подходит и для мужчин, и для женщин.';
      if (/أطباء|أصدقاء/.test(words)) return uz
        ? 'هُمْ erkaklar guruhini bildiradi. Bu yerda ko‘plik yasalganda otning o‘zagi o‘zgaradi.'
        : 'هُمْ означает «они» для группы мужчин. Здесь у существительного во множественном числе меняется основа.';
      return uz
        ? 'Bosh kelishikda to‘g‘ri ko‘plik erkak jinsida ونَ, ayol jinsida اتٌ bilan tugaydi.'
        : 'Здесь в именительном падеже у правильного множественного числа мужское окончание ونَ, женское اتٌ.';
    case 'ar-extension-5-1':
      if (/^(هو |عمل )/.test(words)) return uz
        ? 'Bu yerda fe’l o‘tgan zamonning erkak jinsidagi uchinchi shaxs birlik shaklida. Oxiriga ت qo‘shilmaydi.'
        : 'Для «он» в прошедшем времени берём словарную форму глагола. В конце нет ت.';
      if (/^(هي |درست )/.test(words)) return uz
        ? 'O‘tgan zamonda bitta ayol haqida gapirganda fe’l oxiriga تْ qo‘shiladi.'
        : 'Когда говорим об одной женщине, в прошедшем времени к глаголу добавляем تْ.';
      return lines[0];
    case 'ar-extension-9-1':
      return /سوف|سيسافر|ستزور/.test(words) ? both(1, 2) : lines[0];
    case 'ar-extension-11-1':
      if (/جامعات|مدن|مدارس/.test(words)) return both(0, 2);
      if (/أولئك/.test(words)) return lines[1];
      return lines[0];
    case 'ar-extension-12-1':
      if (/^لا /.test(words)) return both(0, words.split(' ')[1].endsWith('ي') ? 1 : 2);
      break;
    case 'symptoms':
      if (/بألم/.test(words)) return both(1, 2);
      if (/ألم/.test(words)) return both(0, 2);
      break;
    case 'imperative':
      if (words.includes(' عن ')) return both(0, 1);
      if (!words.split(' ')[0].endsWith('ي') && lines[2]) return both(1, 2);
      break;
    case 'time':
      if (lines[2] && !words.includes('في ')) return both(0, 2);
      break;
    case 'numbers':
    case 'ar-extension-8-2':
      if (lines[3] && /фатхой|fatha/.test(lines[3])) return both(1, 3);
      if (lines[2] && /11/.test(lines[0])) return both(0, 2);
      break;
  }
  return '';
}

function koreanBrief(topic, key, uz) {
  if (topic === 'irregular-d') {
    if (/[닫받]/.test(key)) return uz
      ? '닫다 va 받다 fe’llarida ㄷ saqlanadi. Unli bilan boshlanuvchi qo‘shimcha ham uni o‘zgartirmaydi.'
      : 'У 닫다 и 받다 согласная ㄷ сохраняется даже перед окончанием, которое начинается с гласной.';
    if (/[듣걷]고/.test(key)) return uz
      ? '-고 undosh bilan boshlanadi, shuning uchun 듣다 va 걷다 fe’llarida ㄷ saqlanadi.'
      : 'Окончание -고 начинается с согласной, поэтому у 듣다 и 걷다 сохраняется ㄷ.';
    return uz
      ? '듣다 va 걷다 fe’llarida unli bilan boshlanuvchi qo‘shimchadan oldin ㄷ o‘rniga ㄹ keladi.'
      : 'У 듣다 и 걷다 согласная ㄷ меняется на ㄹ, если окончание начинается с гласной.';
  }
  if (topic === 'greetings') {
    if (key === '안녕히가세요') return uz
      ? 'Ketayotgan kishiga 가세요 bilan oq yo‘l tilanadi. Ikkala kishi ham ketayotgan bo‘lsa, ikkalasi ham shunday deya oladi.'
      : 'Если собеседник уходит, ему желают доброго пути с помощью 가세요. Если уходят оба, так могут сказать оба.';
    if (key === '안녕히계세요') return uz
      ? 'Qolayotgan kishiga 계세요, ketayotgan kishiga 가세요 deyiladi.'
      : 'Тому, кто остаётся, при прощании говорят 계세요. Тому, кто уходит, говорят 가세요.';
    if (key === '안녕하십니까') return uz
      ? 'Rasmiy salomlashishda -ㅂ니까 dan keyin 요 qo‘shilmaydi.'
      : 'В официальном приветствии после -ㅂ니까 уже не добавляют 요.';
    if (key === '안녕하세요') return uz
      ? 'Muloyim salomlashishda -세요 yoziladi. Bu yerda 세 bo‘g‘ini kerak.'
      : 'В вежливом приветствии пишут -세요. Обратите внимание на гласную ㅔ в 세.';
    if (key === '반갑습니다') return uz
      ? 'Rasmiy uslubda 반갑- o‘zagi undosh bilan tugagani uchun -습니다 qo‘shiladi.'
      : 'В официальном стиле после согласной в основе 반갑- добавляют -습니다.';
    if (key === '반가워요') return uz
      ? '반갑- o‘zagiga -어요 qo‘shilganda ㅂ o‘rniga 우 keladi. 우 va 어 birikib 워 bo‘ladi.'
      : 'При добавлении -어요 к основе 반갑- согласная ㅂ переходит в 우. Гласные 우 и 어 сливаются в 워.';
  }
  if (key === '안자요') return uz ? 'Inkor bildiruvchi 안 fe’ldan oldin alohida yoziladi.' : 'Отрицание 안 ставим перед глаголом и пишем отдельно.';
  if (key === '자요') return uz ? '자- o‘zagiga -아요 qo‘shilganda ikkita ㅏ bitta ㅏ ga birlashadi.' : 'При добавлении -아요 к основе 자- две гласные ㅏ сливаются в одну.';
  return '';
}

export function briefRule(task, locale, lang, topicId) {
  const uz = locale === 'uz';
  const note = task.explanation?.[uz ? 1 : 0]?.trim();
  if (!note) return '';
  const answer = task.correction || task.options?.[0] || task.answers?.[0] || task.parts?.join(task.join ?? ' ') || '';
  const key = ruleKey(answer);
  const opening = note.match(/^«([^»]+)»\s+/u);
  // Some Chinese explanations start with a quoted constituent, not the key.
  const rule = opening && ruleKey(opening[1]) === key ? note.slice(opening[0].length) : note;
  // A question mark can be part of a cited construction (e.g. -을까요?).
  const lines = rule.split(/(?<=\.)\s+/u);
  if (lang === 'ar') {
    const selected = arabicBrief(topicId, answer, lines, uz);
    if (selected) return selected;
  } else if (lang === 'ko') {
    const selected = koreanBrief(topicId, key, uz);
    if (selected) return selected;
    if (topicId === 'calendar' && lines[2] && /유월|시월/.test(answer)) return lines[1] + ' ' + lines[2];
  } else if (lang === 'zh-Hans') {
    if (topicId === 'shi' && ruleKey(rule).includes(key)) return uz
      ? '是 egadan keyin keladi va uni kasb, maqom yoki millat nomi bilan bog‘laydi.'
      : 'Связка 是 стоит после подлежащего и соединяет его с названием профессии, роли или национальности.';
    if (key === '现在几点') return uz
      ? '几 soat soni o‘rnida 点 dan oldin keladi. Bu savolda 是 ni tushirish mumkin.'
      : '几 заменяет неизвестное число часов перед 点. В этом вопросе 是 можно опустить.';
    if (key === '你几点起床') return uz
      ? '几点 aniq vaqtni so‘raydi va 起床 fe’lidan oldin keladi.'
      : 'Чтобы спросить о точном времени, ставим 几点 перед глаголом 起床.';
    if (topicId === 'alternative' && lines[2] && /还是/.test(lines[1])) return lines.slice(1, 3).join(' ');
    if (topicId === 'measure' && /本子/.test(answer) && lines[2]) return lines.slice(1, 3).join(' ');
    if (topicId === 'adjective' && answer.includes('很') && !answer.includes('不') && lines.length > 2) return uz
      ? 'Sifatning o‘zi kesim bo‘la oladi. Oddiy darak gapda sifat oldidan keladigan 很 har doim ham «juda» degani emas.'
      : 'Прилагательное само служит сказуемым. В нейтральном утверждении 很 перед ним не всегда означает «очень».';
  } else if (lang === 'ja') {
    if (key === 'はい、そうです') return uz
      ? 'はい tasdiqni bildiradi, そう esa savoldagi fikrni takrorlamaslikka yordam beradi.'
      : 'はい подтверждает предположение, а そう позволяет не повторять содержание вопроса.';
    if (key === 'そうですか') return uz
      ? 'Yangi xabarni eshitganda pasayuvchi ohang bilan aytilgan bu ibora «shunday ekan-da» degani.'
      : 'С понижением тона эта реплика означает «вот как». Так реагируют на новую информацию.';
    if (key === 'そうですね') return uz
      ? 'Bu yerda ね suhbatdosh fikriga qo‘shilishni bildiradi. Uzunroq javob boshida bu ibora o‘ylanib qolishni ham ifodalaydi.'
      : 'Здесь с помощью ね выражают согласие с собеседником. В начале длинного ответа эта реплика может также выражать раздумье.';
  } else if (lang === 'fr') {
    if (topicId !== 'Être au présent' && lines.length > 1 && /^(Для «[^»]+» здесь нужна форма|«[^»]+» bilan bu yerda)/u.test(lines[0])) lines.shift();
    if (topicId === 'Passé composé pronominal' && lines.length > 2) lines.shift();
  }
  return lines.slice(0, 2).join(' ');
}
