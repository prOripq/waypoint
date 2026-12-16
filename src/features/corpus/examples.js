// Fictional claims and reference excerpts for practicing manual evidence assessment.
const examples = [
  {
    id: 'example-ru-library',
    language: 'ru',
    headline: 'В субботу читальный зал будет открыт до 20:00',
    text: 'Библиотека посёлка Ясный Берег сообщила, что в субботу читальный зал будет открыт до 20:00.',
    referenceExcerpt: 'Объявление библиотеки Ясного Берега: «В эту субботу читальный зал работает с 10:00 до 20:00».',
  },
  {
    id: 'example-kk-exhibition',
    language: 'kk',
    headline: 'Көрмеге кіру тегін болады',
    text: 'Күмісбұлақ мәдениет үйінде ашылатын сурет көрмесіне барлық келуші тегін кіре алады.',
    referenceExcerpt: 'Мәдениет үйінің хабарландыруы: «Көрмеге кіру тек оқушылар үшін тегін. Қалған келушілерге билет қажет».',
  },
  {
    id: 'example-ru-garden',
    language: 'ru',
    headline: 'В саду высадят сто деревьев',
    text: 'Организаторы субботника в Листовом саду планируют высадить сто деревьев.',
    referenceExcerpt: 'План субботника: «Волонтёры подготовят почву и высадят саженцы». Количество саженцев в плане не указано.',
  },
  {
    id: 'example-kk-reading',
    language: 'kk',
    headline: 'Оқу клубы сенбі күні кездеседі',
    text: 'Ақжелкен ауылындағы оқу клубының келесі кездесуі сенбі күні сағат 15:00-де басталады.',
    referenceExcerpt: 'Кітапхана хабарламасы: «Оқу клубының келесі кездесуі сенбі күні сағат 15:00-де кітапханада өтеді».',
  },
];

export function initialCorpus() {
  return examples.map((example) => ({
    ...example,
    provenance: 'synthetic-demo',
    sourceUrl: null,
    referenceUrl: null,
    label: 'unreviewed',
    rationale: '',
    reviewedAt: null,
  }));
}
