export type SuitName = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type OracleCopy = {
  kicker: string;
  lead: string;
  start: string;
  shuffle_label: string;
  hold: string;
  hold_again: string;
  hold_hint_touch: string;
  hold_hint_key: string;
  /** Cues shown while the deck is held; `from` is the held time in ms. */
  cues: { text: string; from: number }[];
  ready: string;
  too_early: string;
  heard: string;
  wheel_label: string;
  wheel_kicker: string;
  wheel_title: string;
  wheel_hint: string;
  card_back: string;
  answer_kicker: string;
  repeat: string;
  again: string;
  story: string;
  zoom: string;
  zoom_close: string;
  story_close: string;
};

export type GamesCopy = {
  kicker: string;
  title: string;
  lead: string;
  cta: string;
  back: string;
  exit: string;
  confirm: string;
  next: string;
  retry: string;
  card_alt: string;
  zoom: string;
  zoom_close: string;
  menu: {
    learn_title: string;
    learn_blurb: string;
    birth_title: string;
    birth_blurb: string;
    birth_lock: string;
    birthday_title: string;
    birthday_blurb: string;
    lore_title: string;
    lore_blurb: string;
    mysteries_title: string;
    mysteries_blurb: string;
  };
  learn: {
    threshold: string;
    enter: string;
    timed: string;
    worlds_lead: string;
    worlds_meet: string;
    play: string;
    know: Record<'hearts' | 'diamonds' | 'clubs' | 'spades', string>;
    continue: string;
    study_more: string;
    read_story: string;
    fold_story: string;
    who: string;
    seen: string[];
    missed: string[];
    count_pip_title: string;
    count_pip_body: string;
    count_pip_zoom: string;
    count_pip_zoom_touch: string;
    count_court_title: string;
    count_court_body: string;
    first_reading: string;
    second_reading: string;
    pip_ask: string;
    court_ask: string;
    last_reading: string;
    patient: string;
    not_quite: string;
    look_again: string;
    spread_kicker: string;
    spread_learned: string;
    spread_body: string;
    spread_best: string;
    spread_begin: string;
    candle_choice: string;
    keep_spread: string;
    start_over: string;
    other_world: string;
    reading_done: string;
    save_record: string;
    not_now: string;
    record: string;
    laid: string;
    candle_out: string;
    result_line: string;
    guessed: string;
    errors: string;
    time_up: string;
    result_done: string;
    result_true: string;
    result_tally: string;
    board_ready: string;
    board_need: string;
    congrats_magister: string;
    your_result: string;
    your_place: string;
    play_again: string;
    place_kicker: string;
    place_no: string;
    place_of: string;
    chronicle: string;
    save_name: string;
    again_climb: string;
    open_chronicle: string;
    unlock_in_time: string;
    try_again: string;
    rank_stranger: string;
    rank_known: string;
    rank_initiate: string;
    rank_expert: string;
    again: string;
    name_label: string;
    name_placeholder: string;
    name_invalid: string;
    save: string;
    saved: string;
    kept: string;
    board_full: string;
    board_error: string;
    local_best: string;
    open_birthday: string;
    birthday_open: string;
  };
  birthday: {
    intro: string;
    month: string;
    day: string;
    show: string;
    another: string;
    open_lore: string;
    joker_title: string;
    joker_body: string;
    missing: string;
    date_line: string;
    spheres: Record<SuitName, string>;
  };
  lore: {
    threshold: string;
    enter: string;
    resume: string;
    begin: string;
    again: string;
    levels: Record<'Story' | 'Context' | 'Nuances', string>;
    level_blurbs: Record<'Story' | 'Context' | 'Nuances', string>;
    level_title: string;
    next_level: string;
    pass_title: string;
    tally: string;
    fail_note: string;
    done_title: string;
    done_note: string;
    locked: string;
    seen: string[];
    missed: string[];
  };
  locked: {
    to_learn: string;
    to_birthday: string;
    worlds_gate: string;
  };
  soon: {
    title: string;
    body: string;
  };
  /** Absent until the oracle is written for the language; the poster then shows the "soon" screen. */
  oracle?: OracleCopy;
  board: {
    title: string;
    empty: string;
    name: string;
    errors: string;
    time: string;
  };
  ranks: Record<string, string>;
  /** Nominative labels for the month menu. */
  months: string[];
  /** Form used after the day number: “29 November”, “29 ноября”. */
  dateMonths: string[];
};

