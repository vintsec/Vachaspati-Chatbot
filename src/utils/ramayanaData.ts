export interface WebSource {
  id: string;
  title: string;
  url: string;
  book: string;
  description: string;
  content: string;
}

export interface PrincipleGuideItem {
  id: string;
  title: string;
  sanskritTerm: string;
  description: string;
  ramayanaExample: string;
  cantoRef: string;
}

export const PRINCIPLES_GUIDE: PrincipleGuideItem[] = [
  {
    id: "p1",
    title: "Equanimity & Balance",
    sanskritTerm: "Samatva",
    description: "Remaining steadfast in virtue and calm in the face of sudden loss or unexpected fortune.",
    ramayanaExample: "Ráma maintains absolute serenity when informed of his exile on the eve of his consecration, comforting Kaushalyá without resentment toward Kaikeyí.",
    cantoRef: "Book II (Ayodhyá Kánda), Canto XVIII"
  },
  {
    id: "p2",
    title: "Truth & Cosmic Order",
    sanskritTerm: "Satyam & Rta",
    description: "Upholding sacred truth, honoring vows, and aligning personal action with eternal moral law.",
    ramayanaExample: "Daśaratha honors his boons to Kaikeyí even though it breaks his heart, valuing truth above life itself.",
    cantoRef: "Book II (Ayodhyá Kánda), Canto XXXIV"
  },
  {
    id: "p3",
    title: "Forgiveness & Compassion",
    sanskritTerm: "Kshama",
    description: "Extending boundless grace and clemency even to those who have transgressed.",
    ramayanaExample: "Ráma instructs his army to protect Vibhíshana when he seeks refuge, embodying unconditional mercy.",
    cantoRef: "Book VI (Yuddha Kánda), Canto XVII"
  },
  {
    id: "p4",
    title: "Fortitude & Endurance",
    sanskritTerm: "Dhairya",
    description: "Sustaining inner courage and resolve through prolonged trials, sorrow, and isolation.",
    ramayanaExample: "Sítá in Áśoka grove resists all threats and temptations of Rávaṇa, anchored entirely in her inner strength and devotion.",
    cantoRef: "Book V (Sundara Kánda), Canto XXVI"
  },
  {
    id: "p5",
    title: "Awakening Inner Potential",
    sanskritTerm: "Atma-Bodha (Jambavan & Hanuman)",
    description: "Reminding one of their forgotten inner capacity, strength, and divine purpose.",
    ramayanaExample: "Jambavan reminds Hanuman of his immense latent powers and celestial birth right before the ocean leap to Laṅká.",
    cantoRef: "Book IV (Kishkindhá Kánda), Canto LXVII"
  },
  {
    id: "p6",
    title: "Righteous Governance",
    sanskritTerm: "Kaccit Sarga (Duty of Leaders)",
    description: "Continuous self-audit of leaders regarding justice, welfare, treasury, counsel, and righteousness.",
    ramayanaExample: "Ráma inquires of Bharata regarding the welfare of farmers, sages, ministers, and the armed guards.",
    cantoRef: "Book II (Ayodhyá Kánda), Canto C"
  },
  {
    id: "p7",
    title: "Noble Renunciation",
    sanskritTerm: "Tyaga",
    description: "Willing relinquishment of petty desires, entitlements, or luxury for a higher moral imperative.",
    ramayanaExample: "Lakshmana and Sítá willingly renounce palace comforts to accompany Ráma into the forest wilderness.",
    cantoRef: "Book II (Ayodhyá Kánda), Canto XXXI"
  }
];

