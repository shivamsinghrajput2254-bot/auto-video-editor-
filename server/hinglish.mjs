// Curated Devanagari -> Natural Hinglish dictionary for spoken Hindi, creator & tech terms
const HINGLISH_DICT = {
  // Pronouns & Core Grammar
  मैं: 'main', मैंने: 'maine', मुझे: 'mujhe', मुझको: 'mujhko', मेरा: 'mera', मेरी: 'meri', मेरे: 'mere',
  हम: 'hum', हमने: 'humne', हमें: 'humein', हमारा: 'hamara', हमारी: 'hamari', हमारे: 'hamare',
  तुम: 'tum', तुमने: 'tumne', तुम्हें: 'tumhe', तुम्हारा: 'tumhara', तुम्हारी: 'tumhari', तुम्हारे: 'tumhare',
  आप: 'aap', आपने: 'aapne', आपको: 'aapko', आपका: 'aapka', आपकी: 'aapki', आपके: 'aapke',
  तू: 'tu', तेरा: 'tera', तेरी: 'teri', तेरे: 'tere',
  यह: 'yeh', ये: 'ye', वह: 'woh', वो: 'wo', इस: 'is', उस: 'us', इन: 'in', उन: 'un',
  इसे: 'ise', उसे: 'use', इन्हें: 'inhein', उन्हें: 'unhein', इसका: 'iska', उसका: 'uska',
  जो: 'jo', जिस: 'jis', जिसे: 'jise', कोई: 'koi', कुछ: 'kuch', सब: 'sab', सभी: 'sabhi', सारा: 'saara', सारी: 'saari', सारे: 'saare',
  क्या: 'kya', क्यों: 'kyun', क्योंकि: 'kyunki', कैसे: 'kaise', कैसा: 'kaisa', कैसी: 'kaisi',
  कहाँ: 'kahan', कहां: 'kahan', कब: 'kab', कौन: 'kaun', किस: 'kis', किसने: 'kisne', किसको: 'kisko', कितना: 'kitna', कितनी: 'kitni', कितने: 'kitne',
  है: 'hai', हैं: 'hain', था: 'tha', थी: 'thi', थे: 'the', हो: 'ho', हूँ: 'hoon', हु: 'hu',
  होता: 'hota', होती: 'hoti', होते: 'hote', होगा: 'hoga', होगी: 'hogi', होंगे: 'honge', होना: 'hona',
  नहीं: 'nahi', न: 'na', मत: 'mat', हाँ: 'haan', हां: 'haan', जी: 'ji',
  और: 'aur', या: 'ya', लेकिन: 'lekin', मगर: 'magar', पर: 'par', पे: 'pe', अगर: 'agar', तो: 'toh',
  भी: 'bhi', ही: 'hi', तक: 'tak', से: 'se', में: 'mein', मे: 'me', को: 'ko', का: 'ka', की: 'ki', के: 'ke', ने: 'ne',
  लिए: 'liye', साथ: 'saath', बिना: 'bina', बारे: 'baare', ऊपर: 'upar', नीचे: 'neeche', अंदर: 'andar', बाहर: 'bahar',
  पहले: 'pehle', बाद: 'baad', अभी: 'abhi', अब: 'ab', आज: 'aaj', कल: 'kal', फिर: 'phir', हमेशा: 'hamesha', कभी: 'kabhi',
  बहुत: 'bahut', ज्यादा: 'zyada', कम: 'kam', थोड़ा: 'thoda', थोड़ी: 'thodi', थोड़े: 'thode', बिलकुल: 'bilkul', बिल्कुल: 'bilkul', सिर्फ: 'sirf', बस: 'bas',

  // Common Verbs & Creator Actions
  करना: 'karna', करते: 'karte', करता: 'karta', करती: 'karti', किया: 'kiya', करो: 'karo', करेंगे: 'karenge', कर: 'kar',
  सकते: 'sakte', सकता: 'sakta', सकती: 'sakti', चाहिए: 'chahiye', पड़ेगा: 'padega',
  देखेंगे: 'dekhenge', देखना: 'dekhna', देखो: 'dekho', देखा: 'dekha', देखते: 'dekh-te',
  सीखेंगे: 'seekhenge', सीखना: 'seekhna', सीखो: 'seekho', सीखा: 'seekha',
  बनाएंगे: 'banayenge', बनाना: 'banana', बनाओ: 'banao', बनाया: 'banaya', बनता: 'banta', बन: 'ban',
  समझेंगे: 'samjhenge', समझना: 'samajhna', समझो: 'samjho', समझा: 'samjha', समझ: 'samajh',
  बताता: 'batata', बताऊंगा: 'bataunga', बताओ: 'batao', बताया: 'bataya', बोलो: 'bolo', बोला: 'bola', कहते: 'kehte', कहा: 'kaha',
  मिलता: 'milta', मिलेगा: 'milega', मिला: 'mila', जाना: 'jaana', जाता: 'jaata', जाते: 'jaate', गया: 'gaya', गए: 'gaye', जाओ: 'jao',
  आता: 'aata', आते: 'aate', आया: 'aaya', आओ: 'aao', आएगा: 'aayega',
  लगता: 'lagta', लगेगा: 'lagega', लगा: 'laga', रहो: 'raho', रहा: 'raha', रही: 'rahi', रहे: 'rahe',
  देना: 'dena', दिया: 'diya', देते: 'dete', लेना: 'lena', लिया: 'liya', लेते: 'lete', लो: 'lo', दो: 'do',
  सोचो: 'socho', सोचना: 'sochna', सोचते: 'sochte', सोचा: 'socha',
  होगा: 'hoga', हुआ: 'hua', हुई: 'hui', हुए: 'hue',
  रखो: 'rakho', रखना: 'rakhna', रखा: 'rakha', चलाओ: 'chalao', चलता: 'chalta', चलते: 'chalte',

  // Life, Business, Motivation, Love & Tech Creator Words
  ज़िंदगी: 'zindagi', जिंदगी: 'zindagi', जीवन: 'jeevan', समय: 'samay', वक्त: 'waqt',
  गलती: 'galti', गलतियां: 'galtiyan', गलतियाँ: 'galtiyan',
  सफलता: 'safalta', कामयाबी: 'kamyabi', मेहनत: 'mehnat', कोशिश: 'koshish', हार: 'haar', जीत: 'jeet',
  प्यार: 'pyaar', मोहब्बत: 'mohabbat', दिल: 'dil', रिश्ता: 'rishta', रिश्ते: 'rishte', भरोसा: 'bharosa', अकेलापन: 'akelapan',
  पैसा: 'paisa', पैसे: 'paise', रुपये: 'rupaye', करोड़: 'crore', लाख: 'laakh', हज़ार: 'hazaar', हजार: 'hazaar',
  दुनिया: 'duniya', लोग: 'log', लोगों: 'logon', इंसान: 'insaan', आदमी: 'aadmi', दोस्त: 'dost',
  तरीका: 'tareeka', तरीके: 'tareeke', तरीकों: 'tareekon', पांच: 'paanch', पाँच: 'paanch', एक: 'ek', दो: 'do', तीन: 'teen', चार: 'chaar',
  बात: 'baat', बातें: 'baatein', कहानी: 'kahani', सच: 'sach', झूठ: 'jhooth',
  अच्छा: 'accha', अच्छी: 'acchi', अच्छे: 'acche', बढ़िया: 'badhiya', शानदार: 'shandaar', जबरदस्त: 'zabardast',
  सही: 'sahi', गलत: 'galat', ज़रूरी: 'zaroori', जरूरी: 'zaroori', आसान: 'aasaan', मुश्किल: 'mushkil',
  नया: 'naya', नई: 'nayi', नए: 'naye', बड़ा: 'bada', बड़ी: 'badi', बड़े: 'bade', छोटा: 'chhota',
  काम: 'kaam', चीज़: 'cheez', चीज: 'cheez', चीजें: 'cheezein', चीज़ें: 'cheezein',

  // English loanwords commonly transcribed in Devanagari by Whisper
  वीडियो: 'video', वीडियोस: 'videos', वीडियोज़: 'videos',
  एडिटिंग: 'editing', एडिट: 'edit', एडिटर: 'editor',
  चैनल: 'channel', सब्सक्राइबर: 'subscriber', सब्सक्राइब: 'subscribe',
  रील्स: 'Reels', रील: 'Reel', शॉर्ट्स: 'Shorts', यूट्यूब: 'YouTube', इंस्टाग्राम: 'Instagram',
  सक्सेस: 'success', फेलियर: 'failure', माइंडसेट: 'mindset', मोटिवेशन: 'motivation', मोटिवेशनल: 'motivational',
  बिजनेस: 'business', कंपनी: 'company', स्टार्टअप: 'startup', मार्केटिंग: 'marketing', ब्रांड: 'brand',
  ऑटोमेशन: 'automation', ऑटोमेटिक: 'automatic', एआई: 'AI', टेक: 'tech', टेक्नोलॉजी: 'technology',
  ग्राफिक्स: 'graphics', ग्राफिक: 'graphic', मोशन: 'motion', एनिमेशन: 'animation', टेम्पलेट: 'template',
  ट्रांजिशन: 'transition', ट्रांजिशंस: 'transitions', कैप्शन: 'caption', कैप्शंस: 'captions',
  पॉडकास्ट: 'podcast', हुक: 'hook', वायरल: 'viral', कंटेंट: 'content', क्रिएटर: 'creator',
  स्क्रिप्ट: 'script', साउंड: 'sound', म्यूजिक: 'music', बैकग्राउंड: 'background', क्वालिटी: 'quality',
  क्लिप: 'clip', क्लिप्स: 'clips', स्क्रीन: 'screen', मोबाइल: 'mobile', लैपटॉप: 'laptop',
  गेमिंग: 'gaming', गेम: 'game', सिनेमैटिक: 'cinematic', स्टाइल: 'style', थीम: 'theme',
  मैप: 'map', चार्ट: 'chart', डेटा: 'data', नंबर: 'number', परसेंट: 'percent',
  एलन: 'Elon', मस्क: 'Musk', टेस्ला: 'Tesla', स्पेसएक्स: 'SpaceX', गूगल: 'Google',
  बेंगलुरु: 'Bengaluru', दिल्ली: 'Delhi', मुंबई: 'Mumbai', इंडिया: 'India', भारत: 'Bharat',
};

