// ─── Types ───────────────────────────────────────────────────────────────────

export interface LetterItem {
  id: string;
  display: string;
  soundName: string;       // שם הצליל לאפשרויות ה-multiple choice
  level: 'naming' | 'recognition';
  distractors: string[];   // 2 מסיחים (צלילי אותיות דומות)
}

export interface CombinationItem {
  id: string;
  display: string;
  sound: string;           // הצליל הנכון (לaudio hint)
  distractors: string[];   // 3 מסיחים — צרופים עם תנועות דומות
}

export interface CombinationBoard {
  boardIndex: number;      // 0-based
  label: string;
  vowelGroup: string;
  items: CombinationItem[];
}

export interface NonsenseWordItem {
  id: string;
  display: string;
}

export interface NonsenseWordBoard {
  boardIndex: number;
  label: string;
  description: string;
  items: NonsenseWordItem[];
}

// ─── Board 1: אותיות בסדר האלפבית (מורה מסמנת — שיום) ───────────────────────

export const LETTERS_BOARD_1: LetterItem[] = [
  { id: 'alef',      display: 'א',  soundName: 'אלף',   level: 'naming', distractors: ['עין', 'צדי'] },
  { id: 'bet',       display: 'בּ', soundName: 'בית',   level: 'naming', distractors: ['כף', 'פה'] },
  { id: 'vet',       display: 'ב',  soundName: 'בית',   level: 'naming', distractors: ['כף', 'פה'] },
  { id: 'gimel',     display: 'ג',  soundName: 'גימל',  level: 'naming', distractors: ['נון', 'זין'] },
  { id: 'dalet',     display: 'ד',  soundName: 'דלת',   level: 'naming', distractors: ['ריש', 'הה'] },
  { id: 'he',        display: 'ה',  soundName: 'הה',    level: 'naming', distractors: ['דלת', 'חית'] },
  { id: 'vav',       display: 'ו',  soundName: 'וו',    level: 'naming', distractors: ['יוד', 'נון סופית'] },
  { id: 'zayin',     display: 'ז',  soundName: 'זין',   level: 'naming', distractors: ['גימל', 'נון'] },
  { id: 'chet',      display: 'ח',  soundName: 'חית',   level: 'naming', distractors: ['הה', 'כף'] },
  { id: 'tet',       display: 'ט',  soundName: 'טית',   level: 'naming', distractors: ['תו', 'מם'] },
  { id: 'yod',       display: 'י',  soundName: 'יוד',   level: 'naming', distractors: ['וו', 'נון'] },
  { id: 'kaf',       display: 'כּ', soundName: 'כף',    level: 'naming', distractors: ['בית', 'פה'] },
  { id: 'khaf',      display: 'כ',  soundName: 'כף',    level: 'naming', distractors: ['חית', 'הה'] },
  { id: 'khaf_sofit',display: 'ך',  soundName: 'כף סופית', level: 'naming', distractors: ['נון סופית', 'וו'] },
  { id: 'lamed',     display: 'ל',  soundName: 'למד',   level: 'naming', distractors: ['כף', 'ריש'] },
  { id: 'mem',       display: 'מ',  soundName: 'מם',    level: 'naming', distractors: ['נון', 'טית'] },
  { id: 'mem_sofit', display: 'ם',  soundName: 'מם סופית', level: 'naming', distractors: ['סמך', 'מם'] },
  { id: 'nun',       display: 'נ',  soundName: 'נון',   level: 'naming', distractors: ['גימל', 'זין'] },
  { id: 'nun_sofit', display: 'ן',  soundName: 'נון סופית', level: 'naming', distractors: ['וו', 'ריש'] },
  { id: 'samech',    display: 'ס',  soundName: 'סמך',   level: 'naming', distractors: ['מם סופית', 'עין'] },
  { id: 'ayin',      display: 'ע',  soundName: 'עין',   level: 'naming', distractors: ['אלף', 'צדי'] },
  { id: 'pe',        display: 'פּ', soundName: 'פה',    level: 'naming', distractors: ['בית', 'כף'] },
  { id: 'fe',        display: 'פ',  soundName: 'פה',    level: 'naming', distractors: ['כף', 'חית'] },
  { id: 'fe_sofit',  display: 'ף',  soundName: 'פה סופית', level: 'naming', distractors: ['כף סופית', 'ריש'] },
  { id: 'tsadi',     display: 'צ',  soundName: 'צדי',   level: 'naming', distractors: ['עין', 'אלף'] },
  { id: 'tsadi_sofit',display: 'ץ', soundName: 'צדי סופית', level: 'naming', distractors: ['פה סופית', 'זין'] },
  { id: 'kuf',       display: 'ק',  soundName: 'קוף',   level: 'naming', distractors: ['כף', 'ריש'] },
  { id: 'resh',      display: 'ר',  soundName: 'ריש',   level: 'naming', distractors: ['דלת', 'וו'] },
  { id: 'shin',      display: 'שׁ', soundName: 'שין',   level: 'naming', distractors: ['שין', 'סמך'] },
  { id: 'sin',       display: 'שׂ', soundName: 'שין שמאלית', level: 'naming', distractors: ['שין', 'סמך'] },
  { id: 'tav',       display: 'ת',  soundName: 'תו',    level: 'naming', distractors: ['טית', 'דלת'] },
];

