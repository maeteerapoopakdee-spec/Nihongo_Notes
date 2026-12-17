export type InterviewCategory = 'intro' | 'work' | 'mindset' | 'rescue';

export type InterviewProfile = {
  /** Romaji name (e.g. "Somsak"), stored only in this browser's localStorage. */
  name: string;
  /** Major in romaji (e.g. "konpyūtā enjiniaringu to AI"). */
  major: string;
  /** Target role in romaji (e.g. "bakkuendo deberoppā"). */
  role: string;
  /** Main technical skills in romaji (e.g. "Java to SQL"). */
  skills: string;
  /** Hobby in romaji (e.g. "puroguramingu"). */
  hobby: string;
};

export const DEFAULT_INTERVIEW_PROFILE: InterviewProfile = {
  name: '',
  major: '',
  role: '',
  skills: '',
  hobby: '',
};

const STORAGE_KEY = 'nihongo-interview-profile';

export function loadInterviewProfile(): InterviewProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INTERVIEW_PROFILE;
    const parsed = JSON.parse(raw) as Partial<InterviewProfile>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      major: typeof parsed.major === 'string' ? parsed.major : '',
      role: typeof parsed.role === 'string' ? parsed.role : '',
      skills: typeof parsed.skills === 'string' ? parsed.skills : '',
      hobby: typeof parsed.hobby === 'string' ? parsed.hobby : '',
    };
  } catch {
    return DEFAULT_INTERVIEW_PROFILE;
  }
}