export const DEFAULT_WEB_SOURCES: WebSource[] = [
  {
    id: "gutenberg_24869",
    title: "Project Gutenberg #24869 - The Ramayana by Griffith (Vol I-V)",
    url: "https://www.gutenberg.org/ebooks/24869",
    book: "ALL",
    description: "Ralph T. H. Griffith's 1870–1874 English verse translation of Valmiki's Ramayana.",
    content: "Invocation and overview of Valmiki's Ramayana translated by Ralph T. H. Griffith. The epic of Ráma, Sítá, Lakshmana, Hanuman, and Rávaṇa across all cantos."
  },
  {
    id: "wikisource_ramayana",
    title: "English Wikisource - The Ramayana (Griffith 1895)",
    url: "https://en.wikisource.org/wiki/The_Ramayana",
    book: "ALL",
    description: "Comprehensive cantos of Valmiki Ramayana from Wikisource index.",
    content: "Valmiki composed the immortal tale of Ráma. Book I Bala Kanda describes early life and Viswamitra's journey. Book II Ayodhya Kanda covers the exile and Bharata's devotion. Book III Aranya Kanda recounts the forest life and Sita's abduction. Book IV Kishkindha Kanda details the alliance with Sugriva and Hanuman's mission. Book V Sundara Kanda narrates Hanuman's leap and discovery of Sita in Lanka. Book VI Yuddha Kanda describes the great war and coronation."
  },
  {
    id: "book1_bala",
    title: "Book I: Bala Kanda - Sage Valmiki and Narada",
    url: "https://en.wikisource.org/wiki/The_Ramayana/Book_I",
    book: "Book I",
    description: "Narada recounts the virtues of Ráma to Sage Valmiki, inspiring the composition of the epic.",
    content: "[Book I, Canto I] Valmiki asks Narada if there exists a man endowed with supreme virtue, prowess, truth, and steadfast resolve. Narada replies: 'Endowed with all noble qualities is Ráma, sprung from the Ikshvaku race. He is firm in his vows, eloquent, wise, protective of all creatures, and truth-speaking.'"
  },
  {
    id: "book2_ayodhya",
    title: "Book II: Ayodhya Kanda - The Exile and Daśaratha's Oath",
    url: "https://en.wikisource.org/wiki/The_Ramayana/Book_II",
    book: "Book II",
    description: "Kaikeyí claims her boons, leading to Ráma's fourteen-year forest exile and Ayodhya's profound grief.",
    content: "[Book II, Canto XVIII] Ráma speaks to Kaushalyá: 'O blessed mother, know that I must depart for the great forest for fourteen years, yielding the throne to Bharata as father promised. Let no shadow of sorrow cloud your heart, for righteousness is our supreme shield.'"
  },
  {
    id: "book3_aranya",
    title: "Book III: Aranya Kanda - Forest Life and Abduction",
    url: "https://en.wikisource.org/wiki/The_Ramayana/Book_III",
    book: "Book III",
    description: "Life in Dandaka forest, encounters with sages, and Rávaṇa's deception leading to Sítá's abduction.",
    content: "[Book III, Canto XLIX] Rávaṇa approaches Sítá disguised as a mendicant while Ráma and Lakshmana are drawn away by the golden deer. Sítá offers hospitality, but Rávaṇa reveals his demoniac form and carries her away across the skies despite her brave defiance."
  },
  {
    id: "book4_kishkindha",
    title: "Book IV: Kishkindha Kánda - Alliance and Hanuman's Awakening",
    url: "https://en.wikisource.org/wiki/The_Ramayana/Book_IV",
    book: "Book IV",
    description: "Meeting with Sugriva, slaying of Vali, and dispatch of search parties in all directions.",
    content: "[Book IV, Canto LXVII] Jambavan approaches Hanuman as the vanaras despair before the shore of the southern ocean. Jambavan speaks: 'O Hanuman, greatest of monkeys, why remain in doubt? You possess boundless strength, courage, and divine birth. Leap across the ocean effortlessly!'"
  },
  {
    id: "book5_sundara",
    title: "Book V: Sundara Kánda - Hanuman in Laṅká",
    url: "https://en.wikisource.org/wiki/The_Ramayana/Book_V",
    book: "Book V",
    description: "Hanuman crosses the ocean, finds Sítá in Áśoka grove, delivers Ráma's ring, and reassures her.",
    content: "[Book V, Canto XXVI] Sítá sits beneath the sisu tree in sorrow, her mind fixed solely on Ráma. Hanuman drops the token signet ring from the branches above and speaks soft words of consolation, recounting Ráma's unceasing love and grief."
  },
  {
    id: "book6_yuddha",
    title: "Book VI: Yuddha Kánda - The Great War and Victory",
    url: "https://en.wikisource.org/wiki/The_Ramayana/Book_VI",
    book: "Book VI",
    description: "Building of the bridge (Ram Setu), siege of Laṅká, defeat of Rávaṇa, and return to Ayodhya.",
    content: "[Book VI, Canto CXXVIII] Ráma re-enters Ayodhya in the Pushpaka chariot alongside Sítá and Lakshmana. Bharata joyfully receives them, and the golden reign of Ráma (Rámarájya) commences, bringing peace, prosperity, and harmony to all beings."
  }
];
