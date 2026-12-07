import { cardExampleTranslations } from './card-example-translations.js?v=1';

const usage = [
  [/에서 왔어요\.$/u,
    'После названия страны 에서 указывает, откуда приехал человек. 왔어요 — вежливая форма прошедшего времени от 오다 («приезжать, приходить»).',
    'Davlat nomidan keyingi 에서 qayerdan kelganini bildiradi. 왔어요 — 오다 («kelmoq») fe’lining odobli o‘tgan zamon shakli.'],
  [/ 사람이에요\.$/u,
    'Название страны перед 사람 указывает на национальность.',
    '사람 so‘zidan oldin davlat nomi millatni bildiradi.'],
  [/ 번이에요\.$/u,
    'Для номера используют китайско-корейское числительное и 번.',
    'Raqamni aytish uchun xitoy-koreys sanoq soni va 번 ishlatiladi.'],
  [/\d+월 \d+일에/u,
    'В дате 월 обозначает месяц, 일 — день, а 에 указывает время действия.',
    'Sanada 월 oyni, 일 kunni, 에 esa harakat vaqtini bildiradi.'],
  [/^\d+월/u,
    'В названии месяца число ставят перед 월.',
    'Oy nomida son 월 dan oldin keladi.'],
  [/개 주세요\.$/u,
    '개 — счётное слово для предметов. 주세요 делает просьбу вежливой.',
    '개 — buyumlar uchun sanoq so‘zi. 주세요 iltimosni muloyim qiladi.'],
  [/줄 주세요\.$/u,
    '줄 — счётное слово для рулонов кимпапа. 주세요 делает просьбу вежливой.',
    '줄 — kimbap ruletlari uchun sanoq so‘zi. 주세요 iltimosni muloyim qiladi.'],
  [/권 있어요\.$/u,
    '권 — счётное слово для книг.',
    '권 — kitoblar uchun sanoq so‘zi.'],
  [/주세요\.$/u,
    '주세요 используют, когда вежливо просят что-то дать.',
    'Biror narsani muloyim so‘rash uchun 주세요 ishlatiladi.'],
  [/얼마예요\?$/u,
    '얼마예요? — вопрос о цене.',
    '얼마예요? — narxni so‘rash uchun ishlatiladi.'],
  [/ 원이에요\.$/u,
    'Цену называют китайско-корейским числительным, за которым следует 원.',
    'Narxni aytganda xitoy-koreys sanoq sonidan keyin 원 keladi.'],
  [/에 가요\.$/u,
    'Перед 가요 частица 에 указывает, куда идут.',
    '가요 dan oldingi 에 qayerga borishni bildiradi.'],
  [/에서 멀어요\.$/u,
    'Здесь 에서 указывает точку отсчёта. 집에서 멀어요 — «далеко от дома».',
    'Bu yerda 에서 masofa qayerdan o‘lchanishini bildiradi. 집에서 멀어요 — «uydan uzoq».'],
  [/에서 /u,
    'В этом примере 에서 обозначает место действия.',
    'Bu misolda 에서 harakat sodir bo‘ladigan joyni bildiradi.'],
  [/에 .+[이가] 있어요\.$/u,
    'В конструкции «место + 에 … 있어요» говорится, где что-то находится.',
    '«Joy + 에 … 있어요» biror narsa qayerda ekanini bildiradi.']
];

export function cardExampleNote(id, example) {
  const translation = cardExampleTranslations[id];
  const rule = usage.find(([pattern]) => pattern.test(example));
  return {
    ru: translation[0] + (rule ? ' ' + rule[1] : ''),
    uz: translation[1] + (rule ? ' ' + rule[2] : '')
  };
}