// ─── Board 2: אותיות מבולגן (תלמיד בוחר — זיהוי) ────────────────────────────

export const LETTERS_BOARD_2: LetterItem[] = [
  { id: 'shin_b2',       display: 'שׁ', soundName: 'שׁ',  level: 'recognition', distractors: ['שׂ', 'ס'] },
  { id: 'vav_b2',        display: 'ו',  soundName: 'ו',   level: 'recognition', distractors: ['י', 'ן'] },
  { id: 'zayin_b2',      display: 'ז',  soundName: 'ז',   level: 'recognition', distractors: ['ג', 'נ'] },
  { id: 'chet_b2',       display: 'ח',  soundName: 'ח',   level: 'recognition', distractors: ['ה', 'כ'] },
  { id: 'kuf_b2',        display: 'ק',  soundName: 'ק',   level: 'recognition', distractors: ['כּ', 'ר'] },
  { id: 'gimel_b2',      display: 'ג',  soundName: 'ג',   level: 'recognition', distractors: ['נ', 'ז'] },
  { id: 'pe_b2',         display: 'פּ', soundName: 'פּ',  level: 'recognition', distractors: ['בּ', 'כּ'] },
  { id: 'fe_sofit_b2',   display: 'ף',  soundName: 'ף',   level: 'recognition', distractors: ['כ', 'ך'] },
  { id: 'vav2_b2',       display: 'ו',  soundName: 'ו',   level: 'recognition', distractors: ['י', 'ן'] },
  { id: 'lamed_b2',      display: 'ל',  soundName: 'ל',   level: 'recognition', distractors: ['כ', 'ר'] },
  { id: 'tet_b2',        display: 'ט',  soundName: 'ט',   level: 'recognition', distractors: ['ת', 'מ'] },
  { id: 'tsadi_b2',      display: 'צ',  soundName: 'צ',   level: 'recognition', distractors: ['ע', 'א'] },
  { id: 'samech_b2',     display: 'ס',  soundName: 'ס',   level: 'recognition', distractors: ['מ', 'ע'] },
  { id: 'alef_b2',       display: 'א',  soundName: 'א',   level: 'recognition', distractors: ['ע', 'צ'] },
  { id: 'ayin_b2',       display: 'ע',  soundName: 'ע',   level: 'recognition', distractors: ['א', 'צ'] },
  { id: 'dalet_b2',      display: 'ד',  soundName: 'ד',   level: 'recognition', distractors: ['ר', 'ה'] },
  { id: 'he_b2',         display: 'ה',  soundName: 'ה',   level: 'recognition', distractors: ['ד', 'ח'] },
  { id: 'fe_b2',         display: 'פ',  soundName: 'פ',   level: 'recognition', distractors: ['כ', 'ח'] },
  { id: 'bet_b2',        display: 'בּ', soundName: 'בּ',  level: 'recognition', distractors: ['כּ', 'פּ'] },
  { id: 'mem_b2',        display: 'מ',  soundName: 'מ',   level: 'recognition', distractors: ['נ', 'ט'] },
  { id: 'resh_b2',       display: 'ר',  soundName: 'ר',   level: 'recognition', distractors: ['ד', 'ו'] },
  { id: 'dalet2_b2',     display: 'ד',  soundName: 'ד',   level: 'recognition', distractors: ['ר', 'ה'] },
  { id: 'kaf_b2',        display: 'כּ', soundName: 'כּ',  level: 'recognition', distractors: ['בּ', 'פּ'] },
  { id: 'tav_b2',        display: 'ת',  soundName: 'ת',   level: 'recognition', distractors: ['ט', 'ד'] },
  { id: 'nun_b2',        display: 'נ',  soundName: 'נ',   level: 'recognition', distractors: ['ג', 'ז'] },
  { id: 'khaf_b2',       display: 'כ',  soundName: 'כ',   level: 'recognition', distractors: ['ח', 'ה'] },
  { id: 'yod_b2',        display: 'י',  soundName: 'י',   level: 'recognition', distractors: ['ו', 'ן'] },
  { id: 'bet2_b2',       display: 'ב',  soundName: 'ב',   level: 'recognition', distractors: ['כ', 'פ'] },
  { id: 'mem_sofit_b2',  display: 'ם',  soundName: 'ם',   level: 'recognition', distractors: ['ס', 'מ'] },
  { id: 'shin2_b2',      display: 'שׂ', soundName: 'שׂ',  level: 'recognition', distractors: ['שׁ', 'ס'] },
];

