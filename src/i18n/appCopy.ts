import type { Lang } from './utils';

export type DeckIntroCopy = {
  title: string;
  paragraphs: string[];
  signoff: string;
};

export type HubDoorId = 'deck' | 'learn' | 'online' | 'play' | 'lore' | 'buy';

export type DeckMenuCopy = {
  suits: string;
  ranks: string;
  ranks_line1: string;
  ranks_line2: string;
  courts: string;
  catalog: string;
};

export type LearnMenuItemId = 'rules' | 'classic' | 'timed';

export type LearnMenuItemCopy = {
  title: string;
  blurb: string;
};

export type LearnMenuCopy = Record<LearnMenuItemId, LearnMenuItemCopy>;

export type LearnRulesCopy = {
  kicker: string;
  players: string;
  goal: string;
  steps: string[];
  win: string;
};

export type LearnTimedCopy = {
  kicker: string;
  players: string;
  steps: string[];
  win: string;
  play_title: string;
  play_blurb: string;
};

export type LearnClassicCopy = {
  classic_title: string;
  classic_body: string;
  games: string[];
  omen_title: string;
  omen_body: string;
  omen_fate: string;
};

export type PlayMenuItemId = 'fate' | 'ask' | 'mysteries';

export type PlayMenuItemCopy = {
  title: string;
  blurb: string;
};

export type PlayMenuCopy = Record<PlayMenuItemId, PlayMenuItemCopy>;

export type SuitWorldId = 'hearts' | 'diamonds' | 'clubs' | 'spades';

export type SuitWorldCopy = {
  id: SuitWorldId;
  symbol: string;
  title: string;
  blurb: string;
  image: string;
};

export type DeckTopicsCopy = {
  ranks_lead: string;
  ranks_numeric: string;
  ranks_jokers: string;
  courts_lead: string;
  courts_faces: string;
  box_note: string;
};

export type DeckHistoryCopy = {
  title: string;
  paragraphs: string[];
};

export type RanksPileCopy = {
  instruction_body: string;
  hint_zoom: string;
  hint_loupe: string;
  deck_aria: string;
  quiz_prompt: string;
  next_card: string;
  zoom_close: string;
  read_story: string;
  read_story_inline: string;
  fold_story: string;
  correct: string[];
  wrong: string[];
};

export type CatalogPileCopy = {
  filter_suit: string;
  filter_rank: string;
  hint_zoom: string;
  hint_loupe: string;
  read_story: string;
  read_story_inline: string;
  fold_story: string;
  prev_card: string;
  next_card: string;
  empty: string;
  wildcard_label: string;
};

export type CourtsPileCopy = {
  instruction_body: string;
  choose_suit: string;
  hint_zoom: string;
  hint_loupe: string;
  deck_aria: string;
  quiz_prompt: string;
  next_card: string;
  zoom_close: string;
  read_story: string;
  read_story_inline: string;
  fold_story: string;
  correct: string[];
  wrong: string[];
  rank_labels: Record<'A' | 'J' | 'Q' | 'K', string>;
};

export type HubDoorCopy = {
  title: string;
  blurb: string;
  detail: string[];
  cta: string;
};

export type OnboardingCopy = {
  skip: string;
  cta_open_deck: string;
  cta_to_suits: string;
  cta_open_suit: string;
  cta_ranks_done: string;
  cta_courts_done: string;
  cta_play_four_worlds: string;
  cta_skip_four_worlds: string;
  cta_to_finale: string;
  cta_rules: string;
  cta_online: string;
  suits_progress: string;
  steps: Record<
    | 'welcome'
    | 'suits_intro'
    | 'suits_hearts'
    | 'suits_diamonds'
    | 'suits_clubs'
    | 'suits_spades'
    | 'ranks'
    | 'courts'
    | 'four_worlds_choice'
    | 'spread'
    | 'finale',
    string
  >;
};

/** Paragraph separator for `data-detail` on hub slides (not user-facing). */
export const HUB_DETAIL_SEP = '\u001e';

export type AppCopy = {
  meta_title: string;
  meta_description: string;
  boot_cue: string;
  welcome: string;
  welcome_lead: string;
  enter: string;
  age_title: string;
  age_body: string;
  age_confirm: string;
  age_deny: string;
  age_blocked: string;
  hub_kicker: string;
  footer_more: string;
  cta_open: string;
  cta_play: string;
  cta_start: string;
  cta_find: string;
  cta_ask: string;
  cta_soon: string;
  cta_buy: string;
  prev: string;
  next_slide: string;
  back: string;
  lock_title: string;
  lock_body: string;
  lock_cta: string;
  soon_title: string;
  soon_body: string;
  online_title: string;
  online_blurb: string;
  online_stub_title: string;
  online_stub_body: string;
  next_title: string;
  next_blurb: string;
  buy_title: string;
  buy_blurb: string;
  buy_cta: string;
  buy_back: string;
  nav_cards: string;
  nav_cards_blurb: string;
  hub_doors: Record<HubDoorId, HubDoorCopy>;
  deck_menu: DeckMenuCopy;
  learn_menu: LearnMenuCopy;
  learn_rules: LearnRulesCopy;
  learn_timed: LearnTimedCopy;
  learn_classic: LearnClassicCopy;
  play_menu: PlayMenuCopy;
  deck_topics: DeckTopicsCopy;
  deck_topics_ranks_title: string;
  deck_topics_courts_title: string;
  deck_history: DeckHistoryCopy;
  deck_intro: DeckIntroCopy;
  suit_worlds: SuitWorldCopy[];
  ranks_pile: RanksPileCopy;
  courts_pile: CourtsPileCopy;
  catalog_pile: CatalogPileCopy;
  onboarding: OnboardingCopy;
  lang_label: string;
  site: string;
};