const INDEP_VOWELS = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'e',
};

const CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h',
  'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f', 'य़': 'y',
};

const MATRAS = {
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e',
};

const DEVANAGARI_DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

const HALANT = '्';
const NUKTA = '़';
const ANUSVARA = 'ं';
const CHANDRABINDU = 'ँ';
const VISARGA = 'ः';

function transliterateDevanagariCore(core) {
  if (HINGLISH_DICT[core]) {
    return HINGLISH_DICT[core];
  }

  let out = '';
  const chars = Array.from(core);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (DEVANAGARI_DIGITS[ch]) {
      out += DEVANAGARI_DIGITS[ch];
      continue;
    }
    if (INDEP_VOWELS[ch]) {
      out += INDEP_VOWELS[ch];
      continue;
    }

    // Handle consonant + optional nukta
    let consKey = ch;
    let step = 0;
    if (chars[i + 1] === NUKTA && CONSONANTS[ch + NUKTA]) {
      consKey = ch + NUKTA;
      step = 1;
    }

    if (CONSONANTS[consKey]) {
      out += CONSONANTS[consKey];
      const nextIdx = i + step + 1;
      const next = chars[nextIdx];
      if (next === HALANT) {
        i = nextIdx;
      } else if (next && MATRAS[next]) {
        out += MATRAS[next];
        i = nextIdx;
      } else {
        // Inherent schwa 'a' unless at end of word (schwa deletion in Hindi)
        const isLast = nextIdx >= chars.length;
        if (!isLast) {
          out += 'a';
        }
        i += step;
      }
      continue;
    }

    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      const next = chars[i + 1];
      const labial = next && ['प', 'फ', 'ब', 'भ', 'म'].includes(next);
      out += labial ? 'm' : 'n';
      continue;
    }

    if (ch === VISARGA) {
      out += 'h';
      continue;
    }

    out += ch;
  }

  return out;
}

