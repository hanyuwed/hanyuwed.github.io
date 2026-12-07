import { translationsA } from './card-example-translations-a.js?v=1';
import { translationsB } from './card-example-translations-b.js?v=1';

export const cardExampleTranslations = Object.fromEntries(
  [...translationsA, ...translationsB].flatMap((unit, index) =>
    unit.map((translation, offset) => [`ja-${index + 1}-${offset + 1}`, translation])
  )
);