const en: AppCopy = {
  meta_title: 'Magister — Play',
  meta_description:
    'Your Magister deck: deck key, all 54 cards, Magister rules and other games, online play, and more.',
  boot_cue: 'Shuffling the deck…',
  welcome: 'Welcome to Magister cards',
  welcome_lead: 'Four worlds. Fifty-four stories. One hall.',
  enter: 'Enter the hall',
  age_title: 'Are you 16 or older?',
  age_body: 'Magister is for players aged 16 and up. Confirm your age to enter the hall.',
  age_confirm: 'I am 16+',
  age_deny: 'I am under 16',
  age_blocked: 'Come back when you are 16.',
  hub_kicker: 'Your deck',
  footer_more: 'Learn more',
  cta_open: 'Open',
  cta_play: 'Play',
  cta_start: 'Begin',
  cta_find: 'Discover',
  cta_ask: 'Ask',
  cta_soon: 'Soon',
  cta_buy: 'Buy',
  prev: 'Previous',
  next_slide: 'Next',
  back: 'Back',
  lock_title: 'Still closed',
  lock_body: 'Complete Initiation to open this path.',
  lock_cta: 'Play Initiation',
  soon_title: 'Coming soon',
  soon_body: 'The next game is being prepared. The hall will open it when it is ready.',
  online_title: 'Play online',
  online_blurb: 'Create a table, share a link, play Magister together.',
  online_stub_title: 'Tables are almost ready',
  online_stub_body:
    'Soon you will create a room, send a link, and play Magister with others. For now the hall holds this door open as a promise.',
  next_title: 'Next game',
  next_blurb: 'A new path is sealed for now.',
  buy_title: 'Physical deck',
  buy_blurb: '54 paintings. Four worlds. In your hands.',
  buy_cta: 'Buy the deck',
  buy_back: 'Back to the hall',
  nav_cards: 'The deck',
  nav_cards_blurb: 'Browse every face of the deck.',
  deck_menu: {
    suits: 'How to read the suits',
    ranks: 'How to read number ranks',
    ranks_line1: 'How to read',
    ranks_line2: 'number ranks',
    courts: 'How to read court cards',
    catalog: 'Card navigator',
  },
  deck_topics_ranks_title: 'Number ranks',
  deck_topics_courts_title: 'Court cards',
  deck_topics: {
    ranks_lead: 'Suit and rank are encoded in each painting.',
    ranks_numeric: 'Number cards show how many figures are in the scene. Count them to find the rank.',
    ranks_jokers: 'Two jokers are special cards with stories of their own.',
    courts_lead: 'Ace, jack, queen and king are not counted by figures alone.',
    courts_faces:
      'Read them from the scene and its lead character — same logic as in the booklet in the box.',
    box_note: 'The full suit and rank key is in the booklet inside the box.',
  },
  deck_history: {
    title: 'About the deck',
    paragraphs: [
      'The Magister cards were drawn by Vasily Pochitsky between 2017 and 2019. The original format is 40 × 60 cm, graphic art.',
      'Avant-garde artist and musician Vasily Vasilyevich Pochitsky was born in Rechitsa in 1967. He decided to dedicate his life to art while studying at the Rechitsa art school.',
      'He worked at the Krasny Oktyabr weaving mill in Rechitsa, educated himself, and studied world art culture.',
      'In 1986 he began his career as a freelance artist — first at home, then in Moscow, where he became immersed in contemporary conceptual art. He exhibited with Moscow artists at the Mars gallery; a series of his graphic works was sold at the renowned Sotheby’s auction. In 1992 he received an offer to collaborate with the Vita-Nova gallery.',
      'He has organized and taken part in numerous artistic and cultural events, including the alternative film festival The Unknown Flight of Gagarin, where Pochitsky also directed a film. Shows with his involvement include Galactic Fashion; annual actions supported by the Minsk Planetarium, among them the art festival Children of Tsiolkovsky (with students from a boarding school for the deaf); and the play Conquest of Space by the Boom-Buki theatre under S. Mikhalko, among others.',
      'In 1999 his first solo exhibition, Dr. Klein’s Herbarium, opened; in 2000 the project Magical Eye of Dr. Klein appeared.',
      'In 2001 he took part in the international contemporary art exhibition Black Wind — White Earth at the United Nations headquarters for contemporary art in New York, later shown in Switzerland, Japan, and Ireland. In 2002 Belpochta issued a postal envelope with a reproduction of the painting Snail Drivers.',
      'All of his exhibitions revealed an uncommon creative personality. In 2007 the gallery Podzemka opened Gagarin Is Alive, where alongside moving and still objects referring to Yuri Gagarin, visitors encountered wondrous metamorphoses of the artist himself — performing songs in a Fantômas mask, as an Elephant, or in a pilot’s goggles and helmet.',
      'In 2009 the Rechitsa Revival foundation presented 37 works at the Rumyantsev–Paskevich Palace, including a series of grotesque compositions from the realm of the absurd.',
      'Works by V. Pochitsky are held in private collections and museums in Belarus, Russia, France, the USA, Ireland, and elsewhere.',
      'Rolling Stone (Russia) named him one of the best artists of Belarus.',
    ],
  },
  deck_intro: {
    title: 'MAGISTER',
    paragraphs: [
      'You see the cards. But do you see what is hidden in them?',
      'Each card holds its own riddle. Suits and ranks are not marked with familiar symbols — they are hidden in the images.',
    ],
    signoff: 'Dr. Klein’s author deck',
  },
  ranks_pile: {
    instruction_body:
      'Study the card carefully. The number of figures in the scene is the rank. Sometimes seeing is not enough — you also need the card’s story.',
    hint_zoom: 'Tap the card for fullscreen',
    hint_loupe: 'Press and drag to magnify',
    deck_aria: 'Quiz deck',
    quiz_prompt: 'Guess the number rank',
    next_card: 'Next card',
    zoom_close: 'Close fullscreen view',
    read_story: "Read the card's full story",
    read_story_inline: 'Read more',
    fold_story: 'Fold',
    correct: ['Correct.', 'Yes — that rank fits.', 'You counted it right.'],
    wrong: ['Not quite — count again.', 'Another try on the next card.', 'Look closer at the figures.'],
  },
  courts_pile: {
    instruction_body:
      'Ace, jack, queen and king are defined by the story and the main character on the card.',
    choose_suit: 'Choose a suit',
    hint_zoom: 'Tap the card for fullscreen',
    hint_loupe: 'Press and drag to magnify',
    deck_aria: 'Court-card quiz deck',
    quiz_prompt: 'Guess the rank',
    next_card: 'Next card',
    zoom_close: 'Close fullscreen view',
    read_story: "Read the card's full story",
    read_story_inline: 'Read more',
    fold_story: 'Fold',
    correct: ['Correct.', 'Yes — that rank fits.', 'You read it right.'],
    wrong: ['Not quite — look at the story.', 'Another try on the next card.', 'Who leads the scene?'],
    rank_labels: { A: 'A', J: 'J', Q: 'Q', K: 'K' },
  },
  catalog_pile: {
    filter_suit: 'Suit',
    filter_rank: 'Rank',
    hint_zoom: 'Tap the card for fullscreen',
    hint_loupe: 'Press and drag to magnify',
    read_story: "Read the card's full story",
    read_story_inline: 'Read more',
    fold_story: 'Fold',
    prev_card: 'Previous card',
    next_card: 'Next card',
    empty: 'No cards match this filter.',
    wildcard_label: 'Jokers and card back',
  },
  suit_worlds: [
    {
      id: 'hearts',
      symbol: '♥',
      title: 'Olympian Gods',
      blurb:
        'Desire, transformation, prophecy and fire. Hearts are classical myths where mortals contend with the gods over fate.',
      image: '/cards/ace-hearts.webp',
    },
    {
      id: 'diamonds',
      symbol: '♦',
      title: 'Keepers of Secrets',
      blurb:
        'Alchemists, heralds and secret orders. Diamonds are for those who hold knowledge that is not spoken aloud.',
      image: '/cards/ace-diamonds.webp',
    },
    {
      id: 'clubs',
      symbol: '♣',
      title: 'Templars',
      blurb:
        'The steel of the Crusades, treasure maps and the long shadow of the Order. Clubs are medieval intrigue from vow to legend.',
      image: '/cards/ace-clubs.webp',
    },
    {
      id: 'spades',
      symbol: '♠',
      title: 'Celebrities',
      blurb:
        'Myths of our time. Familiar faces become archetypes — spades are what happens when a public mask grows permanent.',
      image: '/cards/ace-spades.webp',
    },
  ],
  hub_doors: {
    deck: {
      title: 'The deck',
      blurb: 'Suits, ranks, court cards, and the full gallery.',
      detail: [],
      cta: 'Open',
    },
    learn: {
      title: 'How to play',
      blurb: 'Magister rules and other games.',
      detail: [],
      cta: 'Play & learn',
    },
    online: {
      title: 'Magister online',
      blurb: 'Create a table, share a link, play together.',
      detail: [],
      cta: 'Play online',
    },
    play: {
      title: 'Mysteries',
      blurb: 'Fate Card, Ask the Magister, The Four Worlds.',
      detail: [],
      cta: 'Choose a game',
    },
    lore: {
      title: 'About the cards',
      blurb: 'The four worlds and the stories behind them.',
      detail: [],
      cta: 'Explore',
    },
    buy: {
      title: 'Buy a deck',
      blurb: 'XL or standard — as a gift or a second copy.',
      detail: [],
      cta: 'Shop',
    },
  },
  learn_menu: {
    rules: {
      title: 'Game “Magister”',
      blurb: 'The card game rules.',
    },
    classic: {
      title: 'Other games',
      blurb: 'What else you can play with Magister cards',
    },
    timed: {
      title: 'Game “Four Worlds”',
      blurb: 'Solve the whole deck in 5 minutes.',
    },
  },
  learn_rules: {
    kicker: 'GAME “MAGISTER”',
    players: '2–6 players',
    goal: 'Goal — be the first to empty your hand',
    steps: [
      'Deal 8 cards to each player. Turn one card from the deck face up in the centre.',
      'A player discards a card of the same suit or rank as the open card (a joker matches any suit and can set a new suit).',
      'If you have no matching card, draw one from the deck. Play passes to the next player.',
      'If the deck runs out, reshuffle the discard pile into a new deck, leaving the top card on the table.',
    ],
    win: 'The first player to get rid of all cards becomes the Magister!',
  },
  learn_timed: {
    kicker: 'Solitaire “Four Worlds”',
    players: '1 player',
    steps: [
      'Shuffle the deck.',
      'Drawing one card at a time, sort every card into the four suits.',
      'Lay out each suit by rank from 2 to Ace.',
    ],
    win: 'If you finish within 5 minutes — you are the Magister!',
    play_title: 'Play Four Worlds online',
    play_blurb: 'Solve the whole deck in 5 minutes.',
  },
  learn_classic: {
    classic_title: 'Classic games',
    classic_body:
      'Magister cards are a classic 4-suit deck of 52 cards plus 2 jokers. As you get to know the cards, you can play classic card games such as:',
    games: ['Durak', 'I Doubt It', 'Thousand, and more'],
    omen_title: 'Divination cards',
    omen_body:
      'Each Magister card is a story, characters, and a moral. Ask the Magister a question, draw a card, and get a hint.',
    omen_fate: 'You can also discover your “Fate Card” by your date of birth.',
  },
  play_menu: {
    fate: {
      title: 'Fate Card',
      blurb: 'Find the card tied to your date of birth.',
    },
    ask: {
      title: 'Ask the Magister',
      blurb: 'Ask a question, draw a card, get a hint.',
    },
    mysteries: {
      title: 'The Four Worlds',
      blurb: 'Questions about every card — from the scene itself to its hidden meanings.',
    },
  },
  onboarding: {
    skip: 'Skip tutorial',
    cta_open_deck: 'Open the deck',
    cta_to_suits: 'Show the suits',
    cta_open_suit: 'Open this suit',
    cta_ranks_done: 'Continue to court cards',
    cta_courts_done: 'Continue',
    cta_play_four_worlds: 'Play The Four Worlds',
    cta_skip_four_worlds: 'Skip for now',
    cta_to_finale: 'Ready for the table',
    cta_rules: 'Magister rules',
    cta_online: 'Play online',
    suits_progress: 'Suits · {n} of 4',
    steps: {
      welcome: 'Welcome. This is your Magister deck — four worlds in fifty-four cards.',
      suits_intro: 'Suits are not symbols on the corner — they live in the picture. See how to read them.',
      suits_hearts: 'Tap the suit card to open the world of Hearts.',
      suits_diamonds: 'Now Diamonds — open this world.',
      suits_clubs: 'Clubs — tap to open.',
      suits_spades: 'Spades — the last world. Tap to open.',
      ranks: 'Tap a rank card, study the scene, and count the figures.',
      courts: 'Court cards are read by the lead character — tap a card to try.',
      four_worlds_choice: 'Optional: a deeper quiz on every card, or skip to the spread.',
      spread: 'Lay the deck out by suit and rank — the “Four Worlds” solitaire.',
      finale: 'Play Magister with friends online, or read the rules first.',
    },
  },
  lang_label: 'Language',
  site: 'Shop',
};