// ─── לוחות צרופים (15 לוחות) ─────────────────────────────────────────────────

export const COMBINATION_BOARDS: CombinationBoard[] = [
  {
    boardIndex: 0,
    label: 'לוח 1',
    vowelGroup: 'קמץ',
    items: [
      { id: 'b1_1', display: 'דָ',  sound: 'דָא', distractors: ['דִ', 'דֶ'] },
      { id: 'b1_2', display: 'בַּ', sound: 'בַּ', distractors: ['בִּ', 'בֶּ'] },
      { id: 'b1_3', display: 'שַׁ', sound: 'שַׁ', distractors: ['שִׁ', 'שֶׁ'] },
      { id: 'b1_4', display: 'זָ',  sound: 'זָא', distractors: ['זִ', 'זֶ'] },
      { id: 'b1_5', display: 'טַ',  sound: 'טַ', distractors: ['טִ', 'טֶ'] },
      { id: 'b1_6', display: 'רָ',  sound: 'רָא', distractors: ['רִ', 'רֶ'] },
      { id: 'b1_7', display: 'כָּ', sound: 'כָּא', distractors: ['כִּ', 'כֶּ'] },
      { id: 'b1_8', display: 'סַ',  sound: 'סַ', distractors: ['סִ', 'סֶ'] },
      { id: 'b1_9', display: 'לָ',  sound: 'לָא', distractors: ['לִ', 'לֶ'] },
    ],
  },
  {
    boardIndex: 1,
    label: 'לוח 2',
    vowelGroup: 'קמץ/פתח + עיצור',
    items: [
      { id: 'b2_1', display: 'קָ',  sound: 'קָא', distractors: ['קִ', 'קֶ'] },
      { id: 'b2_2', display: 'בּ',  sound: 'בּ', distractors: ['כּ', 'פּ'] },
      { id: 'b2_3', display: 'שַׁ', sound: 'שַׁ', distractors: ['שִׁ', 'שֹׁ'] },
      { id: 'b2_4', display: 'לַ',  sound: 'לַ', distractors: ['לִ', 'לֹ'] },
      { id: 'b2_5', display: 'הַ',  sound: 'הַ', distractors: ['הִ', 'הֶ'] },
      { id: 'b2_6', display: 'יָ',  sound: 'יָא', distractors: ['יִ', 'יֶ'] },
      { id: 'b2_7', display: 'תָ',  sound: 'תָא', distractors: ['תִ', 'תֶ'] },
      { id: 'b2_8', display: 'סַ',  sound: 'סַ', distractors: ['סֶ', 'סֹ'] },
      { id: 'b2_9', display: 'גָ',  sound: 'גָא', distractors: ['גִ', 'גֶ'] },
    ],
  },
  {
    boardIndex: 2,
    label: 'לוח 3',
    vowelGroup: 'חיריק',
    items: [
      { id: 'b3_1', display: 'הִ',  sound: 'הִ', distractors: ['הָ', 'הֶ'] },
      { id: 'b3_2', display: 'יִ',  sound: 'יִ', distractors: ['יָ', 'יֶ'] },
      { id: 'b3_3', display: 'חִי', sound: 'חִי', distractors: ['חָ', 'חֶ'] },
      { id: 'b3_4', display: 'בִּי', sound: 'בִּי', distractors: ['בָּ', 'בֶּ'] },
      { id: 'b3_5', display: 'דִ',  sound: 'דִ', distractors: ['דָ', 'דֶ'] },
      { id: 'b3_6', display: 'אִ',  sound: 'אִ', distractors: ['אָ', 'אֶ'] },
      { id: 'b3_7', display: 'נִ',  sound: 'נִ', distractors: ['נָ', 'נֶ'] },
      { id: 'b3_8', display: 'רִי', sound: 'רִי', distractors: ['רָ', 'רֶ'] },
      { id: 'b3_9', display: 'פִּ', sound: 'פִּ', distractors: ['פָּ', 'פֶּ'] },
    ],
  },
  {
    boardIndex: 3,
    label: 'לוח 4',
    vowelGroup: 'חיריק + עיצור',
    items: [
      { id: 'b4_1', display: 'הִ',  sound: 'הִ', distractors: ['הָ', 'הֶ'] },
      { id: 'b4_2', display: 'יִי', sound: 'יִי', distractors: ['יָ', 'יוֹ'] },
      { id: 'b4_3', display: 'חִ',  sound: 'חִ', distractors: ['חָ', 'חֶ'] },
      { id: 'b4_4', display: 'זִי', sound: 'זִי', distractors: ['זָ', 'זֶ'] },
      { id: 'b4_5', display: 'שִׁ', sound: 'שִׁ', distractors: ['שָׁ', 'שֶׁ'] },
      { id: 'b4_6', display: 'אִ',  sound: 'אִ', distractors: ['אָ', 'אֶ'] },
      { id: 'b4_7', display: 'סִי', sound: 'סִי', distractors: ['סָ', 'סֶ'] },
      { id: 'b4_8', display: 'רִ',  sound: 'רִ', distractors: ['רָ', 'רֶ'] },
      { id: 'b4_9', display: 'בִּ', sound: 'בִּ', distractors: ['בָּ', 'בֶּ'] },
    ],
  },
  {
    boardIndex: 4,
    label: 'לוח 5',
    vowelGroup: 'חיריק + עיצור + קמץ',
    items: [
      { id: 'b5_1', display: 'חָ',  sound: 'חָא', distractors: ['חִ', 'חֶ'] },
      { id: 'b5_2', display: 'בִּי', sound: 'בִּי', distractors: ['בָּ', 'בֶּ'] },
      { id: 'b5_3', display: 'לַ',  sound: 'לַ', distractors: ['לִ', 'לֶ'] },
      { id: 'b5_4', display: 'דִ',  sound: 'דִ', distractors: ['דָ', 'דֶ'] },
      { id: 'b5_5', display: 'פּ',  sound: 'פּ', distractors: ['בּ', 'כּ'] },
      { id: 'b5_6', display: 'צַ',  sound: 'צַ', distractors: ['צִ', 'צֶ'] },
      { id: 'b5_7', display: 'גָ',  sound: 'גָא', distractors: ['גִ', 'גֹ'] },
      { id: 'b5_8', display: 'חָ',  sound: 'חָא', distractors: ['חִ', 'חֶ'] },
      { id: 'b5_9', display: 'טִי', sound: 'טִי', distractors: ['טָ', 'טֶ'] },
    ],
  },
  {
    boardIndex: 5,
    label: 'לוח 6',
    vowelGroup: 'חולם',
    items: [
      { id: 'b6_1', display: 'חוֹ', sound: 'חוֹ', distractors: ['חִ', 'חַ'] },
      { id: 'b6_2', display: 'בּוֹ', sound: 'בּוֹ', distractors: ['בִּ', 'בַּ'] },
      { id: 'b6_3', display: 'לוֹ', sound: 'לוֹ', distractors: ['לִ', 'לַ'] },
      { id: 'b6_4', display: 'דוֹ', sound: 'דוֹ', distractors: ['דִ', 'דַ'] },
      { id: 'b6_5', display: 'פּוֹ', sound: 'פּוֹ', distractors: ['פִּ', 'פַּ'] },
      { id: 'b6_6', display: 'צוֹ', sound: 'צוֹ', distractors: ['צִ', 'צַ'] },
      { id: 'b6_7', display: 'גֹ',  sound: 'גֹ', distractors: ['גִ', 'גַ'] },
      { id: 'b6_8', display: 'חוֹ', sound: 'חוֹ', distractors: ['חִ', 'חַ'] },
      { id: 'b6_9', display: 'טוֹ', sound: 'טוֹ', distractors: ['טִ', 'טַ'] },
    ],
  },
  {
    boardIndex: 6,
    label: 'לוח 7',
    vowelGroup: 'חולם + עיצור',
    items: [
      { id: 'b7_1', display: 'חוֹ', sound: 'חוֹ', distractors: ['חִ', 'חַ'] },
      { id: 'b7_2', display: 'בּוֹ', sound: 'בּוֹ', distractors: ['בַּ', 'בִּ'] },
      { id: 'b7_3', display: 'לַ',  sound: 'לַ', distractors: ['לוֹ', 'לִ'] },
      { id: 'b7_4', display: 'דוֹ', sound: 'דוֹ', distractors: ['דַ', 'דִ'] },
      { id: 'b7_5', display: 'פ',   sound: 'פ', distractors: ['בּ', 'כּ'] },
      { id: 'b7_6', display: 'צוֹ', sound: 'צוֹ', distractors: ['צַ', 'צִ'] },
      { id: 'b7_7', display: 'גֹ',  sound: 'גֹ', distractors: ['גַ', 'גִ'] },
      { id: 'b7_8', display: 'חַ',  sound: 'חַ', distractors: ['חוֹ', 'חִ'] },
      { id: 'b7_9', display: 'טוֹ', sound: 'טוֹ', distractors: ['טַ', 'טִ'] },
    ],
  },
  {
    boardIndex: 7,
    label: 'לוח 8',
    vowelGroup: 'חולם + שאר תנועות',
    items: [
      { id: 'b8_1', display: 'דִ',  sound: 'דִ', distractors: ['דוֹ', 'דָ'] },
      { id: 'b8_2', display: 'פָּ', sound: 'פָּ', distractors: ['פִּ', 'פּוֹ'] },
      { id: 'b8_3', display: 'צוֹ', sound: 'צוֹ', distractors: ['צִ', 'צַ'] },
      { id: 'b8_4', display: 'יוֹ', sound: 'יוֹ', distractors: ['יִ', 'יַ'] },
      { id: 'b8_5', display: 'מִי', sound: 'מִי', distractors: ['מָ', 'מוֹ'] },
      { id: 'b8_6', display: 'טַ',  sound: 'טַ', distractors: ['טִ', 'טוֹ'] },
    ],
  },
  {
    boardIndex: 8,
    label: 'לוח 9',
    vowelGroup: 'צירה/סגול',
    items: [
      { id: 'b9_1', display: 'צֶ',  sound: 'צֶ', distractors: ['צָ', 'צִ'] },
      { id: 'b9_2', display: 'גֶ',  sound: 'גֶ', distractors: ['גָ', 'גִ'] },
      { id: 'b9_3', display: 'וֵ',  sound: 'וֵ', distractors: ['וָ', 'וִ'] },
      { id: 'b9_4', display: 'פֶּ', sound: 'פֶּ', distractors: ['פָּ', 'פִּ'] },
      { id: 'b9_5', display: 'זֵ',  sound: 'זֵ', distractors: ['זָ', 'זִ'] },
      { id: 'b9_6', display: 'כֶ',  sound: 'כֶ', distractors: ['כָּ', 'כִּ'] },
      { id: 'b9_7', display: 'מֵ',  sound: 'מֵ', distractors: ['מָ', 'מִ'] },
      { id: 'b9_8', display: 'עֶ',  sound: 'עֶ', distractors: ['עָ', 'עִ'] },
      { id: 'b9_9', display: 'קֵ',  sound: 'קֵ', distractors: ['קָ', 'קִ'] },
    ],
  },
  {
    boardIndex: 9,
    label: 'לוח 10',
    vowelGroup: 'צירה/סגול + עיצור',
    items: [
      { id: 'b10_1', display: 'אֶ',  sound: 'אֶ', distractors: ['אָ', 'אִ'] },
      { id: 'b10_2', display: 'חֶ',  sound: 'חֶ', distractors: ['חָ', 'חִ'] },
      { id: 'b10_3', display: 'ו',   sound: 'ו', distractors: ['וֵ', 'וּ'] },
      { id: 'b10_4', display: 'פֶּ', sound: 'פֶּ', distractors: ['פָּ', 'פּוֹ'] },
      { id: 'b10_5', display: 'זֶ',  sound: 'זֶ', distractors: ['זָ', 'זוֹ'] },
      { id: 'b10_6', display: 'כֵ',  sound: 'כֵ', distractors: ['כָּ', 'כִּ'] },
      { id: 'b10_7', display: 'מֶ',  sound: 'מֶ', distractors: ['מָ', 'מוֹ'] },
      { id: 'b10_8', display: 'עֶ',  sound: 'עֶ', distractors: ['עָ', 'עוֹ'] },
      { id: 'b10_9', display: 'קֵ',  sound: 'קֵ', distractors: ['קָ', 'קוֹ'] },
    ],
  },
  {
    boardIndex: 10,
    label: 'לוח 11',
    vowelGroup: 'צירה/סגול + שאר תנועות',
    items: [
      { id: 'b11_1', display: 'שֶׁ',  sound: 'שֶׁ', distractors: ['שָׁ', 'שוֹ'] },
      { id: 'b11_2', display: 'בַּ',  sound: 'בַּ', distractors: ['בֶּ', 'בִּ'] },
      { id: 'b11_3', display: 'חוֹ',  sound: 'חוֹ', distractors: ['חֶ', 'חַ'] },
      { id: 'b11_4', display: 'דִ',   sound: 'דִ', distractors: ['דֶ', 'דוֹ'] },
      { id: 'b11_5', display: 'פּ',   sound: 'פּ', distractors: ['פֶּ', 'פָּ'] },
      { id: 'b11_6', display: 'צֵ',   sound: 'צֵ', distractors: ['צַ', 'צוֹ'] },
      { id: 'b11_7', display: 'יוֹ',  sound: 'יוֹ', distractors: ['יֶ', 'יִ'] },
      { id: 'b11_8', display: 'מִי',  sound: 'מִי', distractors: ['מֶ', 'מוֹ'] },
      { id: 'b11_9', display: 'טַ',   sound: 'טַ', distractors: ['טֶ', 'טוֹ'] },
    ],
  },
  {
    boardIndex: 11,
    label: 'לוח 12',
    vowelGroup: 'שורוק/קובוץ',
    items: [
      { id: 'b12_1', display: 'רוּ', sound: 'רוּ', distractors: ['רִ', 'רַ'] },
      { id: 'b12_2', display: 'יֻ',  sound: 'יֻ', distractors: ['יִ', 'יַ'] },
      { id: 'b12_3', display: 'חוּ', sound: 'חוּ', distractors: ['חִ', 'חַ'] },
      { id: 'b12_4', display: 'נוּ', sound: 'נוּ', distractors: ['נִ', 'נַ'] },
      { id: 'b12_5', display: 'דֻ',  sound: 'דֻ', distractors: ['דִ', 'דַ'] },
      { id: 'b12_6', display: 'טוּ', sound: 'טוּ', distractors: ['טִ', 'טַ'] },
      { id: 'b12_7', display: 'פֻ',  sound: 'פֻ', distractors: ['פִּ', 'פַּ'] },
      { id: 'b12_8', display: 'זוּ', sound: 'זוּ', distractors: ['זִ', 'זַ'] },
      { id: 'b12_9', display: 'בֻּ', sound: 'בֻּ', distractors: ['בִּ', 'בַּ'] },
    ],
  },
  {
    boardIndex: 12,
    label: 'לוח 13',
    vowelGroup: 'שורוק/קובוץ + עיצור',
    items: [
      { id: 'b13_1', display: 'חוּ', sound: 'חוּ', distractors: ['חֶ', 'חַ'] },
      { id: 'b13_2', display: 'יֻ',  sound: 'יֻ', distractors: ['יֶ', 'יַ'] },
      { id: 'b13_3', display: 'קַ',  sound: 'קַ', distractors: ['קוּ', 'קִ'] },
      { id: 'b13_4', display: 'נוּ', sound: 'נוּ', distractors: ['נֶ', 'נַ'] },
      { id: 'b13_5', display: 'סֻ',  sound: 'סֻ', distractors: ['סֶ', 'סַ'] },
      { id: 'b13_6', display: 'טַ',  sound: 'טַ', distractors: ['טוּ', 'טִ'] },
      { id: 'b13_7', display: 'פֻ',  sound: 'פֻ', distractors: ['פֶּ', 'פַּ'] },
      { id: 'b13_8', display: 'זַ',  sound: 'זַ', distractors: ['זוּ', 'זֶ'] },
      { id: 'b13_9', display: 'בֻּ', sound: 'בֻּ', distractors: ['בַּ', 'בֶּ'] },
    ],
  },
  {
    boardIndex: 13,
    label: 'לוח 14',
    vowelGroup: 'כל התנועות עם א׳',
    items: [
      { id: 'b14_1', display: 'אָ',  sound: 'אָ', distractors: ['אַ', 'אִ'] },
      { id: 'b14_2', display: 'אַ',  sound: 'אַ', distractors: ['אָ', 'אֶ'] },
      { id: 'b14_3', display: 'אִי', sound: 'אִי', distractors: ['אָ', 'אֶ'] },
      { id: 'b14_4', display: 'אוֹ', sound: 'אוֹ', distractors: ['אֻ', 'אֶ'] },
      { id: 'b14_5', display: 'אֹ',  sound: 'אֹ', distractors: ['אָ', 'אֶ'] },
      { id: 'b14_6', display: 'אֵ',  sound: 'אֵ', distractors: ['אָ', 'אִ'] },
      { id: 'b14_7', display: 'אֶ',  sound: 'אֶ', distractors: ['אָ', 'אֵ'] },
      { id: 'b14_8', display: 'אוּ', sound: 'אוּ', distractors: ['אָ', 'אִ'] },
      { id: 'b14_9', display: 'אֻ',  sound: 'אֻ', distractors: ['אָ', 'אוֹ'] },
    ],
  },
  {
    boardIndex: 14,
    label: 'לוח 15',
    vowelGroup: 'כל התנועות מבולבל + רפות + סופיות',
    items: [
      { id: 'b15_1',  display: 'בִי',  sound: 'בִי',  distractors: ['בַ', 'בוֹ'] },
      { id: 'b15_2',  display: 'צְ',   sound: 'צְ',   distractors: ['צַ', 'צֶ'] },
      { id: 'b15_3',  display: 'כּוּ', sound: 'כּוּ', distractors: ['כִּ', 'כֶּ'] },
      { id: 'b15_4',  display: 'עֲ',   sound: 'עֲ',   distractors: ['עַ', 'עֶ'] },
      { id: 'b15_5',  display: 'חִי',  sound: 'חִי',  distractors: ['חַ', 'חוֹ'] },
      { id: 'b15_6',  display: 'מֵ',   sound: 'מֵ',   distractors: ['מִ', 'מַ'] },
      { id: 'b15_7',  display: 'סוֹ',  sound: 'סוֹ',  distractors: ['סִ', 'סַ'] },
      { id: 'b15_8',  display: 'רֻ',   sound: 'רֻ',   distractors: ['רִ', 'רַ'] },
      { id: 'b15_9',  display: 'בְּ',  sound: 'בְּ',  distractors: ['בַּ', 'בִּ'] },
      { id: 'b15_10', display: 'זֵ',   sound: 'זֵ',   distractors: ['זַ', 'זוֹ'] },
      { id: 'b15_11', display: 'גְ',   sound: 'גְ',   distractors: ['גַ', 'גֶ'] },
      { id: 'b15_12', display: 'טוּ',  sound: 'טוּ',  distractors: ['טִ', 'טַ'] },
    ],
  },
];