const HAS_DEVANAGARI = /[\u0900-\u097F]/;

export function toHinglishWord(word) {
  if (!word) return '';
  const trimmed = String(word).trim();
  if (!HAS_DEVANAGARI.test(trimmed)) {
    return trimmed;
  }

  // Separate leading/trailing punctuation
  const match = trimmed.match(/^([^\u0900-\u097FA-Za-z0-9]*)([\u0900-\u097FA-Za-z0-9-]+)([^\u0900-\u097FA-Za-z0-9]*)$/);
  if (!match) {
    return transliterateDevanagariCore(trimmed);
  }
  const [, pre, core, post] = match;
  if (HINGLISH_DICT[core]) {
    return `${pre}${HINGLISH_DICT[core]}${post}`;
  }

  // Handle hyphenated Devanagari words
  const converted = core
    .split('-')
    .map((part) => (HAS_DEVANAGARI.test(part) ? transliterateDevanagariCore(part) : part))
    .join('-');

  return `${pre}${converted}${post}`;
}

export function cleanWhisperHinglish(text) {
  if (!text) return '';
  let out = String(text)
    .replace(/\uFFFD/g, '')
    .replace(/।/g, '.')
    .replace(/\s+/g, ' ')
    .trim();

  const PHONETIC_REPLACEMENTS = [
    [/\bmi?ch\w*ol\s+phan[dt]s?\b/gi, 'Mutual Fund'],
    [/\bmi?ch\w*al\s+phan[dt]s?\b/gi, 'Mutual Fund'],
    [/\bmi?ch\w*ol\b/gi, 'Mutual'],
    [/\b(?:en|in)teks\s+phan[dt]s?\b/gi, 'Index Fund'],
    [/\b(?:en|in)deks\s+phan[dt]s?\b/gi, 'Index Fund'],
    [/\b(?:en|in)teks\b/gi, 'Index'],
    [/\b(?:en|in)deks\b/gi, 'Index'],
    [/\bphan[dt]\b/gi, 'Fund'],
    [/\bniphti\s*(?:phiphti|50)?\b/gi, 'NIFTY 50'],
    [/\bnifty\s*phiphti\b/gi, 'NIFTY 50'],
    [/\beka?sh\w*ans\s+resee?\s*hoon?\b/gi, 'Expense Ratio'],
    [/\bekse?pans\s+reshiyo\b/gi, 'Expense Ratio'],
    [/\beka?sh\w*ans\b/gi, 'Expense'],
    [/\bresee\b/gi, 'Ratio'],
    [/\briskh\b/gi, 'Risk'],
    [/\bshtok\b/gi, 'stock'],
    [/\bstok\b/gi, 'stock'],
    [/\bmainejar\b/gi, 'manager'],
    [/\bpar[at]t?mens\b/gi, 'performance'],
    [/\bbhehatar\b/gi, 'behtar'],
    [/\bkhushish\b/gi, 'koshish'],
    [/\bdar\s*sar\b/gi, 'Darasal'],
    [/\bisaliya\b/gi, 'Isiliye'],
    [/\bjab\s*ki\b/gi, 'Jabki'],
    [/\bsamavajana\b/gi, 'samajhna'],
    [/\bjarootee\b/gi, 'zaroori'],
    [/\bekee\s+cheeze\b/gi, 'ek hi cheez hai'],
    [/\bekee\b/gi, 'ek hi'],
    [/\bcheeze\b/gi, 'cheez hai'],
    [/\baaee\s+ye\s+janate\b/gi, 'aaiye jaante'],
    [/\bjanate\b/gi, 'jaante'],
    [/\bteke\s+ris\s+mein\b/gi, 'ismein'],
    [/\bapane\s+marajee\b/gi, 'apni marzi'],
    [/\bapane\b/gi, 'apni'],
    [/\bmarajee\b/gi, 'marzi'],
    [/\bchoonta\b/gi, 'chunta'],
    [/\btareke\b/gi, 'tareeke'],
    [/\byee\s+hai\b/gi, 'hi hai'],
    [/\bfalo\b/gi, 'Follow'],
    [/\bsabskraib\b/gi, 'Subscribe'],
    // Storytelling / trading speech cleanup
    [/\bbagte\s+badbade\b/gi, 'bahut bade'],
    [/\bbadbade\b/gi, 'bade bade'],
    [/\bdivergence\s+trading\b/gi, 'revenge trading'],
    [/\bstoploss\b/gi, 'Stop Loss'],
    [/\baane\s+ki\s+dua\b/gi, 'intezaar'],
    [/\bdobara\s+aaya\b/gi, 'dobara wapas aaya'],
    [/\b(?:ik|ek)\s+laraka\b/gi, 'ek ladka'],
    [/\blaraka\b/gi, 'ladka'],
    [/\blaraken\b/gi, 'ladke'],
    [/\bbagatee\b/gi, 'bahut'],
    [/\bsabane\b/gi, 'sapne'],
    [/\b(?:shtok|shtart|stock)\s+(?:maraket|market|marke[td])\b/gi, 'stock market'],
    [/\bmaraket\b/gi, 'market'],
    [/\bshtart\b/gi, 'stock'],
    [/\bis\s+tat\s+kiya\b/gi, 'start kiya'],
    [/\bshtopaloj\b/gi, 'Stop Loss'],
    [/\bshtargalojee\b/gi, 'psychology'],
    [/\bshtartejee\b/gi, 'strategy'],
    [/\bimoshan\b/gi, 'emotion'],
    [/\bkantrol\b/gi, 'control'],
    [/\bprophit\b/gi, 'profit'],
    [/\bprosis\b/gi, 'process'],
    [/\bmahee\s+hun+\b/gi, 'main hi hoon'],
    [/\bsapalata\b/gi, 'safalta'],
    [/\bmatalap\b/gi, 'matlab'],
    [/\bniyandaran\b/gi, 'niyantran'],
    [/\bkud\s+par\b/gi, 'khud par'],
    [/\bchote\s+chote\b/gi, 'chhote chhote'],
  ];

  for (const [re, rep] of PHONETIC_REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function toHinglishText(text) {
  if (!text) return '';
  const converted = String(text)
    .replace(/\uFFFD/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => toHinglishWord(w))
    .join(' ')
    .replace(/\s+([.,!?;:])/g, '$1');
  return cleanWhisperHinglish(converted);
}

export function normalizeHinglishWords(words = []) {
  // First convert every token to Roman Hinglish, then apply phrase-level cleanup across sliding pairs
  const rough = words
    .map((w) => ({
      ...w,
      text: toHinglishWord(w.text).replace(/\uFFFD/g, ''),
    }))
    .filter((w) => w.text.length > 0);

  const result = [];
  for (let i = 0; i < rough.length; i++) {
    const cur = rough[i];
    const next = rough[i + 1];
    if (next) {
      const pair = `${cur.text} ${next.text}`;
      const cleanedPair = cleanWhisperHinglish(pair);
      if (cleanedPair !== pair) {
        const parts = cleanedPair.split(/\s+/).filter(Boolean);
        const startMs = cur.startMs || 0;
        const endMs = Math.max(startMs + 100, next.endMs || cur.endMs || 0);
        const step = Math.floor((endMs - startMs) / Math.max(1, parts.length));
        parts.forEach((p, idx) => {
          result.push({ text: p, startMs: startMs + idx * step, endMs: startMs + (idx + 1) * step });
        });
        i++;
        continue;
      }
    }

    const cleanedSingle = cleanWhisperHinglish(cur.text);
    if (!cleanedSingle) continue;
    const parts = cleanedSingle.split(/\s+/).filter(Boolean);
    const startMs = cur.startMs || 0;
    const endMs = Math.max(startMs + 80, cur.endMs || startMs + 150);
    const step = Math.floor((endMs - startMs) / Math.max(1, parts.length));
    parts.forEach((p, idx) => {
      result.push({ text: p, startMs: startMs + idx * step, endMs: startMs + (idx + 1) * step });
    });
  }
  return result;
}