const ru: AppCopy = {
  meta_title: 'Magister — Играть',
  meta_description:
    'Колода Magister в руках: ключ, все 54 карты, правила игры Магистр и другие игры, онлайн и другие режимы.',
  boot_cue: 'Тасуем колоду…',
  welcome: 'Добро пожаловать в карты Магистр',
  welcome_lead: 'Четыре мира. Пятьдесят четыре истории. Один зал.',
  enter: 'Войти в зал',
  age_title: 'Вам уже есть 16 лет?',
  age_body: 'Magister — для игроков от 16 лет. Подтвердите возраст, чтобы войти в зал.',
  age_confirm: 'Мне есть 16+',
  age_deny: 'Мне нет 16',
  age_blocked: 'Возвращайтесь, когда вам исполнится 16.',
  hub_kicker: 'Ваша колода',
  footer_more: 'Узнать больше',
  cta_open: 'Открыть',
  cta_play: 'Играть',
  cta_start: 'Начать',
  cta_find: 'Узнать',
  cta_ask: 'Спросить',
  cta_soon: 'Скоро',
  cta_buy: 'Купить',
  prev: 'Назад',
  next_slide: 'Дальше',
  back: 'Назад',
  lock_title: 'Ещё закрыто',
  lock_body: 'Пройдите «Инициацию», чтобы открыть этот путь.',
  lock_cta: 'Играть в Инициацию',
  soon_title: 'Скоро',
  soon_body: 'Следующая игра готовится. Зал откроет её, когда всё будет готово.',
  online_title: 'Игра онлайн',
  online_blurb: 'Создайте стол, скиньте ссылку и играйте в Магистр вместе.',
  online_stub_title: 'Столы почти готовы',
  online_stub_body:
    'Скоро здесь можно будет создать комнату, отправить ссылку и сыграть в Магистр с другими. Пока эта дверь — обещание.',
  next_title: 'Следующая игра',
  next_blurb: 'Новый путь пока запечатан.',
  buy_title: 'Купить карты Магистр',
  buy_blurb: '54 картины. Четыре мира. В ваших руках.',
  buy_cta: 'Купить колоду',
  buy_back: 'В зал',
  nav_cards: 'Колода',
  nav_cards_blurb: 'Листайте все карты колоды.',
  deck_menu: {
    suits: 'Как определять масти',
    ranks: 'Как определять числовые номиналы',
    ranks_line1: 'Как определять',
    ranks_line2: 'числовые номиналы',
    courts: 'Как определять старшие карты',
    catalog: 'Навигатор по картам',
  },
  deck_topics_ranks_title: 'Числовые номиналы',
  deck_topics_courts_title: 'Старшие карты',
  deck_topics: {
    ranks_lead: 'Масть и номинал каждой карты зашифрованы в живописи.',
    ranks_numeric: 'Числовой номинал — это количество персонажей на карте. Пересчитай их, чтобы определить ранг.',
    ranks_jokers: 'Два джокера — особые карты. Их истории стоят особняком в колоде.',
    courts_lead: 'Туз, валет, дама и король нельзя свести только к подсчёту фигур.',
    courts_faces:
      'Их читают по сюжету и главному персонажу карты — по тому же принципу, что и в буклете в коробке.',
    box_note: 'Полный ключ к мастям и рангам — в буклете внутри коробки.',
  },
  deck_history: {
    title: 'История колоды',
    paragraphs: [
      'Карты Магистр были нарисованы Василием Почицким в период с 2017 по 2019 год. Оригинальный формат — 40 × 60 см, графика.',
      'Художник-авангардист и музыкант Почицкий Василий Васильевич родился в Речице в 1967 г. Решение посвятить свою жизнь искусству принял во время учёбы в Речицкой художественной школе.',
      'Работал на ткацкой фабрике «Красный Октябрь» в Речице, занимался самообразованием, изучал мировую художественную культуру.',
      'В 1986 г. начинает карьеру свободного художника — сначала на родине, затем в Москве, где увлёкся современным концептуальным искусством. Выставляется с московскими художниками в галерее «Марс»; серия его графических работ была продана на аукционе «Сотбис». В 1992 г. получил предложение о сотрудничестве с галереей «Вита-Нова».',
      'Организатор и участник ряда художественных и культурных акций. В их числе — фестиваль альтернативного кино «Неизвестный полёт Гагарина», где Почицкий выступает также как режиссёр фильма. С его участием прошли шоу «Галактическая мода»; ежегодные акции при поддержке Минского планетария, в том числе арт-фестиваль «Дети Циолковского» (с участием воспитанников школы-интерната для глухих); спектакль «Покорение космоса» театра «Бум-буки» под руководством С. Михалко и др.',
      'В 1999 г. состоялась первая персональная выставка Василия Почицкого «Гербарий доктора Кляйна»; в 2000 г. увидел свет проект «Магический глаз доктора Кляйна».',
      'В 2001 г. художник принял участие в Международной выставке современного искусства «Чёрный ветер — Белая земля» в штаб-квартире современного искусства ООН в Нью-Йорке, экспонировавшейся затем в Швейцарии, Японии и Ирландии. В 2002 г. Белпочта выпустила почтовый конверт с репродукцией картины «Погонщики улиток».',
      'Все его выставки продемонстрировали неординарность творческой личности мастера. Так, в 2007 г. в галерее «Подземка» открылась выставка «Гагарин жив», где кроме движущихся и неподвижных объектов, содержащих ту или иную отсылку к Ю. Гагарину, посетителей ожидали чудесные метаморфозы самого автора, исполняющего песни то в маске Фантомаса и Слона, то в очках и шлеме Лётчика.',
      'В 2009 г. фондом «Речицкое Возрождение» было представлено во Дворце Румянцевых и Паскевичей 37 работ. Среди них — серия гротескных композиций из области абсурда.',
      'Работы В. Почицкого находятся в частных коллекциях и музеях Беларуси, России, Франции, США, Ирландии и др.',
      'Журнал Rolling Stone (Россия) назвал его одним из лучших художников Беларуси.',
    ],
  },
  deck_intro: {
    title: 'МАГИСТР',
    paragraphs: [
      'Ты видишь карты. Но видишь ли ты то, что в них скрыто?',
      'В каждой карте — своя загадка. Масти и ранги не обозначены привычными символами — они спрятаны в изображениях.',
    ],
    signoff: 'Авторская колода Dr. Klein',
  },
  ranks_pile: {
    instruction_body:
      'Внимательно рассмотри карту. Количество персонажей на карте и есть номинал. Но иногда недостаточно видеть — надо знать и историю карты.',
    hint_zoom: 'Нажми на карту — полный экран',
    hint_loupe: 'Нажми и води — лупа',
    deck_aria: 'Колода для тренировки',
    quiz_prompt: 'Угадай номинал',
    next_card: 'Следующая карта',
    zoom_close: 'Закрыть полноэкранный вид',
    read_story: 'Читать полную историю карты',
    read_story_inline: 'читать дальше',
    fold_story: 'Свернуть',
    correct: ['Верно.', 'Да, этот номинал подходит.', 'Ты посчитал правильно.'],
    wrong: ['Не совсем — пересчитай.', 'Попробуем на следующей карте.', 'Присмотрись к фигурам.'],
  },
  courts_pile: {
    instruction_body:
      'Туз, валет, дама и король определяют по сюжету и главному персонажу карты.',
    choose_suit: 'Выберите масть',
    hint_zoom: 'Нажми на карту — полный экран',
    hint_loupe: 'Нажми и води — лупа',
    deck_aria: 'Колода для тренировки',
    quiz_prompt: 'Угадай номинал',
    next_card: 'Следующая карта',
    zoom_close: 'Закрыть полноэкранный вид',
    read_story: 'Читать полную историю карты',
    read_story_inline: 'читать дальше',
    fold_story: 'Свернуть',
    correct: ['Верно.', 'Да, этот номинал подходит.', 'Ты угадал правильно.'],
    wrong: ['Не совсем — смотри на сюжет.', 'Попробуем на следующей карте.', 'Кто главный на карте?'],
    rank_labels: { A: 'A', J: 'J', Q: 'Q', K: 'K' },
  },
  catalog_pile: {
    filter_suit: 'Масть',
    filter_rank: 'Номинал',
    hint_zoom: 'Нажми на карту — полный экран',
    hint_loupe: 'Нажми и води — лупа',
    read_story: 'Читать полную историю карты',
    read_story_inline: 'читать дальше',
    fold_story: 'Свернуть',
    prev_card: 'Предыдущая карта',
    next_card: 'Следующая карта',
    empty: 'Нет карт по этому фильтру.',
    wildcard_label: 'Джокеры и рубашка',
  },
  suit_worlds: [
    {
      id: 'hearts',
      symbol: '♥',
      title: 'Олимпийские боги',
      blurb:
        'Желание, превращения, пророчества и огонь. Червы — античные мифы, в которых смертные спорят с богами о судьбе.',
      image: '/cards/ace-hearts.webp',
    },
    {
      id: 'diamonds',
      symbol: '♦',
      title: 'Носители тайн',
      blurb:
        'Алхимики, гонцы и тайные ордена. Бубны — о тех, кто владеет знанием, которое не произносят вслух.',
      image: '/cards/ace-diamonds.webp',
    },
    {
      id: 'clubs',
      symbol: '♣',
      title: 'Тамплиеры',
      blurb:
        'Сталь крестовых походов, карты сокровищ и долгая тень ордена. Трефы — средневековая интрига от клятвы до легенды.',
      image: '/cards/ace-clubs.webp',
    },
    {
      id: 'spades',
      symbol: '♠',
      title: 'Знаменитости',
      blurb:
        'Мифы нашего времени. Знакомые всем лица становятся архетипами — пики о том, что происходит, когда публичная маска прирастает навсегда.',
      image: '/cards/ace-spades.webp',
    },
  ],
  hub_doors: {
    deck: {
      title: 'Карты Магистр',
      blurb: '',
      detail: [
        'Четыре мира, четыре масти зашифрованы в персонажах и историях.',
        'Стань Магистром, чтобы разгадать загадки колоды.',
      ],
      cta: 'Открыть',
    },
    learn: {
      title: 'Как играть',
      blurb: 'Правила игры Магистр и другие игры.',
      detail: [],
      cta: 'Играть и учиться',
    },
    online: {
      title: 'Магистр онлайн',
      blurb: 'Играй с друзьями или с ботами',
      detail: [],
      cta: 'Играть онлайн',
    },
    play: {
      title: 'Мистерии',
      blurb: 'Карта Судьбы, Вопрос Магистру, Четыре мира.',
      detail: [],
      cta: 'Выбрать игру',
    },
    lore: {
      title: 'История колоды',
      blurb: 'Узнай, как создавались карты Магистр',
      detail: [],
      cta: 'Исследовать',
    },
    buy: {
      title: 'Купить колоду',
      blurb: 'Первое издание карт уже в продаже',
      detail: [],
      cta: 'В магазин',
    },
  },
  learn_menu: {
    rules: {
      title: 'Игра «Магистр»',
      blurb: 'Правила карточной игры.',
    },
    classic: {
      title: 'Другие игры',
      blurb: 'Во что еще можно играть картами Магистр',
    },
    timed: {
      title: 'Игра «Четыре мира»',
      blurb: 'Разгадай всю колоду за 5 минут.',
    },
  },
  learn_rules: {
    kicker: 'ИГРА «МАГИСТР»',
    players: '2–6 игроков',
    goal: 'Цель — первым сбросить все карты',
    steps: [
      'Раздайте каждому по 8 карт. Одну карту из колоды откройте в центре стола.',
      'Игрок сбрасывает карту той же масти или ранга, что и открытая карта (джокер подходит к любой масти и может задать новую масть).',
      'Если подходящей карты нет — возьмите одну карту из колоды. Ход переходит к следующему игроку.',
      'Если колода закончилась — перетасуйте сброс, оставив верхнюю карту на столе.',
    ],
    win: 'Первый игрок, избавившийся от всех карт, становится Магистром!',
  },
  learn_timed: {
    kicker: 'Пасьянс «Четыре мира»',
    players: '1 игрок',
    steps: [
      'Перетасуйте колоду.',
      'Вытягивая по одной карте, разделите все карты на 4 масти.',
      'Разложите карты по номиналу от 2 до туза в каждой масти.',
    ],
    win: 'Если вы уложились в 5 минут — вы Магистр!',
    play_title: 'Играть в Четыре мира онлайн',
    play_blurb: 'Разгадай всю колоду за 5 минут.',
  },
  learn_classic: {
    classic_title: 'Классические игры',
    classic_body:
      'Карты Магистр это классическая 4-х мастная колода из 52 карт и 2 джокеров. По мере знакомства с картами вы вполне сможете играть в такие классические карточные игры как:',
    games: ['Дурак', 'Верю не верю', 'Тысяча и др.'],
    omen_title: 'Карты предсказаний',
    omen_body:
      'Каждая карта Магистр — это история, персонажи и мораль. Задайте вопрос Магистру, вытяните карту и получите подсказку.',
    omen_fate: 'Вы также можете узнать свою «Карту судьбы» по дате рождения.',
  },
  play_menu: {
    fate: {
      title: 'Карта Судьбы',
      blurb: 'Узнайте карту, связанную с датой рождения.',
    },
    ask: {
      title: 'Вопрос Магистру',
      blurb: 'Задайте вопрос, вытяните карту, получите подсказку.',
    },
    mysteries: {
      title: 'Четыре мира',
      blurb: 'Вопросы о каждой карте — от самого сюжета до скрытых смыслов.',
    },
  },
  onboarding: {
    skip: 'Пропустить обучение',
    cta_open_deck: 'Открыть колоду',
    cta_to_suits: 'Показать масти',
    cta_open_suit: 'Открыть масть',
    cta_ranks_done: 'К старшим картам',
    cta_courts_done: 'Дальше',
    cta_play_four_worlds: 'Играть в «Четыре мира»',
    cta_skip_four_worlds: 'Не сейчас',
    cta_to_finale: 'Готов к столу',
    cta_rules: 'Правила «Магистр»',
    cta_online: 'Играть онлайн',
    suits_progress: 'Масти · {n} из 4',
    steps: {
      welcome: 'Добро пожаловать. Это колода Магистр — четыре мира в пятидесяти четырёх картах.',
      suits_intro: 'Масти не в углу карты — они в сюжете. Посмотрите, как их узнавать.',
      suits_hearts: 'Нажмите на карту масти, чтобы открыть мир Червей.',
      suits_diamonds: 'Теперь Бубны — откройте этот мир.',
      suits_clubs: 'Трефы — нажмите, чтобы открыть.',
      suits_spades: 'Пики — последний мир. Нажмите, чтобы открыть.',
      ranks: 'Нажмите на карту номинала, присмотритесь к сцене и сосчитайте фигуры.',
      courts: 'Старшие карты читаются по главному герою — нажмите на карту.',
      four_worlds_choice: 'По желанию: квиз «Четыре мира» по всей колоде или сразу к раскладу.',
      spread: 'Разложите колоду по мастям и номиналам — пасьянс «Четыре мира».',
      finale: 'Играйте в Магистр онлайн с друзьями или сначала прочитайте правила.',
    },
  },
  lang_label: 'Язык',
  site: 'Магазин',
};

