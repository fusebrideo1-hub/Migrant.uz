export type Question = {
  id: number;
  question: string;
  options: string[];
  correct: number;
};

export type Variant = {
  id: number;
  title: string;
  questions: Question[];
};

export const QUESTIONS_TOTAL = 22;

export const variants: Variant[] = [
  {
    id: 1,
    title: 'Variant 1',
    questions: [
      {
        id: 1,
        question: 'Когда отмечается [green]День народного единства[/green]?',
        options: ['[green]4 ноября[/green]', '1 января', '12 июня'],
        correct: 0,
      },
      {
        id: 2,
        question: 'В каком году завершилась [green]Великая Отечественная война[/green]?',
        options: ['1941', '[green]1945[/green]', '1961'],
        correct: 1,
      },
      {
        id: 3,
        question: 'Где регистрируют [green]брак[/green]?',
        options: ['В школе', '[green]ЗАГС[/green]', 'В суде'],
        correct: 1,
      },
      {
        id: 4,
        question: 'Когда была принята [green]Конституция[/green] РФ?',
        options: ['[green]12 декабря[/green]', '4 ноября', '8 марта'],
        correct: 0,
      },
      {
        id: 5,
        question: 'Кто написал музыку [green]гимна[/green] России?',
        options: ['Пушкин', 'Глинка', '[green]Александров[/green]'],
        correct: 2,
      },
    ],
  },
  {
    id: 2,
    title: 'Variant 2',
    questions: [
      {
        id: 1,
        question: 'Какого цвета [green]флаг[/green] России?',
        options: ['Красный и жёлтый', '[green]Белый, синий, красный[/green]', 'Зелёный и белый'],
        correct: 1,
      },
      {
        id: 2,
        question: 'На сколько лет избирается [green]Президент[/green] РФ?',
        options: ['[green]6 лет[/green]', '4 года', '10 лет'],
        correct: 0,
      },
      {
        id: 3,
        question: 'С какого возраста можно получить [green]паспорт[/green]?',
        options: ['21 год', '16 лет', '[green]14 лет[/green]'],
        correct: 2,
      },
      {
        id: 4,
        question: 'Кто является [green]Главнокомандующим[/green] Вооружённых Сил РФ?',
        options: ['[green]Президент[/green]', 'Мэр', 'Губернатор'],
        correct: 0,
      },
      {
        id: 5,
        question: 'Сколько лет длится призыв на срочную службу?',
        options: ['5 лет', '[green]1 год[/green]', '3 года'],
        correct: 1,
      },
    ],
  },
];