// ─── לוחות מילות תפל (4 לוחות) ───────────────────────────────────────────────

export const NONSENSE_WORD_BOARDS: NonsenseWordBoard[] = [
  {
    boardIndex: 0,
    label: 'לוח 1',
    description: 'תנועות זהות — הברות פתוחות',
    items: [
      { id: 'nsw_b1_1', display: 'טָגָה' },
      { id: 'nsw_b1_2', display: 'זָטָה' },
      { id: 'nsw_b1_3', display: 'נַגַה' },
      { id: 'nsw_b1_4', display: 'שַׁגַה' },
      { id: 'nsw_b1_5', display: 'טִגִי' },
      { id: 'nsw_b1_6', display: 'זִטִי' },
      { id: 'nsw_b1_7', display: 'שׁוֹגוֹ' },
      { id: 'nsw_b1_8', display: 'כּוּגוּ' },
      { id: 'nsw_b1_9', display: 'גֵּנֵה' },
      { id: 'nsw_b1_10', display: 'נֶגֶה' },
    ],
  },
  {
    boardIndex: 1,
    label: 'לוח 2',
    description: 'תנועות זהות — הברות סגורות',
    items: [
      { id: 'nsw_b2_1', display: 'טָגָן' },
      { id: 'nsw_b2_2', display: 'זָנָג' },
      { id: 'nsw_b2_3', display: 'בַּגַן' },
      { id: 'nsw_b2_4', display: 'שַׁגַן' },
      { id: 'nsw_b2_5', display: 'טִגִין' },
      { id: 'nsw_b2_6', display: 'גִּנִיב' },
      { id: 'nsw_b2_7', display: 'שׁוֹגוֹן' },
      { id: 'nsw_b2_8', display: 'טוּגוּן' },
      { id: 'nsw_b2_9', display: 'בֵּגֵן' },
      { id: 'nsw_b2_10', display: 'נֶגֶן' },
    ],
  },
  {
    boardIndex: 2,
    label: 'לוח 3',
    description: 'תנועות שונות',
    items: [
      { id: 'nsw_b3_1', display: 'גָּבִין' },
      { id: 'nsw_b3_2', display: 'טִפּוֹג' },
      { id: 'nsw_b3_3', display: 'שָׁגֵן' },
      { id: 'nsw_b3_4', display: 'בֶּגוּד' },
      { id: 'nsw_b3_5', display: 'נוֹגֵט' },
      { id: 'nsw_b3_6', display: 'זִיגוּן' },
      { id: 'nsw_b3_7', display: 'פָּגִיט' },
      { id: 'nsw_b3_8', display: 'כֵּגֶן' },
      { id: 'nsw_b3_9', display: 'טוּגָן' },
      { id: 'nsw_b3_10', display: 'שִׁלָגוּ' },
    ],
  },
  {
    boardIndex: 3,
    label: 'לוח 4',
    description: 'תנועות שונות — שוואים וחטפים',
    items: [
      { id: 'nsw_b4_1', display: 'גְּנָטוּ' },
      { id: 'nsw_b4_2', display: 'בְּטִיגוּ' },
      { id: 'nsw_b4_3', display: 'חֲגָנֵד' },
      { id: 'nsw_b4_4', display: 'עֲבָגֶה' },
      { id: 'nsw_b4_5', display: 'שְׁנָגוּ' },
      { id: 'nsw_b4_6', display: 'כְּגִיטָה' },
      { id: 'nsw_b4_7', display: 'אֲגָנוּ' },
      { id: 'nsw_b4_8', display: 'הֱגָנֶשׁ' },
    ],
  },
];