const be: AppCopy = {
  meta_title: 'Magister — Гуляць',
  meta_description:
    'Калода Magister у руках: ключ, усе 54 карты, правілы гульні Магістр і іншыя гульні, онлайн і інш.',
  boot_cue: 'Тасуем калоду…',
  welcome: 'Сардэчна запрашаем у карты Магістр',
  welcome_lead: 'Чатыры светы. Пяцьдзясят чатыры гісторыі. Адна зала.',
  enter: 'Увайсці ў залу',
  age_title: 'Вам ужо ёсць 16 гадоў?',
  age_body: 'Magister — для гульцоў ад 16 гадоў. Пацвердзіце ўзрост, каб увайсці ў залу.',
  age_confirm: 'Мне ёсць 16+',
  age_deny: 'Мне няма 16',
  age_blocked: 'Вярніцеся, калі вам споўніцца 16.',
  hub_kicker: 'Ваша калода',
  footer_more: 'Даведацца больш',
  cta_open: 'Адкрыць',
  cta_play: 'Гуляць',
  cta_start: 'Пачаць',
  cta_find: 'Даведацца',
  cta_ask: 'Спытаць',
  cta_soon: 'Хутка',
  cta_buy: 'Купіць',
  prev: 'Назад',
  next_slide: 'Далей',
  back: 'Назад',
  lock_title: 'Яшчэ закрыта',
  lock_body: 'Прайдзіце «Ініцыяцыю», каб адкрыць гэты шлях.',
  lock_cta: 'Гуляць у Ініцыяцыю',
  soon_title: 'Хутка',
  soon_body: 'Наступная гульня рыхтуецца. Зала адкрые яе, калі ўсё будзе гатова.',
  online_title: 'Гульня анлайн',
  online_blurb: 'Стварыце стол, дашліце спасылку і гуляйце ў Магістр разам.',
  online_stub_title: 'Сталы амаль гатовыя',
  online_stub_body:
    'Хутка тут можна будзе стварыць пакой, даслаць спасылку і згуляць у Магістр з іншымі. Пакуль гэтыя дзверы — абяцанне.',
  next_title: 'Наступная гульня',
  next_blurb: 'Новы шлях пакуль запячатаны.',
  buy_title: 'Фізічная калода',
  buy_blurb: '54 карціны. Чатыры светы. У вашых руках.',
  buy_cta: 'Купіць калоду',
  buy_back: 'У залу',
  nav_cards: 'Калода',
  nav_cards_blurb: 'Гартайце ўсе карты калоды.',
  deck_menu: {
    suits: 'Як вызначаць масті',
    ranks: 'Як вызначаць лічбавыя валанты',
    ranks_line1: 'Як вызначаць',
    ranks_line2: 'лічбавыя валанты',
    courts: 'Як вызначаць старэйшыя карты',
    catalog: 'Навігатар па картах',
  },
  deck_topics_ranks_title: 'Лічбавыя валанты',
  deck_topics_courts_title: 'Старэйшыя карты',
  deck_topics: {
    ranks_lead: 'Масть і валант кожнай карты зашыфраваны ў жывапісе.',
    ranks_numeric: 'Лічбавы валант — гэта колькасць персанажаў на карце. Пералічы іх, каб вызначыць ранг.',
    ranks_jokers: 'Два джокеры — асаблівыя карты. Іх гісторыі стаяць асобна ў калодзе.',
    courts_lead: 'Туз, валет, дама і кароль нельга звесці толькі да падліку фігур.',
    courts_faces:
      'Іх чытаюць па сюжэце і галоўным персанажам карты — па тым жа прынцыпе, што і ў буклете ў скрыні.',
    box_note: 'Поўны ключ да мастей і рангаў — у буклете ўнутры скрыні.',
  },
  deck_history: {
    title: 'Гісторыя калоды',
    paragraphs: [
      'Карты Магістр намаляваў Васіль Пачыцкі ў 2017–2019 гадах. Арыгінальны фармат — 40 × 60 см, графіка.',
      'Мастак-авангардыст і музыка Пачыцкі Васіль Васільевіч нарадзіўся ў Рэчыцы ў 1967 г. Рашэнне прысвяціць жыццё мастацтву прыняў падчас вучобы ў Рэчыцкай мастацкай школе.',
      'Працаваў на ткацкай фабрыцы «Чырвоны Кастрычнік» у Рэчыцы, займаўся самаадукацыяй, вывучаў сусветную мастацкую культуру.',
      'У 1986 г. пачынае кар’еру свабоднага мастака — спачатку на радзіме, потым у Маскве, дзе захапіўся сучасным канцэптуальным мастацтвам. Выстаўляецца з маскоўскімі мастакамі ў галерэі «Марс»; серыя яго графічных прац была прададзена на аўкцыёне «Сотбіс». У 1992 г. атрымаў прапанову пра супрацоўніцтва з галерэяй «Віта-Нова».',
      'Арганізатар і ўдзельнік шэрагу мастацкіх і культурных акцый. Сярод іх — фестываль альтэрнатыўнага кіно «Невядомы палёт Гагарына», дзе Пачыцкі выступае таксама як рэжысёр фільма. З яго ўдзелам прайшлі шоу «Галактычная мода»; штогадовыя акцыі пры падтрымцы Мінскага планетарыя, у тым ліку арт-фестываль «Дзеці Цыялкоўскага»; спектакль «Заваёва космасу» тэатра «Бум-букі» пад кіраўніцтвам С. Міхалко і інш.',
      'У 1999 г. адбылася першая персанальная выстава Васіля Пачыцкага «Гербарый доктара Кляйна»; у 2000 г. з’явіўся праект «Магічны вока доктара Кляйна».',
      'У 2001 г. мастак узяў удзел у Міжнароднай выставе сучаснага мастацтва «Чорны вецер — Белая зямля» ў штаб-кватэры сучаснага мастацтва ААН у Нью-Ёрку, якая потым экспанавалася ў Швейцарыі, Японіі і Ірландыі. У 2002 г. Белпошта выпусьціла паштовы канверт з рэпрадукцыяй карціны «Пагоншчыкі слімакоў».',
      'Усе яго выставы прадэманстравалі неардынарнасць творчай асобы майстра. Так, у 2007 г. у галерэі «Падземка» адкрылася выстава «Гагарын жывы», дзе акрамя рухомых і нерухомых аб’ектаў з адсылкамі да Ю. Гагарына наведвальнікаў чакалі цудоўныя метамарфозы самога аўтара.',
      'У 2009 г. фонд «Рэчыцкае Адраджэнне» прадставіў у Палацы Румянцавых і Паскевічаў 37 прац, сярод іх — серыя гратэскных кампазіцый з вобласці абсурду.',
      'Працы В. Пачыцкага знаходзяцца ў прыватных калекцыях і музеях Беларусі, Расіі, Францыі, ЗША, Ірландыі і інш.',
      'Часопіс Rolling Stone (Расія) назваў яго адным з лепшых мастакоў Беларусі.',
    ],
  },
  deck_intro: {
    title: 'МАГІСТР',
    paragraphs: [
      'Ты бачыш карты. Але ці бачыш ты тое, што схавана ў іх?',
      'У кожнай карце — свая загадка. Масті і рангі не абазначаны звычайнымі сімваламі — яны схаваны ў выявах.',
    ],
    signoff: 'Аўтарская калода Dr. Klein',
  },
  ranks_pile: {
    instruction_body:
      'Уважліва разгледзь карту. Колькасць персанажаў на карце — гэта і ёсць валант. Але часам аднаго выгляду мала — трэба ведаць і гісторыю карты.',
    hint_zoom: 'Націсні на карту — поўны экран',
    hint_loupe: 'Націсні і вядзі — лупа',
    deck_aria: 'Калода для трэніроўкі',
    quiz_prompt: 'Згадай валант',
    next_card: 'Наступная карта',
    zoom_close: 'Закрыць поўнаэкранны выгляд',
    read_story: 'Чытаць поўную гісторыю карты',
    read_story_inline: 'чытаць далей',
    fold_story: 'Згарнуць',
    correct: ['Верна.', 'Так, гэты валант падыходзіць.', 'Ты пасочыў правільна.'],
    wrong: ['Не зусім — пералічы яшчэ раз.', 'Спробуем на наступнай карце.', 'Прыглядзіся да фігур.'],
  },
  courts_pile: {
    instruction_body:
      'Туз, валет, дама і кароль вызначаюцца па сюжэце і галоўным персанажу карты.',
    choose_suit: 'Абярыце масть',
    hint_zoom: 'Націсні на карту — поўны экран',
    hint_loupe: 'Націсні і вядзі — лупа',
    deck_aria: 'Калода для трэніроўкі',
    quiz_prompt: 'Згадай валант',
    next_card: 'Наступная карта',
    zoom_close: 'Закрыць поўнаэкранны выгляд',
    read_story: 'Чытаць поўную гісторыю карты',
    read_story_inline: 'чытаць далей',
    fold_story: 'Згарнуць',
    correct: ['Верна.', 'Так, гэты валант падыходзіць.', 'Ты згадаў правільна.'],
    wrong: ['Не зусім — глядзі на сюжэт.', 'Спробуем на наступнай карце.', 'Хто галоўны на карце?'],
    rank_labels: { A: 'A', J: 'J', Q: 'Q', K: 'K' },
  },
  catalog_pile: {
    filter_suit: 'Масть',
    filter_rank: 'Валант',
    hint_zoom: 'Націсні на карту — поўны экран',
    hint_loupe: 'Націсні і вядзі — лупа',
    read_story: 'Чытаць поўную гісторыю карты',
    read_story_inline: 'чытаць далей',
    fold_story: 'Згарнуць',
    prev_card: 'Папярэдняя карта',
    next_card: 'Наступная карта',
    empty: 'Няма карт па гэтым фільтры.',
    wildcard_label: 'Джокеры і рубашка',
  },
  suit_worlds: [
    {
      id: 'hearts',
      symbol: '♥',
      title: 'Алімпійскія багі',
      blurb:
        'Жаданне, ператварэнні, прароцтвы і агонь. Чырвы — антычныя міфы, у якіх смяротныя спрачаюцца з багамі пра лёс.',
      image: '/cards/ace-hearts.webp',
    },
    {
      id: 'diamonds',
      symbol: '♦',
      title: 'Носьбіты таямніц',
      blurb:
        'Алхімікі, ганцы і таемныя ордэны. Бубны — пра тых, хто валодае веданнем, якое не вымаўляюць услых.',
      image: '/cards/ace-diamonds.webp',
    },
    {
      id: 'clubs',
      symbol: '♣',
      title: 'Тампліеры',
      blurb:
        'Сталь крыжовых паходаў, карты скарбаў і доўгі цень ордэна. Трэфы — сярэднявечная інтрыга ад клятвы да легенды.',
      image: '/cards/ace-clubs.webp',
    },
    {
      id: 'spades',
      symbol: '♠',
      title: 'Знакамітасці',
      blurb:
        'Міфы нашага часу. Знаёмыя ўсім твары становяцца архетыпамі — пікі пра тое, што адбываецца, калі публічная маска прырастае назаўжды.',
      image: '/cards/ace-spades.webp',
    },
  ],
  hub_doors: {
    deck: {
      title: 'Калода',
      blurb: 'Масті, валанты, старэйшыя карты і каталог усіх 54.',
      detail: [],
      cta: 'Адкрыць',
    },
    learn: {
      title: 'Як гуляць',
      blurb: 'Правілы гульні Магістр і іншыя гульні.',
      detail: [],
      cta: 'Гуляць і вучыцца',
    },
    online: {
      title: 'Магістр онлайн',
      blurb: 'Ствары стол, дашлі спасылку — гуляйце разам.',
      detail: [],
      cta: 'Гуляць анлайн',
    },
    play: {
      title: 'Містэрыі',
      blurb: 'Карта Лёсу, Пытанне Магістру, Чатыры светы.',
      detail: [],
      cta: 'Абраць гульню',
    },
    lore: {
      title: 'Пра карты',
      blurb: 'Чатыры светы і гісторыі за карцінамі.',
      detail: [],
      cta: 'Даследваць',
    },
    buy: {
      title: 'Купіць калоду',
      blurb: 'XL або стандарт — сабе або ў падарунак.',
      detail: [],
      cta: 'У краму',
    },
  },
  learn_menu: {
    rules: {
      title: 'Гульня «Магістр»',
      blurb: 'Правілы картачнай гульні.',
    },
    classic: {
      title: 'Іншыя гульні',
      blurb: 'У што яшчэ можна гуляць картамі Магістр',
    },
    timed: {
      title: 'Гульня «Чатыры светы»',
      blurb: 'Разгадай усю калоду за 5 хвілін.',
    },
  },
  learn_rules: {
    kicker: 'ГУЛЯ «МАГІСТР»',
    players: '2–6 гульцоў',
    goal: 'Мэта — першым скінуць усе карты',
    steps: [
      'Раздайце кожнаму па 8 карт. Адну карту з калоды адкрыйце ў цэнтры стала.',
      'Гулец скідае карту той жа масці або рангу, што і адкрытая карта (джокер падыходзіць да любой масці і можа задаць новую масць).',
      'Калі падыходнай карты няма — возьмеце адну карту з калоды. Ход пераходзіць да наступнага гульца.',
      'Калі калода скончылася — ператасуйце скід, пакінуўшы верхнюю карту на стале.',
    ],
    win: 'Першы гулец, які пазбавіўся ўсіх карт, становіцца Магістрам!',
  },
  learn_timed: {
    kicker: 'Пасьянс «Чатыры светы»',
    players: '1 гулец',
    steps: [
      'Ператасуйце калоду.',
      'Выцягваючы па адной карце, падзеліце ўсе карты на 4 масці.',
      'Разлажыце карты па намінале ад 2 да туза ў кожнай масці.',
    ],
    win: 'Калі вы ўклаліся ў 5 хвілін — вы Магістр!',
    play_title: 'Гуляць у Чатыры светы анлайн',
    play_blurb: 'Разгадай усю калоду за 5 хвілін.',
  },
  learn_classic: {
    classic_title: 'Класічныя гульні',
    classic_body:
      'Карты Магістр — гэта класічная 4-масцевая калода з 52 карт і 2 джокераў. Па меры знаёмства з картамі вы цалкам зможаце гуляць у такія класічныя картачныя гульні як:',
    games: ['Дурак', 'Веру не веру', 'Тысяча і інш.'],
    omen_title: 'Карты прадказанняў',
    omen_body:
      'Кожная карта Магістр — гэта гісторыя, персанажы і мараль. Задайце пытанне Магістру, выцягніце карту і атрымайце падказку.',
    omen_fate: 'Вы таксама можаце даведацца сваю «Карту лёсу» па даце нараджэння.',
  },
  play_menu: {
    fate: {
      title: 'Карта Лёсу',
      blurb: 'Даведайцеся карту, звязаную з датай нараджэння.',
    },
    ask: {
      title: 'Пытанне Магістру',
      blurb: 'Задайце пытанне, выцягніце карту, атрымайце падказку.',
    },
    mysteries: {
      title: 'Чатыры светы',
      blurb: 'Пытанні пра кожную карту — ад самога сюжэта да схаваных сэнсаў.',
    },
  },
  onboarding: {
    skip: 'Прапусціць навучанне',
    cta_open_deck: 'Адкрыць калоду',
    cta_to_suits: 'Паказаць масті',
    cta_open_suit: 'Адкрыць маску',
    cta_ranks_done: 'Да старшых карт',
    cta_courts_done: 'Далей',
    cta_play_four_worlds: 'Гуляць у «Чатыры светы»',
    cta_skip_four_worlds: 'Не зараз',
    cta_to_finale: 'Гатовы да стала',
    cta_rules: 'Правілы «Магістр»',
    cta_online: 'Гуляць онлайн',
    suits_progress: 'Масті · {n} з 4',
    steps: {
      welcome: 'Сардэчна запрашаем. Гэта калода Магістр — чатыры светы ў пяцідзясяці чатырох картах.',
      suits_intro: 'Масті не ў кутку карты — яны ў сюжэце. Паглядзіце, як іх пазнаваць.',
      suits_hearts: 'Націсніце на карту маски, каб адкрыць свет Чырвоў.',
      suits_diamonds: 'Цяпер Бубны — адкрыйце гэты свет.',
      suits_clubs: 'Крыжы — націсніце, каб адкрыць.',
      suits_spades: 'Пікі — апошні свет. Націсніце, каб адкрыць.',
      ranks: 'Націсніце на карту наміналу, прыглядзіцеся да сцэны і падаліце фігуры.',
      courts: 'Старэйшыя карты чытаюцца па галоўным героі — націсніце на карту.',
      four_worlds_choice: 'За жаданнем: квіз «Чатыры светы» ці одразу да раскладу.',
      spread: 'Разлагодзіце калоду па мастях і наміналах — пасьянс «Чатыры светы».',
      finale: 'Гуляйце ў Магістр онлайн з сябрамі або спачатку прачытайце правілы.',
    },
  },
  lang_label: 'Мова',
  site: 'Крама',
};