export function saveInterviewProfile(profile: InterviewProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export type InterviewCardTemplate = {
  id: string;
  category: InterviewCategory;
  /** What the interviewer asks in polite Japanese (romaji). */
  questionRomaji: string;
  /** Thai translation of the interviewer's question or situation. */
  questionThai: string;
  /** Template answer in beginner-friendly N5-N4 romaji. Supports {name}, {major}, {role}, {skills}, {hobby}. */
  answerTemplate: string;
  /** Optional shorter/alternative valid answers for voice grading. */
  alternativeTemplates?: string[];
  /** Thai meaning of the suggested answer. */
  answerThai: string;
  /** Practical interview coaching tip in Thai. */
  tip: string;
};

export type ResolvedInterviewCard = {
  id: string;
  category: InterviewCategory;
  questionRomaji: string;
  questionThai: string;
  answer: string;
  alternatives: string[];
  answerThai: string;
  tip: string;
};

export const INTERVIEW_CATEGORIES: readonly { id: InterviewCategory; label: string }[] = [
  { id: 'intro', label: 'แนะนำตัว & การเรียน' },
  { id: 'work', label: 'สายงาน & ประสบการณ์' },
  { id: 'mindset', label: 'จุดแข็ง & เป้าหมาย' },
  { id: 'rescue', label: 'เอาตัวรอด & มารยาท' },
];

export const INTERVIEW_CARDS: readonly InterviewCardTemplate[] = [
  {
    id: 'enter-room',
    category: 'rescue',
    questionRomaji: 'Dōzo, ohairi kudasai.',
    questionThai: 'เชิญเข้ามาได้เลยครับ/ค่ะ (ตอนเปิดประตูเข้าห้องหรือเริ่มคอล)',
    answerTemplate: 'Shitsurei shimasu. Yoroshiku onegaishimasu.',
    alternativeTemplates: ['Shitsurei shimasu.'],
    answerThai: 'ขออนุญาตครับ/ค่ะ ฝากเนื้อฝากตัวด้วยนะครับ/คะ',
    tip: 'เคาะประตู 3 ครั้งก่อนเปิด พูดชัด ๆ พร้อมโค้งศีรษะเล็กน้อย (ถ้าสัมภาษณ์ออนไลน์ ให้ยิ้มและผงกศีรษะตอนเริ่ม)',
  },
  {
    id: 'self-intro',
    category: 'intro',
    questionRomaji: 'Jikoshōkai o onegaishimasu.',
    questionThai: 'กรุณาแนะนำตัวหน่อยครับ/ค่ะ',
    answerTemplate:
      'Hajimemashite. Watashi wa {name} desu. Daigaku de {major} o benkyō shite imasu. Yoroshiku onegaishimasu.',
    alternativeTemplates: [
      'Hajimemashite. {name} to mōshimasu. {major} o benkyō shite imasu. Yoroshiku onegaishimasu.',
    ],
    answerThai:
      'ยินดีที่ได้รู้จักครับ/ค่ะ ผม/ดิฉันชื่อ [ชื่อ] กำลังเรียนสาขา [สาขา] ที่มหาวิทยาลัย ฝากเนื้อฝากตัวด้วยครับ/ค่ะ',
    tip: 'นี่คือข้อที่ออก 100% ซ้อมให้คล่องจนพูดได้ลื่นโดยไม่ต้องดูโพย พูดช้า ๆ ชัด ๆ จะดูมั่นใจมาก',
  },
  {
    id: 'major',
    category: 'intro',
    questionRomaji: 'Daigaku de nani o benkyō shite imasuka?',
    questionThai: 'ที่มหาวิทยาลัยเรียนเกี่ยวกับอะไรอยู่ครับ/ค่ะ?',
    answerTemplate: '{major} o benkyō shite imasu. Puroguramingu to AI ga suki desu.',
    alternativeTemplates: ['{major} o benkyō shite imasu.'],
    answerThai: 'กำลังเรียน [สาขา] อยู่ครับ/ค่ะ ชอบการเขียนโปรแกรมและ AI ครับ/ค่ะ',
    tip: 'ใช้รูปประโยค ~o benkyō shite imasu (กำลังเรียน...อยู่) เป็นไวยากรณ์ N5 ที่สุภาพและปลอดภัยมาก',
  },
  {
    id: 'why-major',
    category: 'intro',
    questionRomaji: 'Naze sono senkō o erabimashitaka?',
    questionThai: 'ทำไมถึงเลือกเรียนสาขานี้? (Why did you choose your major?)',
    answerTemplate: 'Konpyūtā to AI ni kyōmi ga arimasu. Mirai no gijutsu o tsukuritai desu.',
    alternativeTemplates: ['Puroguramingu ga suki desu kara, kono senkō o erabimashita.'],
    answerThai: 'เพราะสนใจคอมพิวเตอร์และ AI ครับ/ค่ะ อยากสร้างเทคโนโลยีสำหรับอนาคตครับ/ค่ะ',
    tip: 'erabimashita = เลือกแล้ว, mirai = อนาคต, gijutsu = เทคโนโลยี',
  },
  {
    id: 'favorite-subject',
    category: 'intro',
    questionRomaji: 'Ichiban suki na kamoku to muzukashii kamoku wa nan desuka?',
    questionThai:
      'ตอนเรียนมีวิชาไหนที่ชอบ / ไม่ชอบ (ยาก) ที่สุด? เพราะอะไร? (What subjects did you enjoy or struggle with?)',
    answerTemplate:
      'Ichiban suki na kamoku wa dētabēsu desu. Muzukashii kamoku wa hādowea desu ga, yoku fukushū shimashita.',
    alternativeTemplates: ['Dētabēsu ga suki desu. Hādowea wa sukoshi muzukashii desu.'],
    answerThai:
      'วิชาที่ชอบที่สุดคือฐานข้อมูลครับ/ค่ะ วิชาที่ยากคือฮาร์ดแวร์ แต่ก็ตั้งใจทบทวนอย่างดีครับ/ค่ะ',
    tip: 'เลี่ยงคำว่า "เกลียด" ให้ใช้คำว่า muzukashii (ยาก/ท้าทาย) แล้วปิดท้ายว่า fukushū shimashita (ทบทวน/พยายามแก้จุดอ่อน)',
  },
  {
    id: 'team-conflict',
    category: 'work',
    questionRomaji: 'Chīmu de mondai ga atta toki, dō shimashitaka?',
    questionThai:
      'เคยทำงานกลุ่มแล้วเจอปัญหาไหม? จัดการอย่างไร? (Describe a time you worked in a team and faced conflict.)',
    answerTemplate:
      'Minna no iken o yoku kikimashita. Sorekara issho ni ichiban ii hōhō o kimemashita.',
    alternativeTemplates: ['Minna de yoku hanashite, mondai o kaiketsu shimashita.'],
    answerThai:
      'รับฟังความคิดเห็นของทุกคนอย่างตั้งใจ แล้วค่อยช่วยกันตัดสินใจเลือกวิธีที่ดีที่สุดครับ/ค่ะ',
    tip: 'iken o kikimashita = ฟังความเห็น, kaiketsu shimashita = แก้ปัญหาแล้ว (คนญี่ปุ่นให้คะแนนสูงมากเรื่องการฟังและคุยกันในทีม)',
  },
  {
    id: 'multitask',
    category: 'work',
    questionRomaji: 'Takusan no shigoto ga aru toki, dō yatte kanri shimasuka?',
    questionThai:
      'เคยทำงานหลายอย่างพร้อมกันไหม? ทำยังไงให้สำเร็จ? (Tell me about a time you had to multitask.)',
    answerTemplate:
      'Daiji na shigoto kara junban ni shimasu. Maiasa risuto o tsukutte chekku shimasu.',
    alternativeTemplates: ['Junban o kimete, hitotsu zutsu shimasu.'],
    answerThai:
      'เริ่มทำจากงานที่สำคัญที่สุดตามลำดับครับ/ค่ะ ทำเช็กลิสต์ทุกเช้าแล้วไล่ตรวจทีละอย่างครับ/ค่ะ',
    tip: 'daiji na = สำคัญ, junban ni = ตามลำดับ, hitotsu zutsu = ทีละอย่าง (แสดงให้เห็นว่าจัดลำดับความสำคัญเป็น)',
  },
  {
    id: 'failure-lesson',
    category: 'work',
    questionRomaji: 'Shippai shita keiken ga arimasuka? Nani o manabimashitaka?',
    questionThai:
      'เคยล้มเหลวไหม? เรียนรู้อะไรจากมัน? (Tell me about a failure and what you learned from it.)',
    answerTemplate:
      'Mae ni jikan kanri de shippai shimashita. Sorekara hayaku junbi suru koto o manabimashita.',
    alternativeTemplates: ['Shippai kara hayaku junbi suru koto o manabimashita.'],
    answerThai:
      'เมื่อก่อนเคยพลาดเรื่องการบริหารเวลาครับ/ค่ะ หลังจากนั้นก็ได้เรียนรู้ว่าต้องเตรียมตัวให้เร็วขึ้นครับ/ค่ะ',
    tip: 'shippai = ความผิดพลาด, manabimashita = ได้เรียนรู้ — โฟกัสที่ "สิ่งที่ได้เรียนรู้และปรับปรุงแล้ว" มากกว่าตัวความผิดพลาด',
  },
  {
    id: 'target-role',
    category: 'work',
    questionRomaji: 'Donna shigoto ni kyōmi ga arimasuka?',
    questionThai: 'สนใจงานหรือตำแหน่งแบบไหนครับ/ค่ะ?',
    answerTemplate: '{role} no shigoto ni kyōmi ga arimasu. Iroiro na koto o manabitai desu.',
    alternativeTemplates: ['{role} ni kyōmi ga arimasu.'],
    answerThai: 'สนใจงานด้าน [ตำแหน่งที่สนใจ] ครับ/ค่ะ อยากเรียนรู้หลาย ๆ อย่างเลยครับ/ค่ะ',
    tip: 'ถ้ายังเปิดกว้างตำแหน่ง ให้ตอบกว้าง ๆ เช่น deberoppā (Developer) หรือ bakkuendo deberoppā แล้วต่อท้ายว่าอยากเรียนรู้เพิ่ม',
  },
  {
    id: 'tech-skills',
    category: 'work',
    questionRomaji: 'Donna puroguramingu gengo ga dekimasuka?',
    questionThai: 'ใช้ภาษาโปรแกรมหรือเครื่องมืออะไรได้บ้างครับ/ค่ะ?',
    answerTemplate: '{skills} ga dekimasu. Ima mo mainichi renshū shite imasu.',
    alternativeTemplates: ['{skills} ga sukoshi dekimasu.'],
    answerThai: 'ใช้ [ทักษะ/ภาษา] ได้ครับ/ค่ะ ตอนนี้ก็ยังฝึกฝนอยู่ทุกวันครับ/ค่ะ',
    tip: 'การต่อท้ายว่า Ima mo mainichi renshū shite imasu (ตอนนี้ก็ฝึกทุกวัน) แสดงทัศนคติพัฒนาตัวเองที่คนญี่ปุ่นชอบมาก',
  },
  {
    id: 'intern-exp',
    category: 'work',
    questionRomaji: 'Ima made ni intānshippu no keiken ga arimasuka?',
    questionThai: 'ที่ผ่านมาเคยมีประสบการณ์ฝึกงานมาก่อนไหมครับ/ค่ะ?',
    answerTemplate:
      'Hai, arimasu. Rokkagetsu puroguramā to shite hatarakimashita. Totemo ii keiken deshita.',
    alternativeTemplates: ['Hai, rokkagetsu intānshippu o shimashita.'],
    answerThai: 'เคยครับ/ค่ะ เคยทำงานฝึกงานเป็นโปรแกรมเมอร์ 6 เดือน เป็นประสบการณ์ที่ดีมากครับ/ค่ะ',
    tip: 'rokkagetsu = 6 เดือน (อ่านไม่ปกติ ระวังเสียง っ ใน rok-ka-getsu!) ถ้าพูดตัวเลขชัด กรรมการจะประทับใจมาก',
  },
  {
    id: 'recent-project',
    category: 'work',
    questionRomaji: 'Saikin donna purojekuto o tsukurimashitaka?',
    questionThai: 'ช่วงนี้เคยทำโปรเจกต์อะไรบ้างครับ/ค่ะ?',
    answerTemplate:
      'Nihongo o renshū suru uebu saito o tsukurimashita. Kono mensetsu no tame ni junbi shimashita.',
    alternativeTemplates: ['Nihongo no uebu saito o tsukurimashita.'],
    answerThai:
      'ได้ทำเว็บไซต์สำหรับฝึกภาษาญี่ปุ่นครับ/ค่ะ เตรียมทำขึ้นมาเพื่อการสัมภาษณ์ครั้งนี้ด้วยครับ/ค่ะ',
    tip: 'ประโยคเด็ดโชว์ความตั้งใจ! mensetsu = สัมภาษณ์, junbi shimashita = เตรียมตัวมา',
  },
  {
    id: 'strength',
    category: 'mindset',
    questionRomaji: 'Anata no chōsho wa nan desuka?',
    questionThai: 'จุดแข็งของคุณคืออะไรครับ/ค่ะ?',
    answerTemplate:
      'Watashi no chōsho wa atarashii koto o hayaku manabu koto desu. Chīmu de hataraku koto mo suki desu.',
    alternativeTemplates: ['Atarashii koto o manabu koto ga suki desu.'],
    answerThai: 'จุดแข็งของผม/ดิฉันคือเรียนรู้สิ่งใหม่ ๆ ได้เร็ว และชอบทำงานเป็นทีมครับ/ค่ะ',
    tip: 'chōsho = จุดแข็ง, hayaku manabu = เรียนรู้ได้เร็ว, chīmu de hataraku = ทำงานเป็นทีม',
  },
  {
    id: 'weakness',
    category: 'mindset',
    questionRomaji: 'Anata no tansho wa nan desuka?',
    questionThai: 'จุดอ่อนของคุณคืออะไรครับ/ค่ะ?',
    answerTemplate:
      'Nihongo ga mada jōzu ja arimasen. Demo mainichi isshōkenmei benkyō shite imasu.',
    alternativeTemplates: ['Nihongo ga mada heta desu ga, mainichi benkyō shite imasu.'],
    answerThai: 'ภาษาญี่ปุ่นยังไม่ค่อยเก่งครับ/ค่ะ แต่กำลังตั้งใจเรียนอย่างเต็มที่ทุกวันครับ/ค่ะ',
    tip: 'สูตรตอบจุดอ่อนสไตล์ญี่ปุ่น: บอกจุดอ่อนตามตรง 1 ประโยค + ปิดด้วย Demo... (แต่กำลังพยายามปรับปรุงอยู่!)',
  },
  {
    id: 'why-japanese',
    category: 'mindset',
    questionRomaji: 'Naze nihongo o benkyō shite imasuka?',
    questionThai: 'ทำไมถึงเรียนภาษาญี่ปุ่นครับ/ค่ะ?',
    answerTemplate:
      'Nihon no gijutsu to bunka ni kyōmi ga arimasu. Nihon no hito to issho ni hatarakitai desu.',
    alternativeTemplates: ['Nihon no kaisha de hatarakitai desu.'],
    answerThai: 'สนใจเทคโนโลยีและวัฒนธรรมญี่ปุ่นครับ/ค่ะ อยากทำงานร่วมกับคนญี่ปุ่นครับ/ค่ะ',
    tip: 'gijutsu = เทคโนโลยี, bunka = วัฒนธรรม, issho ni hatarakitai = อยากทำงานร่วมกัน',
  },
  {
    id: 'why-company',
    category: 'mindset',
    questionRomaji: 'Naze kono kaisha de hatarakitai desuka?',
    questionThai: 'ทำไมถึงอยากฝึกงาน/ทำงานที่บริษัทนี้ครับ/ค่ะ?',
    answerTemplate:
      'Kono kaisha de atarashii gijutsu o manabitai desu. Jibun no sukiru o ikashitai desu.',
    alternativeTemplates: ['Kono kaisha de iroiro manabitai desu.'],
    answerThai:
      'อยากเรียนรู้เทคโนโลยีใหม่ ๆ ที่บริษัทนี้ และอยากนำทักษะของตัวเองมาใช้ให้เกิดประโยชน์ครับ/ค่ะ',
    tip: 'sukiru o ikashitai = อยากนำทักษะมาใช้จริง เป็นวลี N4 ที่ฟังดูตั้งใจและเป็นมืออาชีพมาก',
  },
  {
    id: 'about-company',
    category: 'mindset',
    questionRomaji: 'Watashitachi no kaisha ni tsuite nani o shitte imasuka?',
    questionThai: 'คุณรู้จักบริษัทเรามากแค่ไหน? (What do you know about our company?)',
    answerTemplate:
      'Hōmupēji de shirabemashita. Atarashii gijutsu to sābisu ga totemo subarashii to omoimasu.',
    alternativeTemplates: ['Kono kaisha no sābisu wa totemo yūmei desu.'],
    answerThai:
      'ได้ศึกษาจากเว็บไซต์ของบริษัทมาครับ/ค่ะ คิดว่าเทคโนโลยีและบริการของที่นี่น่าทึ่งมากครับ/ค่ะ',
    tip: 'ก่อนเข้าสัมภาษณ์จริง อย่าลืมเปิดหน้าเว็บบริษัทจำชื่อโปรดักต์/บริการเด่น 1–2 อย่างไปเสริมตอนตอบด้วย!',
  },
  {
    id: 'future-3-5-years',
    category: 'mindset',
    questionRomaji: 'San-nen kara go-nen go ni, dō naritai desuka?',
    questionThai: 'คุณเห็นตัวเองอยู่ตรงไหนในอีก 3–5 ปี? (Where do you see yourself in 3–5 years?)',
    answerTemplate:
      'Chīmu no yaku ni tatsu puro no enjinia ni naritai desu. Nihongo mo motto jōzu ni naritai desu.',
    alternativeTemplates: ['Ii enjinia ni naritai desu.'],
    answerThai:
      'อยากเป็นวิศวกรมืออาชีพที่เป็นประโยชน์ต่อทีม และอยากเก่งภาษาญี่ปุ่นให้มากขึ้นด้วยครับ/ค่ะ',
    tip: 'yaku ni tatsu = เป็นประโยชน์ต่อ..., enjinia ni naritai = อยากเป็นวิศวกร (ตอบให้เห็นทั้งการเติบโตด้านงานและภาษา)',
  },
  {
    id: 'hobby',
    category: 'mindset',
    questionRomaji: 'Shumi wa nan desuka?',
    questionThai: 'งานอดิเรกคืออะไรครับ/ค่ะ?',
    answerTemplate: 'Shumi wa {hobby} desu. Yasumi no hi ni yoku shimasu.',
    alternativeTemplates: ['Watashi no shumi wa {hobby} desu.'],
    answerThai: 'งานอดิเรกคือ [งานอดิเรก] ครับ/ค่ะ มักจะทำในวันหยุดครับ/ค่ะ',
    tip: 'คำถามผ่อนคลายบรรยากาศ ยิ้มตอนตอบได้เลย! yasumi no hi = วันหยุด',
  },
  {
    id: 'repeat-please',
    category: 'rescue',
    questionRomaji: '(กรณีฟังคำถามกรรมการไม่ทัน / ฟังไม่ชัด)',
    questionThai: 'ถ้าฟังไม่ทัน อยากขอให้กรรมการพูดช้า ๆ อีกรอบ ต้องพูดว่าอะไร?',
    answerTemplate: 'Sumimasen, mō ichido yukkuri onegaishimasu.',
    alternativeTemplates: ['Mō ichido onegaishimasu.', 'Yukkuri hanashite kudasai.'],
    answerThai: 'ขอโทษครับ/ค่ะ รบกวนช่วยพูดช้า ๆ อีกครั้งได้ไหมครับ/คะ',
    tip: 'ประโยคช่วยชีวิตอันดับ 1! ห้ามเงียบหาย — พูดประโยคนี้พร้อมยิ้มสุภาพ กรรมการจะใจดีและพูดช้าลงให้ทันที',
  },
  {
    id: 'closing',
    category: 'rescue',
    questionRomaji: 'Kore de mensetsu o owarimasu. Otsukaresama deshita.',
    questionThai: 'จบการสัมภาษณ์เท่านี้ครับ/ค่ะ ขอบคุณที่เหนื่อยนะครับ/คะ (ตอนจบสัมภาษณ์)',
    answerTemplate: 'Kyō wa hontō ni arigatō gozaimashita. Shitsurei shimasu.',
    alternativeTemplates: ['Arigatō gozaimashita. Shitsurei shimasu.'],
    answerThai: 'วันนี้ขอบคุณมากจริง ๆ ครับ/ค่ะ ขอตัวลาครับ/ค่ะ',
    tip: 'พูดขอบคุณให้เต็มประโยคด้วยรูปอดีต arigatō gozaimashita แล้วค่อยโค้งและปิดคอล/เดินออก',
  },
];

const FALLBACK_TOKENS: InterviewProfile = {
  name: 'Taro',
  major: 'konpyūtā enjiniaringu',
  role: 'bakkuendo deberoppā',
  skills: 'Java to SQL',
  hobby: 'puroguramingu',
};

function fillTemplate(template: string, profile: InterviewProfile): string {
  return template
    .replaceAll('{name}', profile.name.trim() || FALLBACK_TOKENS.name)
    .replaceAll('{major}', profile.major.trim() || FALLBACK_TOKENS.major)
    .replaceAll('{role}', profile.role.trim() || FALLBACK_TOKENS.role)
    .replaceAll('{skills}', profile.skills.trim() || FALLBACK_TOKENS.skills)
    .replaceAll('{hobby}', profile.hobby.trim() || FALLBACK_TOKENS.hobby);
}

/** Resolves all interview templates using the user's optional local profile (or generic defaults). */
export function resolveInterviewCards(profile: InterviewProfile): ResolvedInterviewCard[] {
  return INTERVIEW_CARDS.map((card) => ({
    id: card.id,
    category: card.category,
    questionRomaji: card.questionRomaji,
    questionThai: card.questionThai,
    answer: fillTemplate(card.answerTemplate, profile),
    alternatives: (card.alternativeTemplates ?? []).map((alt) => fillTemplate(alt, profile)),
    answerThai: card.answerThai,
    tip: card.tip,
  }));
}