// ─── Error type catalogs ─────────────────────────────────────────────────────

export const LETTER_ERROR_TYPES = [
  { value: 'visual',       label: 'בלבול חזותי (כגון: ב↔כ, ר↔ד)' },
  { value: 'auditory',     label: 'בלבול שמיעתי (כגון: ס↔ז, מ↔נ)' },
  { value: 'dagesh_rafe',  label: 'בלבול דגש/רפה (ב↔בּ, כ↔כּ)' },
  { value: 'final_letter', label: 'בלבול אות סופית (מ↔ם, נ↔ן)' },
  { value: 'other',        label: 'אחר' },
] as const;

export const COMBINATION_ERROR_TYPES = [
  { value: 'letter_error',   label: 'טעות באות' },
  { value: 'vowel_error',    label: 'טעות בתנועה' },
  { value: 'combined_error', label: 'טעות משולבת' },
  { value: 'other',          label: 'אחר' },
] as const;

export const NONSENSE_WORD_ERROR_TYPES = [
  { value: 'letter_error',    label: 'טעות באות' },
  { value: 'vowel_error',     label: 'טעות בתנועה' },
  { value: 'syllable_skip',   label: 'השמטת הברה' },
  { value: 'syllable_add',    label: 'הוספת הברה' },
  { value: 'order_swap',      label: 'החלפת סדר צלילים' },
  { value: 'known_word_sub',  label: 'החלפה במילה מוכרת' },
  { value: 'other',           label: 'אחר' },
] as const;

// Default starting board for combinations (board 13, index 12)
export const DEFAULT_COMBINATIONS_STARTING_BOARD = 12;