const zh: AppCopy = {
  meta_title: 'Magister — 游玩',
  meta_description: '手中的 Magister 牌组：解读指南、54 张牌、Magister 规则与其他玩法、在线对局及更多。',
  boot_cue: '正在洗牌…',
  welcome: '欢迎来到 Magister 卡牌',
  welcome_lead: '四个世界。五十四个故事。一座厅堂。',
  enter: '进入厅堂',
  age_title: '你已满 16 岁吗？',
  age_body: 'Magister 面向 16 岁及以上玩家。请确认年龄后再进入厅堂。',
  age_confirm: '我已满 16+',
  age_deny: '我未满 16',
  age_blocked: '满 16 岁后再来吧。',
  hub_kicker: '你的牌组',
  footer_more: '了解更多',
  cta_open: '打开',
  cta_play: '游玩',
  cta_start: '开始',
  cta_find: '发现',
  cta_ask: '询问',
  cta_soon: '即将',
  cta_buy: '购买',
  prev: '上一张',
  next_slide: '下一张',
  back: '返回',
  lock_title: '尚未开启',
  lock_body: '完成「入门」以开启此路。',
  lock_cta: '游玩入门',
  soon_title: '即将到来',
  soon_body: '下一款游戏正在筹备。厅堂会在准备就绪时打开它。',
  online_title: '在线对局',
  online_blurb: '创建牌桌、分享链接，一起游玩 Magister。',
  online_stub_title: '牌桌即将就绪',
  online_stub_body: '很快你可以创建房间、发送链接，与他人游玩 Magister。此刻这扇门是一份承诺。',
  next_title: '下一款游戏',
  next_blurb: '新的道路暂时封印。',
  buy_title: '实体牌组',
  buy_blurb: '54 幅画。四个世界。握在手中。',
  buy_cta: '购买牌组',
  buy_back: '返回厅堂',
  nav_cards: '牌组',
  nav_cards_blurb: '浏览牌组每一张牌。',
  deck_menu: {
    suits: '如何辨认花色',
    ranks: '如何辨认数字点数',
    ranks_line1: '如何辨认',
    ranks_line2: '数字点数',
    courts: '如何辨认人头牌',
    catalog: '卡牌导航',
  },
  deck_topics_ranks_title: '数字点数',
  deck_topics_courts_title: '人头牌',
  deck_topics: {
    ranks_lead: '每张画的画面里藏着花色与点数。',
    ranks_numeric: '数字牌看画面中有几个人物，数清楚即可得出点数。',
    ranks_jokers: '两张小丑是特殊牌，各自独立的故事。',
    courts_lead: 'A、J、Q、K 不能单靠数人物来断定。',
    courts_faces: '根据场景与主要人物来读——与盒内小册子的逻辑相同。',
    box_note: '完整的花色与点数指南在盒内小册子中。',
  },
  deck_history: {
    title: '牌组故事',
    paragraphs: [
      'Magister 牌由瓦西里·波奇茨基在 2017 至 2019 年间绘制。原作尺寸为 40 × 60 厘米，版画/图形作品。',
      '先锋派艺术家与音乐家瓦西里·瓦西里耶维奇·波奇茨基 1967 年生于列奇察。在列奇察美术学校求学期间，他决定将一生献给艺术。',
      '他曾在列奇察的「红色十月」织布厂工作，同时自学，研习世界艺术文化。',
      '1986 年起开始自由艺术家生涯——先在故乡，后到莫斯科，并沉浸于当代观念艺术。他与莫斯科艺术家在「火星」画廊展出；一系列图形作品曾在著名的苏富比拍卖行售出。1992 年收到与「Vita-Nova」画廊合作的邀请。',
      '他组织并参与多项艺术与文化活动，包括另类电影节「加加林的未知飞行」（波奇茨基亦担任导演）。还有「银河时尚」秀；明斯克天文馆支持的年度活动，包括艺术节「齐奥尔科夫斯基的孩子们」；以及 S. 米哈尔科领导的「Boom-Buki」剧团演出「征服太空」等。',
      '1999 年举办首个个展「克莱因医生的标本集」；2000 年推出项目「克莱因医生的魔法之眼」。',
      '2001 年参加在纽约联合国当代艺术总部举办的国际当代艺术展「黑风——白地」，随后巡展至瑞士、日本与爱尔兰。2002 年白俄罗斯邮政发行印有画作《赶蜗牛的人》的信封。',
      '他的展览一再展现出独特的创作个性。2007 年「地下」画廊举办「加加林还活着」：除了指向尤里·加加林的动静态物件外，观众还遇见艺术家本人奇妙的变形——戴着方托马斯面具、大象面具，或飞行员眼镜与头盔演唱。',
      '2009 年「列奇察复兴」基金会在鲁缅采夫—帕斯凯维奇宫展出 37 件作品，其中包括一系列荒诞风格的怪诞构图。',
      '波奇茨基的作品藏于白俄罗斯、俄罗斯、法国、美国、爱尔兰等地的私人收藏与博物馆。',
      '《滚石》杂志（俄罗斯）称他为白俄罗斯最优秀的艺术家之一。',
    ],
  },
  deck_intro: {
    title: 'MAGISTER',
    paragraphs: [
      '你看见卡牌。但你是否看见其中隐藏的东西？',
      '每一张牌都有自己的谜。花色与点数没有用惯常的符号标出——它们藏在画面里。',
    ],
    signoff: 'Dr. Klein 亲笔牌组',
  },
  ranks_pile: {
    instruction_body:
      '请仔细看牌。画面中人物的数量就是点数。但有时光看画面不够——还需要了解这张牌的故事。',
    hint_zoom: '点击牌面全屏查看',
    hint_loupe: '按住并拖动 — 放大镜',
    deck_aria: '练习牌堆',
    quiz_prompt: '猜点数',
    next_card: '下一张牌',
    zoom_close: '关闭全屏查看',
    read_story: '阅读这张牌的完整故事',
    read_story_inline: '阅读更多',
    fold_story: '收起',
    correct: ['正确。', '是的，这个点数对。', '你数对了。'],
    wrong: ['还不太对——再数一次。', '下一张再试。', '请更仔细地看人物。'],
  },
  courts_pile: {
    instruction_body: 'A、J、Q、K 要根据牌面的故事与主要人物来断定。',
    choose_suit: '选择花色',
    hint_zoom: '点击牌面全屏查看',
    hint_loupe: '按住并拖动 — 放大镜',
    deck_aria: '人头牌练习牌堆',
    quiz_prompt: '猜点数',
    next_card: '下一张牌',
    zoom_close: '关闭全屏查看',
    read_story: '阅读这张牌的完整故事',
    read_story_inline: '阅读更多',
    fold_story: '收起',
    correct: ['正确。', '是的，这个点数对。', '你猜对了。'],
    wrong: ['还不太对——看故事。', '下一张再试。', '谁是画面的主角？'],
    rank_labels: { A: 'A', J: 'J', Q: 'Q', K: 'K' },
  },
  catalog_pile: {
    filter_suit: '花色',
    filter_rank: '点数',
    hint_zoom: '点击牌面全屏查看',
    hint_loupe: '按住并拖动 — 放大镜',
    read_story: '阅读这张牌的完整故事',
    read_story_inline: '阅读更多',
    fold_story: '收起',
    prev_card: '上一张牌',
    next_card: '下一张牌',
    empty: '没有符合筛选的牌。',
    wildcard_label: '小丑牌与牌背',
  },
  suit_worlds: [
    {
      id: 'hearts',
      symbol: '♥',
      title: '奥林匹斯诸神',
      blurb: '欲望、变形、预言与火焰。红心是古代神话：凡人与众神争夺命运。',
      image: '/cards/ace-hearts.webp',
    },
    {
      id: 'diamonds',
      symbol: '♦',
      title: '秘密承载者',
      blurb: '炼金术士、信使与秘密结社。方块属于那些掌握着不可言说之知识的人。',
      image: '/cards/ace-diamonds.webp',
    },
    {
      id: 'clubs',
      symbol: '♣',
      title: '圣殿骑士',
      blurb: '十字军的钢铁、藏宝图与骑士团漫长的阴影。梅花承载着从誓言到传说的中世纪阴谋。',
      image: '/cards/ace-clubs.webp',
    },
    {
      id: 'spades',
      symbol: '♠',
      title: '名流',
      blurb: '我们这个时代的神话。人人熟悉的面孔化为原型：黑桃追问，当公众面具再也摘不下时会怎样。',
      image: '/cards/ace-spades.webp',
    },
  ],
  hub_doors: {
    deck: {
      title: '牌组',
      blurb: '花色、点数、人头牌与全部 54 张图鉴。',
      detail: [],
      cta: '打开',
    },
    learn: {
      title: '如何游玩',
      blurb: 'Magister 规则与其他玩法。',
      detail: [],
      cta: '游玩并学习',
    },
    online: {
      title: 'Magister 在线',
      blurb: '创建牌桌、分享链接，一起对战。',
      detail: [],
      cta: '在线游玩',
    },
    play: {
      title: '奥秘',
      blurb: '命运牌、问 Magister、四个世界。',
      detail: [],
      cta: '选择玩法',
    },
    lore: {
      title: '关于卡牌',
      blurb: '四个世界与画作背后的故事。',
      detail: [],
      cta: '探索',
    },
    buy: {
      title: '购买牌组',
      blurb: 'XL 或标准版——自用或送礼。',
      detail: [],
      cta: '前往商店',
    },
  },
  learn_menu: {
    rules: {
      title: '游戏「Magister」',
      blurb: '纸牌游戏规则。',
    },
    classic: {
      title: '其他游戏',
      blurb: 'Magister 牌还能怎么玩',
    },
    timed: {
      title: '游戏「四世界」',
      blurb: '5 分钟内解开整副牌。',
    },
  },
  learn_rules: {
    kicker: '游戏「MAGISTER」',
    players: '2–6 人',
    goal: '目标——最先清空手牌',
    steps: [
      '每人发 8 张牌。从牌堆翻开一张放到桌面中央。',
      '出与明牌同花色或同点数的牌（王牌可配任意花色，并指定新花色）。',
      '若没有合适的牌——从牌堆摸一张。轮到下一位玩家。',
      '牌堆用尽后——洗弃牌堆成新牌堆，桌面顶牌保留。',
    ],
    win: '最先出完所有牌的玩家成为 Magister！',
  },
  learn_timed: {
    kicker: '接龙「四世界」',
    players: '1 人',
    steps: [
      '洗牌。',
      '一次抽一张，把所有牌分成四种花色。',
      '每一种花色按点数从 2 排到 A。',
    ],
    win: '若在 5 分钟内完成——你就是 Magister！',
    play_title: '在线玩四世界',
    play_blurb: '5 分钟内解开整副牌。',
  },
  learn_classic: {
    classic_title: '经典游戏',
    classic_body:
      'Magister 牌是一副经典四花色牌组：52 张牌加 2 张王牌。熟悉这些牌之后，你完全可以用来玩这些经典纸牌游戏：',
    games: ['杜拉克', '我怀疑', '千分等'],
    omen_title: '预测卡牌',
    omen_body:
      '每张 Magister 牌都是一段故事、人物与寓意。向 Magister 提问，抽出一张牌，即可得到提示。',
    omen_fate: '你也可以按出生日期得知自己的「命运牌」。',
  },
  play_menu: {
    fate: {
      title: '命运牌',
      blurb: '按出生日期找到属于你的牌。',
    },
    ask: {
      title: '问 Magister',
      blurb: '提出问题，抽一张牌，得到提示。',
    },
    mysteries: {
      title: '四个世界',
      blurb: '关于每一张牌的问题——从画面本身到隐藏的含义。',
    },
  },
  onboarding: {
    skip: '跳过教程',
    cta_open_deck: '打开牌组',
    cta_to_suits: '认识花色',
    cta_open_suit: '打开这一花色',
    cta_ranks_done: '继续看人牌',
    cta_courts_done: '继续',
    cta_play_four_worlds: '玩「四个世界」',
    cta_skip_four_worlds: '暂时跳过',
    cta_to_finale: '准备上桌',
    cta_rules: 'Magister 规则',
    cta_online: '在线玩',
    suits_progress: '花色 · {n} / 4',
    steps: {
      welcome: '欢迎。这是 Magister 牌组——五十四张牌里的四个世界。',
      suits_intro: '花色不在牌角——在画面里。看看如何辨认。',
      suits_hearts: '点这张花色牌，打开红心世界。',
      suits_diamonds: '方块——打开这个世界。',
      suits_clubs: '梅花——点开。',
      suits_spades: '黑桃——最后一个世界，点开。',
      ranks: '点一张点数牌，细看画面并数人物。',
      courts: '人头牌看主角——点一张试试。',
      four_worlds_choice: '可选：更深的「四个世界」问答，或直接去摊牌。',
      spread: '按花色与点数理牌——「四个世界」pas。',
      finale: '在线与朋友玩 Magister，或先看规则。',
    },
  },
  lang_label: '语言',
  site: '商店',
};

export const appCopy: Record<Lang, AppCopy> = { en, ru, be, zh };
