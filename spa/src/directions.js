export const directions = [
  {
    id: 'study',
    title: 'Учёба и работа',
    icon: '↗',
    tone: 'sage',
    summary: 'Экзамены, дедлайны и трудности с учебной нагрузкой.',
    description: 'Здесь собраны примеры тем, с которыми обращаются во время сессии, при смене работы или в период большой нагрузки.',
    topics: ['Подготовка к экзаменам', 'Учебная и рабочая нагрузка', 'Общение в коллективе'],
  },
  {
    id: 'stress',
    title: 'Тревога и стресс',
    icon: '≈',
    tone: 'sand',
    summary: 'Беспокойство в сложных ситуациях и ощущение перегрузки.',
    description: 'Направление объединяет ситуации, в которых хочется разобраться с ощущением напряжения или волнения.',
    topics: ['Волнение перед важным событием', 'Адаптация к переменам', 'Напряжение в повседневных делах'],
  },
  {
    id: 'relationships',
    title: 'Отношения и семья',
    icon: '◇',
    tone: 'clay',
    summary: 'Общение с близкими, конфликты и личные границы.',
    description: 'В этом направлении собраны темы о том, как обсуждать сложные вопросы и договариваться с близкими.',
    topics: ['Разговоры с родителями', 'Повторяющиеся конфликты', 'Личные границы'],
  },
  {
    id: 'mood',
    title: 'Настроение и апатия',
    icon: '☼',
    tone: 'sky',
    summary: 'Периоды усталости, потери интереса и снижения мотивации.',
    description: 'Направление подходит для разговора о настроении и о ситуациях, когда привычные дела требуют больше усилий.',
    topics: ['Усталость от привычных задач', 'Сложности с мотивацией', 'Изменения настроения'],
  },
];

const english = {
  study: {
    title: 'Study and work',
    summary: 'Exams, deadlines, and managing a demanding workload.',
    description: 'Examples of topics that come up during exams, a change of jobs, or periods of heavy workload.',
    topics: ['Preparing for exams', 'Study and work demands', 'Communication at work'],
  },
  stress: {
    title: 'Anxiety and stress',
    summary: 'Worry in difficult situations and feeling overwhelmed.',
    description: 'Topics for talking about situations that bring tension or worry.',
    topics: ['Worry before an important event', 'Adjusting to change', 'Everyday tension'],
  },
  relationships: {
    title: 'Relationships and family',
    summary: 'Communication with loved ones, conflict, and boundaries.',
    description: 'Topics for discussing difficult questions and reaching agreements with people close to you.',
    topics: ['Talking with parents', 'Recurring conflicts', 'Personal boundaries'],
  },
  mood: {
    title: 'Mood and motivation',
    summary: 'Periods of fatigue, loss of interest, and low motivation.',
    description: 'Topics for talking about mood and times when everyday tasks take more effort.',
    topics: ['Tiredness from everyday tasks', 'Trouble getting motivated', 'Changes in mood'],
  },
};

const directionsByLanguage = {
  ru: directions,
  en: directions.map((item) => ({ ...item, ...english[item.id] })),
};

export function getDirections(language) {
  return directionsByLanguage[language] ?? directions;
}