const en: GamesCopy = {
  kicker: 'Play online',
  title: 'Meet the Magister deck Online',
  lead: 'Three games. One deck.',
  cta: 'Play',
  back: 'Back',
  exit: 'Exit',
  confirm: 'Got it',
  next: 'Next card',
  retry: 'Start this level again',
  card_alt: 'Card',
  zoom: 'Enlarge',
  zoom_close: 'Close',
  menu: {
    learn_title: 'Initiation',
    learn_blurb: 'Meet the heroes of each suit and learn to tell a card by its scene. Includes a timed mode.',
    birth_title: 'Ask the Magister',
    birth_blurb: 'The Magister deck oracle. Sometimes we need a hint. What will the Magister tell you?',
    birth_lock: 'Unlock after completing Initiation',
    birthday_title: 'Fate Card',
    birthday_blurb: 'Enter your date of birth and discover the card associated with that day.',
    lore_title: 'The Four Worlds',
    lore_blurb: 'Questions about every card — from the scene itself to its hidden meanings.',
    mysteries_title: 'Initiation',
    mysteries_blurb: 'A new way to read the deck is being prepared.',
  },
  learn: {
    threshold:
      'The suits and the numbers of every card are not decoration. They are a code — written into four worlds of the Magister universe. Look at the faces before you. Learn to see them.',
    enter: 'Learn the deck',
    timed: 'Timed game',
    worlds_lead: 'Four suits — four worlds',
    worlds_meet: 'Each with its own heroes, stories, and symbols. Open them one by one.',
    play: 'Play',
    know: {
      hearts: 'Know the gods',
      diamonds: 'Know the bearers',
      clubs: 'Know the Templars',
      spades: 'Know the celebrities',
    },
    continue: 'Continue',
    study_more: 'Study more',
    read_story: "Read the card's full story",
    fold_story: 'Fold',
    who: 'Who stands before you?',
    seen: [
      'Yes. You are right.',
      'Go on.',
      'All true.',
    ],
    missed: [
      'Not this time.',
      'Look closer.',
      'Another face.',
    ],
    count_pip_title: 'Card ranks',
    count_pip_body: 'Count every figure on the card. Their number is its rank.',
    count_pip_zoom: 'Hover over the card to look at the details.',
    count_pip_zoom_touch: 'Tap the card to enlarge it.',
    count_court_title: 'Face cards',
    count_court_body: 'Ace, Jack, Queen, King — these are never a crowd. Each is one figure, known by face, not tallied. The sovereigns of each world are recognized, not counted.',
    first_reading: 'The first reading. Which world?',
    second_reading: 'The second reading. How many?',
    pip_ask: 'Which number is this?',
    court_ask: 'Which face is this?',
    last_reading: 'Read the whole card.',
    patient: 'One misstep is allowed. The worlds are patient — but only once.',
    not_quite: 'Not quite — this is {what}.',
    look_again: 'Look again from the start.',
    spread_kicker: 'The spread',
    spread_learned: 'Five minutes for the whole deck.',
    spread_body: 'Name every card: first the world, then the rank. A card cannot be skipped. A miss does not dismiss it. It costs time.',
    spread_best: 'The best result in the chronicle is {time}. Can you go faster?',
    spread_begin: 'Begin',
    candle_choice: 'The candle burned down.',
    keep_spread: 'Continue the spread',
    start_over: 'Start again',
    other_world: 'Another world',
    reading_done: 'Your reading is complete. Save it to the table?',
    save_record: 'Save to the record',
    not_now: 'Not now',
    record: 'Records',
    laid: 'You opened every card. The next game is open.',
    candle_out: 'The candle burned down. {true} read true. Try the reading again?',
    result_line: '{time} · {true} of 52 read true',
    guessed: 'Guessed {true} of 52',
    errors: 'Errors: {errors}',
    time_up: 'Time is up',
    result_done: 'The spread is complete.',
    result_true: 'You read the deck true.',
    result_tally: '{true} of 52 · {errors} missed',
    board_ready: 'All 52 cards read true.',
    board_need: 'To reach the records, name all 52 cards within five minutes.',
    congrats_magister: 'Congratulations, you are the Magister!',
    your_result: 'Your result: {time}',
    your_place: 'Your place: №{place} of {total}',
    play_again: 'Play again',
    place_kicker: 'Place in the chronicle',
    place_no: '№{place}',
    place_of: 'of {total}',
    chronicle: 'Enter your name in the chronicle',
    save_name: 'Save',
    again_climb: 'Play again — take a higher place',
    open_chronicle: 'Open the chronicle of records',
    unlock_in_time: 'To open the next game, finish within five minutes.',
    try_again: 'Try again',
    rank_stranger: 'Stranger',
    rank_known: 'Acquaintance',
    rank_initiate: 'Initiate',
    rank_expert: 'Expert',
    again: 'Lay it again — beat the record',
    name_label: 'Name on the record',
    name_placeholder: 'Your name',
    name_invalid: 'Use a name of up to 24 characters.',
    save: 'Save to the record',
    saved: 'The record holds your reading.',
    kept: 'An earlier time under this name was faster. That one stays.',
    board_full: 'The record is full of faster readings.',
    board_error: 'The record did not take this reading. The time stays on this device.',
    local_best: 'Your fastest reading on this device: {time}',
    open_birthday: 'Open the birthday card',
    birthday_open: 'The card of your birthday is open.',
  },
  birthday: {
    intro:
      'Camp’s calendar maps each day of the year to a playing card: 52 cards for 52 weeks, four suits for the four seasons, thirteen ranks for the thirteen lunar months. Ace counts as 1, jack 11, queen 12, king 13 — the deck sums to 364. 31 December is the Joker, the 365th day. The card below is Camp’s solar card for that day. The painting and the story are Magister’s.',
    month: 'Month',
    day: 'Day',
    show: 'Show my card',
    another: 'Another date',
    open_lore: 'Initiation',
    joker_title: '31 December — the Joker',
    joker_body:
      'This is the day that brings the count to 365. Both jokers of the Magister deck are open below — pick the one that feels like yours.',
    missing: 'This day is the {rank} of {suit}. That painting is not in the deck yet.',
    date_line: '{date}',
    spheres: {
      hearts: 'Spring — feelings, relationships, love, family, childhood.',
      clubs: 'Summer — intellect, knowledge, conversation, study.',
      diamonds: 'Autumn — value, money, the material world, business.',
      spades: 'Winter — work, inner growth, trials, will, wisdom.',
    },
  },
  lore: {
    threshold:
      'Each card holds more than first glance reveals. Initiation leads inward — from the stories a card tells, through the meanings hidden in them, to the secrets the Magister does not open to everyone.',
    enter: 'Play',
    resume: 'Continue',
    begin: 'Begin',
    again: 'Play again',
    levels: {
      Story: 'Stories',
      Context: 'Meanings',
      Nuances: 'Secrets',
    },
    level_blurbs: {
      Story: 'The card does not hide: first it simply tells what happened.',
      Context: 'Then it gets harder: behind every plot stands a reason, a motive, someone’s will.',
      Nuances: 'And only to a few it opens the last thing — a detail after which everything read before looks different.',
    },
    level_title: 'Level {n}: {name}',
    next_level: 'Next level',
    pass_title: 'You finished the {name} level.',
    tally: 'Guessed: {hits}. Misses: {misses}.',
    fail_note: 'Too many misses. Play this level again.',
    done_title: 'You have completed Initiation.',
    done_note: 'You are now familiar with the mythology of Magister.',
    locked: 'Clear the previous level first.',
    seen: ['Correct.', 'Yes, you are right.', 'All true.'],
    missed: ['Not quite.', 'Not this time.', 'Look closer.'],
  },
  locked: {
    to_learn: 'Learn the deck',
    to_birthday: 'Open the birthday card',
    worlds_gate: 'Complete Initiation to open this path.',
  },
  soon: {
    title: 'Opening soon.',
    body: 'We’re finishing this game.',
  },
  oracle: {
    kicker: 'The Magister deck oracle',
    lead: 'Sometimes we need a hint. What will the Magister tell you?',
    start: 'Ask a question',
    shuffle_label: 'The deck. Press and hold to shuffle',
    hold: 'Think of what you want to ask the Magister, then shuffle the deck',
    hold_again: 'Think of a new question, then shuffle the deck',
    hold_hint_touch: 'Press and hold the deck',
    hold_hint_key: 'Press and hold the deck · or use the space bar',
    cues: [
      { text: 'Think of what you want to know', from: 0 },
    ],
    ready: 'Let go when your question rings clear',
    too_early: 'Not yet — let your question ring clear',
    heard: 'The deck is ready. Choose a card',
    wheel_label: 'Choosing a card',
    wheel_kicker: 'The deck is spread',
    wheel_title: 'Choose a card',
    wheel_hint: 'Swipe through the fan · pull a card up or down to draw it',
    card_back: 'A card, face down',
    answer_kicker: 'The Magister answers',
    repeat: 'This card has come to you before. Listen closely.',
    again: 'New question',
    story: 'Read the card’s story',
    zoom: 'Look at the card up close',
    zoom_close: 'Close the close-up',
    story_close: 'Close',
  },
  board: {
    title: 'Records',
    empty: 'No records yet.',
    name: 'Name',
    errors: 'Errors',
    time: 'Time',
  },
  ranks: {
    A: 'Ace',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '10': '10',
    J: 'Jack',
    Q: 'Queen',
    K: 'King',
  },
  months: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  dateMonths: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

const ru: GamesCopy = {
  kicker: 'Игры онлайн',
  title: 'Знакомьтесь с колодой Магистр Online',
  lead: 'Три игры. Одна колода.',
  cta: 'Играть',
  back: 'Назад',
  exit: 'Выйти',
  confirm: 'Понятно',
  next: 'Следующая карта',
  retry: 'Начать уровень заново',
  card_alt: 'Карта',
  zoom: 'Увеличить',
  zoom_close: 'Закрыть',
  menu: {
    learn_title: 'Инициация',
    learn_blurb: 'Познакомьтесь с героями каждой масти и научитесь узнавать карту по сюжету. Есть режим на время.',
    birth_title: 'Вопрос Магистру',
    birth_blurb: 'Оракул колоды Магистр. Иногда нам нужна подсказка. Что скажет тебе Магистр?',
    birth_lock: 'Откроется после прохождения «Инициации»',
    birthday_title: 'Карта Судьбы',
    birthday_blurb: 'Введите дату рождения и узнайте карту, связанную с этим днём.',
    lore_title: 'Четыре мира',
    lore_blurb: 'Вопросы о каждой карте — от самого сюжета до скрытых смыслов.',
    mysteries_title: 'Инициация',
    mysteries_blurb: 'Готовится новый способ читать колоду.',
  },
  learn: {
    threshold:
      'Масти и числа на картах — не украшение. Это код, вписанный в четыре мира вселенной Magister. Смотрите на лица перед вами. Учитесь их видеть.',
    enter: 'Изучить колоду',
    timed: 'Игра на время',
    worlds_lead: 'Четыре масти — четыре мира',
    worlds_meet: 'Каждый со своими героями, историями и символами. Откройте их один за другим.',
    play: 'Играть',
    know: {
      hearts: 'Узнай богов',
      diamonds: 'Узнай носителей тайн',
      clubs: 'Узнай тамплиеров',
      spades: 'Узнай знаменитостей',
    },
    continue: 'Дальше',
    study_more: 'Изучить больше',
    read_story: 'Читать полную историю карты',
    fold_story: 'Свернуть',
    who: 'Кто стоит перед вами?',
    seen: [
      'Да, ты прав.',
      'Продолжай.',
      'Все верно.',
    ],
    missed: [
      'Не в этот раз.',
      'Присмотрись.',
      'Другое лицо.',
    ],
    count_pip_title: 'Номинал карт',
    count_pip_body: 'Сосчитай всех персонажей на карте. Их количество — её номинал.',
    count_pip_zoom: 'Наведи курсор на карту, чтобы рассмотреть детали.',
    count_pip_zoom_touch: 'Нажми на карту для увеличения.',
    count_court_title: 'Старшие карты',
    count_court_body: 'Туз, валет, дама, король — это никогда не толпа. Каждый один, и его узнают в лицо, а не пересчитывают. Государей каждого мира узнают, не считают.',
    first_reading: 'Первое чтение. Какой мир?',
    second_reading: 'Второе чтение. Сколько?',
    pip_ask: 'Какая это цифра?',
    court_ask: 'Какая это старшая карта?',
    last_reading: 'Прочтите карту целиком.',
    patient: 'Один неверный шаг позволен. Миры терпеливы — но лишь однажды.',
    not_quite: 'Не совсем — это {what}.',
    look_again: 'Смотрите снова, с начала.',
    spread_kicker: 'Расклад',
    spread_learned: 'Пять минут на всю колоду.',
    spread_body: 'Назовите каждую карту: сначала мир, затем номинал. Карту нельзя пропустить. Ошибка не отменяет её — она забирает время.',
    spread_best: 'Лучший результат в летописи — {time}. Успеешь быстрее?',
    spread_begin: 'Начать',
    candle_choice: 'Свеча догорела.',
    keep_spread: 'Продолжить расклад',
    start_over: 'Начать сначала',
    other_world: 'Другой мир',
    reading_done: 'Чтение завершено. Сохранить его на столе?',
    save_record: 'Сохранить в записи',
    not_now: 'Не сейчас',
    record: 'Рекорды',
    laid: 'Вы открыли все карты. Следующая игра открыта.',
    candle_out: 'Свеча догорела. Верно прочитано: {true}. Попробовать чтение снова?',
    result_line: '{time} · верно {true} из 52',
    guessed: 'Угадано {true} из 52',
    errors: 'Ошибок: {errors}',
    time_up: 'Время вышло',
    result_done: 'Расклад завершён.',
    result_true: 'Вы прочли колоду верно.',
    result_tally: '{true} из 52 · {errors} неверно',
    board_ready: 'Все 52 карты угаданы.',
    board_need: 'Чтобы попасть в рекорды, угадайте все 52 карты за пять минут.',
    congrats_magister: 'Поздравляем, Вы — Магистр!',
    your_result: 'Ваш результат: {time}',
    your_place: 'Ваше место: №{place} из {total}',
    play_again: 'Играть снова',
    place_kicker: 'Место в летописи',
    place_no: '№{place}',
    place_of: 'из {total}',
    chronicle: 'Внести имя в летопись',
    save_name: 'Сохранить',
    again_climb: 'Играть снова — занять место выше',
    open_chronicle: 'Открыть летопись рекордов',
    unlock_in_time: 'Чтобы открыть следующую игру, уложитесь в пять минут.',
    try_again: 'Попробовать снова',
    rank_stranger: 'Незнакомец',
    rank_known: 'Знакомый',
    rank_initiate: 'Посвящённый',
    rank_expert: 'Эксперт',
    again: 'Разложить снова — побить запись',
    name_label: 'Имя в записи',
    name_placeholder: 'Ваше имя',
    name_invalid: 'Имя — до 24 символов.',
    save: 'Сохранить в записи',
    saved: 'Запись хранит это чтение.',
    kept: 'Под этим именем уже есть более быстрое время. Оно и остаётся.',
    board_full: 'Запись заполнена более быстрыми чтениями.',
    board_error: 'Запись не приняла это чтение. Время остаётся на этом устройстве.',
    local_best: 'Ваше быстрейшее чтение на этом устройстве: {time}',
    open_birthday: 'Открыть карту рождения',
    birthday_open: 'Карта вашего рождения открыта.',
  },
  birthday: {
    intro:
      'Календарь Кэмпа связывает каждый день года с картой: 52 карты — 52 недели, четыре масти — четыре сезона, тринадцать рангов — тринадцать лунных месяцев. Туз считается за 1, валет за 11, дама за 12, король за 13: сумма колоды — 364. 31 декабря — джокер, 365-й день. Ниже — солнечная карта этого дня по Кэмпу. Картина и история — Magister.',
    month: 'Месяц',
    day: 'День',
    show: 'Показать карту',
    another: 'Другая дата',
    open_lore: 'Посвящение',
    joker_title: '31 декабря — джокер',
    joker_body:
      'Этот день доводит счёт до 365. Ниже оба джокера колоды Magister — выберите того, кто ближе вам.',
    missing: 'Этот день — {rank} {suit}. Такой картины в колоде пока нет.',
    date_line: '{date}',
    spheres: {
      hearts: 'Весна — чувства, отношения, любовь, семья, детство.',
      clubs: 'Лето — интеллект, знание, разговор, учёба.',
      diamonds: 'Осень — ценность, деньги, материальный мир, дело.',
      spades: 'Зима — работа, внутренний рост, испытания, воля, мудрость.',
    },
  },
  lore: {
    threshold:
      'Каждая карта хранит больше, чем видно с первого взгляда. «Посвящение» ведёт вглубь — от историй, которые она рассказывает, через смыслы, которые в них скрыты, к тайнам, которые Магистр открывает не каждому.',
    enter: 'Играть',
    resume: 'Продолжить',
    begin: 'Начать',
    again: 'Сыграть снова',
    levels: {
      Story: 'Истории',
      Context: 'Смыслы',
      Nuances: 'Тайны',
    },
    level_blurbs: {
      Story: 'Карта не таится: сначала она просто рассказывает, что случилось.',
      Context: 'Дальше сложнее: за каждым сюжетом стоит причина, мотив, чья-то воля.',
      Nuances: 'И только немногим она открывает последнее — деталь, после которой всё прочитанное раньше выглядит иначе.',
    },
    level_title: 'Уровень {n}: {name}',
    next_level: 'Следующий уровень',
    pass_title: 'Вы завершили уровень «{name}».',
    tally: 'Угадано: {hits}. Ошибок: {misses}.',
    fail_note: 'Слишком много ошибок. Пройдите уровень снова.',
    done_title: 'Вы прошли Посвящение.',
    done_note: 'Теперь вы знакомы с мифологией Магистра.',
    locked: 'Сначала пройдите предыдущий уровень.',
    seen: ['Верно.', 'Да, ты прав.', 'Все верно.'],
    missed: ['Не совсем.', 'Не в этот раз.', 'Присмотрись.'],
  },
  locked: {
    to_learn: 'Узнать колоду',
    to_birthday: 'Открыть карту рождения',
    worlds_gate: 'Пройдите «Инициацию», чтобы открыть этот путь.',
  },
  soon: {
    title: 'Скоро откроется.',
    body: 'Мы заканчиваем эту игру.',
  },
  oracle: {
    kicker: 'Оракул колоды Магистр',
    lead: 'Иногда нам нужна подсказка. Что скажет тебе Магистр?',
    start: 'Задать вопрос',
    shuffle_label: 'Колода. Удерживай, чтобы перетасовать',
    hold: 'Подумай, о чём хочешь спросить Магистра, и перетасуй колоду',
    hold_again: 'Подумай о новом вопросе и перетасуй колоду',
    hold_hint_touch: 'Нажми на колоду и держи',
    hold_hint_key: 'Нажми на колоду и держи · или пробел',
    cues: [
      { text: 'Подумай о том, что хочешь узнать', from: 0 },
    ],
    ready: 'Отпусти, когда вопрос прозвучит',
    too_early: 'Не торопись — вопрос должен прозвучать',
    heard: 'Колода готова. Выбери карту',
    wheel_label: 'Выбор карты',
    wheel_kicker: 'Колода разложена',
    wheel_title: 'Выбери карту',
    wheel_hint: 'Листай веер · потяни карту вверх или вниз, чтобы вытянуть',
    card_back: 'Карта рубашкой вверх',
    answer_kicker: 'Магистр отвечает',
    repeat: 'Эта карта приходит к тебе не в первый раз. Прислушайся.',
    again: 'Новый вопрос',
    story: 'Читать историю карты',
    zoom: 'Рассмотреть карту',
    zoom_close: 'Закрыть увеличение',
    story_close: 'Закрыть',
  },
  board: {
    title: 'Рекорды',
    empty: 'Рекордов пока нет.',
    name: 'Имя',
    errors: 'Ошибки',
    time: 'Время',
  },
  ranks: {
    A: 'Туз',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '10': '10',
    J: 'Валет',
    Q: 'Дама',
    K: 'Король',
  },
  months: [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ],
  dateMonths: [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ],
};

const be: GamesCopy = {
  kicker: 'Гульні онлайн',
  title: 'Знаёмцеся з калодай Магістр Online',
  lead: 'Тры гульні. Адна калода.',
  cta: 'Гуляць',
  back: 'Назад',
  exit: 'Выйсці',
  confirm: 'Зразумела',
  next: 'Наступная карта',
  retry: 'Пачаць узровень нанова',
  card_alt: 'Карта',
  zoom: 'Павялічыць',
  zoom_close: 'Закрыць',
  menu: {
    learn_title: 'Ініцыяцыя',
    learn_blurb: 'Пазнаёмцеся з героямі кожнай масці і навучыцеся пазнаваць карту па сюжэце. Ёсць рэжым на час.',
    birth_title: 'Пытанне Магістру',
    birth_blurb: 'Аракул калоды Магістр. Часам нам патрэбная падказка. Што скажа табе Магістр?',
    birth_lock: 'Адкрыецца пасля праходжання «Ініцыяцыі»',
    birthday_title: 'Карта Лёсу',
    birthday_blurb: 'Увядзіце дату нараджэння і даведайцеся карту, звязаную з гэтым днём.',
    mysteries_title: 'Ініцыяцыя',
    mysteries_blurb: 'Рыхтуецца новы спосаб чытаць калоду.',
    lore_title: 'Чатыры светы',
    lore_blurb: 'Пытанні пра кожную карту — ад самога сюжэта да схаваных сэнсаў.',
  },
  learn: {
    threshold:
      'Масці і лікі на картах — не ўпрыгожанне. Гэта код, упісаны ў чатыры светы сусвету Magister. Глядзіце на твары перад вамі. Вучыцеся іх бачыць.',
    enter: 'Вывучыць калоду',
    timed: 'Гульня на час',
    worlds_lead: 'Чатыры масці — чатыры светы',
    worlds_meet: 'Кожны са сваімі героямі, гісторыямі і сімваламі. Адкрыйце іх адзін за адным.',
    play: 'Гуляць',
    know: {
      hearts: 'Пазнай багоў',
      diamonds: 'Пазнай носьбітаў таямніц',
      clubs: 'Пазнай тампліераў',
      spades: 'Пазнай знакамітасці',
    },
    continue: 'Далей',
    study_more: 'Вывучыць больш',
    read_story: 'Чытаць поўную гісторыю карты',
    fold_story: 'Згарнуць',
    who: 'Хто стаіць перад вамі?',
    seen: [
      'Так, ты маеш рацыю.',
      'Працягвай.',
      'Усё дакладна.',
    ],
    missed: [
      'Не гэтым разам.',
      'Прыгледзься.',
      'Іншы твар.',
    ],
    count_pip_title: 'Намінал карт',
    count_pip_body: 'Палічы ўсіх персанажаў на карце. Іх колькасць — яе намінал.',
    count_pip_zoom: 'Навядзі курсор на карту, каб разгледзець дэталі.',
    count_pip_zoom_touch: 'Націсні на карту для павелічэння.',
    count_court_title: 'Старшыя карты',
    count_court_body: 'Туз, валет, дама, кароль — гэта ніколі не натоўп. Кожны адзін, і яго пазнаюць у твар, а не пералічваюць. Уладароў кожнага свету пазнаюць, не лічаць.',
    first_reading: 'Першае чытанне. Які свет?',
    second_reading: 'Другое чытанне. Колькі?',
    pip_ask: 'Якая гэта лічба?',
    court_ask: 'Якая гэта старшая карта?',
    last_reading: 'Прачытайце карту цалкам.',
    patient: 'Адзін няправільны крок дазволены. Светы цярплівыя — але толькі аднойчы.',
    not_quite: 'Не зусім — гэта {what}.',
    look_again: 'Глядзіце зноў, спачатку.',
    spread_kicker: 'Расклад',
    spread_learned: 'Пяць хвілін на ўсю калоду.',
    spread_body: 'Назавіце кожную карту: спачатку свет, потым намінал. Карту нельга прапусціць. Памылка не адмяняе яе — яна забірае час.',
    spread_best: 'Найлепшы вынік у летапісе — {time}. Паспееш хутчэй?',
    spread_begin: 'Пачаць',
    candle_choice: 'Свечка дагарэла.',
    keep_spread: 'Працягнуць расклад',
    start_over: 'Пачаць спачатку',
    other_world: 'Іншы свет',
    reading_done: 'Чытанне завершана. Захаваць яго на стале?',
    save_record: 'Захаваць у запісе',
    not_now: 'Не зараз',
    record: 'Рэкорды',
    laid: 'Вы адкрылі ўсе карты. Наступная гульня адкрыта.',
    candle_out: 'Свечка дагарэла. Правільна прачытана: {true}. Паспрабаваць чытанне зноў?',
    result_line: '{time} · правільна {true} з 52',
    guessed: 'Адгадана {true} з 52',
    errors: 'Памылак: {errors}',
    time_up: 'Час скончыўся',
    result_done: 'Расклад завершаны.',
    result_true: 'Вы прачыталі калоду правільна.',
    result_tally: '{true} з 52 · {errors} няправільна',
    board_ready: 'Усе 52 карты адгаданыя.',
    board_need: 'Каб трапіць у рэкорды, адгадайце ўсе 52 карты за пяць хвілін.',
    congrats_magister: 'Віншуем, Вы — Магістр!',
    your_result: 'Ваш вынік: {time}',
    your_place: 'Ваша месца: №{place} з {total}',
    play_again: 'Гуляць зноў',

    place_kicker: 'Месца ў летапісе',
    place_no: '№{place}',
    place_of: 'з {total}',
    chronicle: 'Унесці імя ў летапіс',
    save_name: 'Захаваць',
    again_climb: 'Гуляць зноў — заняць месца вышэй',
    open_chronicle: 'Адкрыць летапіс рэкордаў',
    unlock_in_time: 'Каб адкрыць наступную гульню, укладзіцеся ў пяць хвілін.',
    try_again: 'Паспрабаваць зноў',
    rank_stranger: 'Незнаёмец',
    rank_known: 'Знаёмы',
    rank_initiate: 'Пасвечаны',
    rank_expert: 'Эксперт',
    again: 'Раскласці зноў — пабіць запіс',
    name_label: 'Імя ў запісе',
    name_placeholder: 'Ваша імя',
    name_invalid: 'Імя — да 24 знакаў.',
    save: 'Захаваць у запісе',
    saved: 'Запіс захоўвае гэта чытанне.',
    kept: 'Пад гэтым імем ужо ёсць хутчэйшы час. Ён і застаецца.',
    board_full: 'Запіс запоўнены больш хуткімі чытаннямі.',
    board_error: 'Запіс не прыняў гэта чытанне. Час застаецца на гэтай прыладзе.',
    local_best: 'Ваша найхутчэйшае чытанне на гэтай прыладзе: {time}',
    open_birthday: 'Адкрыць карту нараджэння',
    birthday_open: 'Карта вашага нараджэння адкрыта.',
  },
  birthday: {
    intro:
      'Каляндар Кэмпа звязвае кожны дзень года з картай: 52 карты — 52 тыдні, чатыры масці — чатыры сезоны, трынаццаць рангаў — трынаццаць месяцовых месяцаў. Туз лічыцца за 1, валет за 11, дама за 12, кароль за 13: сума калоды — 364. 31 снежня — джокер, 365-ы дзень. Ніжэй — сонечная карта гэтага дня па Кэмпу. Карціна і гісторыя — Magister.',
    month: 'Месяц',
    day: 'Дзень',
    show: 'Паказаць карту',
    another: 'Іншая дата',
    open_lore: 'Пасвячэнне',
    joker_title: '31 снежня — джокер',
    joker_body:
      'Гэты дзень даводзіць лік да 365. Ніжэй абодва джокеры калоды Magister — абярыце таго, хто бліжэй вам.',
    missing: 'Гэты дзень — {rank} {suit}. Такой карціны ў калодзе пакуль няма.',
    date_line: '{date}',
    spheres: {
      hearts: 'Вясна — пачуцці, адносіны, каханне, сям’я, дзяцінства.',
      clubs: 'Лета — інтэлект, веданне, размова, вучоба.',
      diamonds: 'Восень — каштоўнасць, грошы, матэрыяльны свет, справа.',
      spades: 'Зіма — праца, унутраны рост, выпрабаванні, воля, мудрасць.',
    },
  },
  lore: {
    threshold:
      'Кожная карта хавае больш, чым відаць з першага погляду. «Пасвячэнне» вядзе ўглыб — ад гісторый, якія яна расказвае, праз сэнсы, схаваныя ў іх, да таямніц, якія Магістр адкрывае не кожнаму.',
    enter: 'Гуляць',
    resume: 'Працягнуць',
    begin: 'Пачаць',
    again: 'Згуляць зноў',
    levels: {
      Story: 'Гісторыі',
      Context: 'Сэнсы',
      Nuances: 'Таямніцы',
    },
    level_blurbs: {
      Story: 'Карта не хаваецца: спачатку яна проста расказвае, што здарылася.',
      Context: 'Далей складаней: за кожным сюжэтам стаіць прычына, матыў, чыясьці воля.',
      Nuances: 'І толькі нямногім яна адкрывае апошняе — дэталь, пасля якой усё прачытанае раней выглядае інакш.',
    },
    level_title: 'Узровень {n}: {name}',
    next_level: 'Наступны ўзровень',
    pass_title: 'Вы завяршылі ўзровень «{name}».',
    tally: 'Угадана: {hits}. Памылак: {misses}.',
    fail_note: 'Занадта шмат памылак. Прайдзіце ўзровень зноў.',
    done_title: 'Вы прайшлі Пасвячэнне.',
    done_note: 'Цяпер вы знаёмыя з міфалогіяй Магістра.',
    locked: 'Спачатку прайдзіце папярэдні ўзровень.',
    seen: ['Дакладна.', 'Так, ты маеш рацыю.', 'Усё дакладна.'],
    missed: ['Не зусім.', 'Не гэтым разам.', 'Прыгледзься.'],
  },
  locked: {
    to_learn: 'Даведацца калоду',
    to_birthday: 'Адкрыць карту нараджэння',
    worlds_gate: 'Прайдзіце «Ініцыяцыю», каб адкрыць гэты шлях.',
  },
  soon: {
    title: 'Хутка адкрыецца.',
    body: 'Мы заканчваем гэту гульню.',
  },
  oracle: {
    kicker: 'Аракул калоды Магістр',
    lead: 'Часам нам патрэбная падказка. Што скажа табе Магістр?',
    start: 'Задаць пытанне',
    shuffle_label: 'Калода. Утрымлівай, каб ператасаваць',
    hold: 'Падумай, пра што хочаш спытаць Магістра, і ператасуй калоду',
    hold_again: 'Падумай пра новае пытанне і ператасуй калоду',
    hold_hint_touch: 'Націсні на калоду і трымай',
    hold_hint_key: 'Націсні на калоду і трымай · або прабел',
    cues: [
      { text: 'Падумай пра тое, што хочаш даведацца', from: 0 },
    ],
    ready: 'Адпусці, калі пытанне прагучыць',
    too_early: 'Не спяшайся — пытанне павінна прагучаць',
    heard: 'Калода гатовая. Выберы карту',
    wheel_label: 'Выбар карты',
    wheel_kicker: 'Калода раскладзена',
    wheel_title: 'Выберы карту',
    wheel_hint: 'Гартай веер · пацягні карту ўверх ці ўніз, каб выцягнуць',
    card_back: 'Карта адваротам уверх',
    answer_kicker: 'Магістр адказвае',
    repeat: 'Гэтая карта прыходзіць да цябе не ўпершыню. Прыслухайся.',
    again: 'Новае пытанне',
    story: 'Чытаць гісторыю карты',
    zoom: 'Разгледзець карту',
    zoom_close: 'Закрыць павелічэнне',
    story_close: 'Закрыць',
  },
  board: {
    title: 'Рэкорды',
    empty: 'Рэкордаў пакуль няма.',
    name: 'Імя',
    errors: 'Памылкі',
    time: 'Час',
  },
  ranks: {
    A: 'Туз',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '10': '10',
    J: 'Валет',
    Q: 'Дама',
    K: 'Кароль',
  },
  months: [
    'Студзень',
    'Люты',
    'Сакавік',
    'Красавік',
    'Май',
    'Чэрвень',
    'Ліпень',
    'Жнівень',
    'Верасень',
    'Кастрычнік',
    'Лістапад',
    'Снежань',
  ],
  dateMonths: [
    'студзеня',
    'лютага',
    'сакавіка',
    'красавіка',
    'мая',
    'чэрвеня',
    'ліпеня',
    'жніўня',
    'верасня',
    'кастрычніка',
    'лістапада',
    'снежня',
  ],
};

const zh: GamesCopy = {
  kicker: '在线游戏',
  title: '在线认识 Magister 牌组',
  lead: '三场游戏。一副牌。',
  cta: '开始',
  back: '返回',
  exit: '退出',
  confirm: '明白了',
  next: '下一张',
  retry: '重来这一关',
  card_alt: '牌',
  zoom: '放大',
  zoom_close: '关闭',
  menu: {
    learn_title: '入门',
    learn_blurb: '认识每种花色的主角，学会从画面认出一张牌。附限时模式。',
    birth_title: '问 Magister',
    birth_blurb: 'Magister 牌组的神谕。有时我们需要一点提示。Magister 会对你说什么？',
    birth_lock: '完成「入门」后解锁',
    birthday_title: '命运牌',
    birthday_blurb: '输入你的出生日期，发现与那一天相关的牌。',
    lore_title: '四个世界',
    lore_blurb: '关于每一张牌的问题——从画面本身到隐藏的含义。',
    mysteries_title: '启迪',
    mysteries_blurb: '新的读牌方式正在筹备。',
  },
  learn: {
    threshold: '每张牌上的花色与数字都不是装饰。它们是写进 Magister 四个世界里的密码。看着面前这些面孔。学会看见它们。',
    enter: '认识牌组',
    timed: '限时游戏',
    worlds_lead: '四种花色——四个世界',
    worlds_meet: '每一种都有自己的英雄、故事和符号。一个一个地打开它们。',
    play: '开始玩',
    know: {
      hearts: '认识诸神',
      diamonds: '认识秘使',
      clubs: '认识圣殿骑士',
      spades: '认识名流',
    },
    continue: '继续',
    study_more: '再学一些',
    read_story: '阅读这张卡的完整故事',
    fold_story: '收起',
    who: '站在你面前的是谁？',
    seen: [
      '是的，你看对了。',
      '继续。',
      '完全正确。',
    ],
    missed: [
      '这一次不是。',
      '再看仔细。',
      '另一张面孔。',
    ],
    count_pip_title: '牌点',
    count_pip_body: '数清牌上的所有人物。人数就是点数。',
    count_pip_zoom: '把光标移到牌上，查看细节。',
    count_pip_zoom_touch: '点按这张牌来放大。',
    count_court_title: '人头牌',
    count_court_body: 'A、J、Q、K 从不是一群人。每一个都是单独的面孔，靠相认，不靠清点。每个世界的君主被认出，而不是被数出。',
    first_reading: '第一次阅读。哪个世界？',
    second_reading: '第二次阅读。多少？',
    pip_ask: '这是哪个点数？',
    court_ask: '这是哪张人头牌？',
    last_reading: '读完整张牌。',
    patient: '允许一步偏差。世界是耐心的——但只有一次。',
    not_quite: '还不完全——这是{what}。',
    look_again: '从头再看。',
    spread_kicker: '牌阵',
    spread_learned: '整副牌，五分钟。',
    spread_body: '说出每一张牌：先是世界，再是点数。牌不能跳过。猜错不会取消它，只会花掉时间。',
    spread_best: '编年中的最好成绩是 {time}。你能更快吗？',
    spread_begin: '开始',
    candle_choice: '蜡烛燃尽了。',
    keep_spread: '继续牌阵',
    start_over: '从头再来',
    other_world: '另一个世界',
    reading_done: '这次阅读完成了。把它留在桌上？',
    save_record: '记入记录',
    not_now: '现在不',
    record: '排行榜',
    laid: '你打开了全部的牌。下一场游戏已开启。',
    candle_out: '蜡烛燃尽了。读对了 {true}。再读一次？',
    result_line: '{time} · 52 张中读对 {true}',
    guessed: '已猜中 {true} / 52',
    errors: '错误：{errors}',
    time_up: '时间到了',
    result_done: '牌阵完成了。',
    result_true: '你读对了整副牌。',
    result_tally: '{true} / 52 · 错误 {errors}',
    board_ready: '已猜中全部 52 张。',
    board_need: '要进入排行榜，需在五分钟内猜中全部 52 张。',
    congrats_magister: '恭喜你，你是 Magister！',
    your_result: '你的成绩：{time}',
    your_place: '你的名次：第{place} / 共 {total}',
    play_again: '再玩一次',

    place_kicker: '编年中的名次',
    place_no: '第{place}',
    place_of: '共 {total}',
    chronicle: '把名字写入编年',
    save_name: '保存',
    again_climb: '再玩一次 — 占据更高的名次',
    open_chronicle: '打开纪录编年',
    unlock_in_time: '要打开下一场游戏，需在五分钟内完成。',
    try_again: '再试一次',
    rank_stranger: '陌生人',
    rank_known: '相识',
    rank_initiate: '入门者',
    rank_expert: '行家',
    again: '再摊一次 — 打破记录',
    name_label: '记录上的名字',
    name_placeholder: '你的名字',
    name_invalid: '名字不超过 24 个字符。',
    save: '记入记录',
    saved: '记录收下了这次阅读。',
    kept: '这个名字已有更快的时间，保留那一次。',
    board_full: '记录已满，都是更快的阅读。',
    board_error: '记录没有收下这次阅读。时间留在这台设备上。',
    local_best: '这台设备上最快的阅读：{time}',
    open_birthday: '打开生日牌',
    birthday_open: '你的生日牌已经打开。',
  },
  birthday: {
    intro:
      '坎普的历法把一年中的每一天对应到一张牌：52 张牌对应 52 周，四种花色对应四季，十三档点数对应十三个太阴月。A 记为 1，J 为 11，Q 为 12，K 为 13，全副相加是 364。12 月 31 日是鬼牌，第 365 天。下面是这一天的太阳牌。画与故事属于 Magister。',
    month: '月',
    day: '日',
    show: '出示我的牌',
    another: '另一个日期',
    open_lore: '授礼',
    joker_title: '12 月 31 日 — 鬼牌',
    joker_body: '这一天把计数补成 365。下面是 Magister 牌组的两张小丑牌——选出更像你的那一张。',
    missing: '这一天是{suit}{rank}。这幅画还没有收入牌组。',
    date_line: '{date}',
    spheres: {
      hearts: '春 — 情感、关系、爱、家庭、童年。',
      clubs: '夏 — 智力、知识、交谈、学习。',
      diamonds: '秋 — 价值、金钱、物质世界、事务。',
      spades: '冬 — 工作、内在成长、考验、意志、智慧。',
    },
  },
  lore: {
    threshold:
      '每张牌藏着第一眼看不见的东西。「授礼」带你往深处走——从它讲述的故事，到藏在故事里的深意，再到Magister不对每个人敞开的隐秘。',
    enter: '开始',
    resume: '继续',
    begin: '开始本关',
    again: '再玩一次',
    levels: {
      Story: '故事',
      Context: '深意',
      Nuances: '隐秘',
    },
    level_blurbs: {
      Story: '牌并不隐瞒：它先只是讲述发生了什么。',
      Context: '然后更难：每个情节背后都有原因、动机、某人的意志。',
      Nuances: '只有少数人能看见最后一层——那一点细节会让先前读过的一切改观。',
    },
    level_title: '第 {n} 关：{name}',
    next_level: '下一关',
    pass_title: '你完成了「{name}」关。',
    tally: '猜对：{hits}。失误：{misses}。',
    fail_note: '错得太多。请重来这一关。',
    done_title: '你已完成授礼。',
    done_note: '你已熟悉 Magister 的神话。',
    locked: '请先通过上一关。',
    seen: ['对。', '是的，你看对了。', '完全正确。'],
    missed: ['不完全是。', '这一次不是。', '再看仔细。'],
  },
  locked: {
    to_learn: '认识牌组',
    to_birthday: '打开生日牌',
    worlds_gate: '完成「入门」以开启此路。',
  },
  soon: {
    title: '即将开放。',
    body: '我们正在完成这款游戏。',
  },
  oracle: {
    kicker: 'Magister 牌组神谕',
    lead: '有时我们需要一点提示。Magister 会对你说什么？',
    start: '提出问题',
    shuffle_label: '牌组。按住即可洗牌',
    hold: '想想你要问 Magister 什么，然后洗牌',
    hold_again: '想一个新的问题，然后洗牌',
    hold_hint_touch: '按住牌组不放',
    hold_hint_key: '按住牌组不放 · 或按空格键',
    cues: [
      { text: '想一想你想知道什么', from: 0 },
    ],
    ready: '等问题在心里成形，再松手',
    too_early: '别急——让问题先在心里成形',
    heard: '牌组已备好。选一张牌',
    wheel_label: '选择一张牌',
    wheel_kicker: '牌已铺开',
    wheel_title: '选一张牌',
    wheel_hint: '左右滑动牌扇 · 把一张牌向上或向下拉出',
    card_back: '背面朝上的牌',
    answer_kicker: 'Magister 的回答',
    repeat: '这张牌不是第一次来到你面前。请仔细聆听。',
    again: '新的问题',
    story: '阅读这张牌的故事',
    zoom: '细看这张牌',
    zoom_close: '关闭放大',
    story_close: '关闭',
  },
  board: {
    title: '排行榜',
    empty: '排行榜还是空的。',
    name: '姓名',
    errors: '错误',
    time: '时间',
  },
  ranks: {
    A: 'A',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    '10': '10',
    J: 'J',
    Q: 'Q',
    K: 'K',
  },
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  dateMonths: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
};

export const gamesCopy: Record<'en' | 'ru' | 'be' | 'zh', GamesCopy> = { en, ru, be, zh };
