/**
 * Lumaa Home Master Article Quality & Compliance Verifier
 * Enforces Zero AI Words, Zero AI Sentence Formulas, Zero Comma-And,
 * Heading Hierarchy, Word Count, and Metadata standards.
 */

export const BANNED_AI_WORDS = [
  "delve", "delves", "delving",
  "elevate", "elevates", "elevating",
  "tapestry", "tapestries",
  "testament",
  "blueprint", "blueprints",
  "framework", "frameworks",
  "anatomy",
  "champions",
  "furthermore",
  "moreover",
  "timeless",
  "curated", "curate", "curating",
  "seamlessly", "seamless",
  "nestled", "nestle", "nestling",
  "sophisticated",
  "game-changer", "game-changing",
  "robust",
  "beacon",
  "unlock", "unlocks", "unlocking",
  "pivotal",
  "replicate", "replicates",
  "superior",
  "substantial",
  "demanding",
  "telegraph", "telegraphing", "telegraphs",
  "straightforward",
  "meticulous", "meticulously",
  "bespoke",
  "realm", "realms",
  "foster", "fosters", "fostering",
  "harness", "harnesses", "harnessing",
  "leverage", "leveraging", "leverages",
  "navigate", "navigating", "navigates",
  "embark", "embarking", "embarks",
  "unveil", "unveils", "unveiling",
  "showcase", "showcases", "showcasing",
  "paramount",
  "paradigm", "paradigms",
  "cornerstone", "cornerstones",
  "myriad", "myriads",
  "nuance", "nuances",
  "resonate", "resonates", "resonating",
  "vibrant",
  "captivating",
  "breathtaking", "breath-taking",
  "revolutionize", "revolutionise", "revolutionizing", "revolutionising",
  "sanctuary", "sanctuaries",
  "cocoon", "cocoons", "cocooning",
  "visual poise",
  "holistic", "holistically",
  "synergy", "synergies",
  "indispensable",
  "quintessential",
  "epitome",
  "treasure trove",
  "plethora",
  "effortless", "effortlessly",
  "frictionless",
  "transformative",
  "invaluable",
  "profound", "profoundly",
  "unparalleled",
  "unrivaled", "unrivalled",
  "exquisite", "exquisitely",
  "stunning", "stunningly",
  "versatile", "versatility",
  "comprehensive", "comprehensively",
  "dynamic",
  "reimagine", "reimagines", "reimagining", "reimagined",
  "transcend", "transcends", "transcending",
  "encapsulate", "encapsulates", "encapsulating",
  "epitomize", "epitomizes", "epitomizing", "epitomise", "epitomises", "epitomising",
  "illuminate", "illuminates", "illuminating",
  "haven", "havens",
  "oasis",
  "nexus",
  "symbiosis", "symbiotic",
  "symphony", "symphonies",
  "panoply",
  "boast", "boasts", "boasting",
  "supercharge", "supercharges", "supercharging",
  "demystify", "demystifies", "demystifying",
  "humble",
  "bulletproof",
  "gleaming",
  "centrepiece", "centerpiece", "centrepieces", "centerpieces",
  "showroom", "showrooms",
  "hydrophobic",
  "conquer", "conquering", "conquers",
  "adopt", "adopting", "adopts",
  "vital", "vitally",
  "essential", "essentially",
  "crucial", "crucially",
  "monolithic",
  "silhouette", "silhouettes",
  "aesthetic", "aesthetics", "aesthetically",
  "enduring",
  "harmonising", "harmonizing", "harmonise", "harmonize",
  "alabaster",
  "storied",
  "unmatched",
  "commitment",
  "resurrect", "resurrects", "resurrecting",
  "cloud-like",
  "sweet spot", "sweet spots",
  "plushness",
  "resilience", "resilient",
  "merely",
  "quicksand",
  "viscoelastic",
  "dampening",
  "plush",
  "luxurious",
  "opulent",
  "indulgent",
  "enveloping",
  "sumptuous",
  "tactile",
  "pinnacle",
  "sublime",
  "underpin", "underpins", "underpinning",
  "masterclass",
  "ultimate",
  "exceptional", "exceptionally",
  "remarkable", "remarkably",
  "genuinely",
  "grounded",
  "three-dimensional",
  "verifies", "verify",
  "subtle", "subtly",
  "stark",
  "muted",
  "heritage",
  "delicate",
  "alongside",
  "adjoining",
  "orientation",
  "motif", "motifs",
  "backdrop",
  "crisp",
  "effortless",
  "immersive",
  "dramatic",
  "real-world",
  "trade-off", "trade-offs",
  "recessed",
  "strictly",
  "sliver",
  "neaten",
  "beforehand",
  "compromise", "compromises",
  "uniform",
  "permanence",
  "discreet",
  "inexpensive",
  "cavity", "cavities",
  "carcass",
  "footprint",
  "quirk", "quirks",
  "jagged",
  "portable",
  "upfront",
  "brassware",
  "high-grade",
  "purpose-made",
  "symmetrical",
  "noticeably",
  "concealed",
  "virtually",
  "generous",
  "guesswork",
  "illusion",
  "artificial",
  "hairline",
  "mitring",
  "boxy",
  "snag",
  "heaps",
  "drape",
  "drapes",
  "pinpricks"
];

export const BANNED_AI_PATTERNS = [
  { pattern: /\bcalm permanence\b/i, label: "calm permanence" },
  { pattern: /\bdesign rhythm\b/i, label: "design rhythm" },
  { pattern: /\bbridges? the gap\b/i, label: "bridge the gap" },
  { pattern: /\bmassive blocks\b/i, label: "massive blocks" },
  { pattern: /\bsheer (physical )?weight\b/i, label: "sheer weight" },
  { pattern: /\bserious financial commitment\b/i, label: "serious financial commitment" },
  { pattern: /\bflexible comfort layer\b/i, label: "flexible comfort layer" },
  { pattern: /\bstructural foundation\b/i, label: "structural foundation" },
  { pattern: /\bfall into (two|three) categories\b/i, label: "fall into categories" },
  { pattern: /\bproduct descriptions rarely mention\b/i, label: "product descriptions rarely mention" },
  { pattern: /\bthis is simply false\b/i, label: "this is simply false" },
  { pattern: /\bthe first issue is\b/i, label: "the first issue is" },
  { pattern: /\bthe second annoyance is\b/i, label: "the second annoyance is" },
  { pattern: /\bcommon trap\b/i, label: "common trap" },
  { pattern: /\bendless sinkage\b/i, label: "endless sinkage" },
  { pattern: /\bpushback support\b/i, label: "pushback support" },
  { pattern: /\bat its core\b/i, label: "at its core" },
  { pattern: /\bthe biggest mistake\b/i, label: "the biggest mistake" },
  { pattern: /\bmany people wonder\b/i, label: "many people wonder" },
  { pattern: /\bif you want to know\b/i, label: "if you want to know" },
  { pattern: /\bwhether you(?:'re| are)\b/i, label: "whether you are/you're" },
  { pattern: /\bcomes down to\b/i, label: "comes down to" },
  { pattern: /\bin today'?s (fast-paced|world|market|modern)\b/i, label: "in today's world" },
  { pattern: /\bnot only\b.*?\bbut also\b/i, label: "not only ... but also" },
  { pattern: /\bnot only\b.*?\bbut\b/i, label: "not only ... but" },
  { pattern: /\bnot just\b.*?\bbut\b/i, label: "not just ... but" },
  { pattern: /\bwhen it comes to\b/i, label: "when it comes to" },
  { pattern: /\bit is worth (noting|remembering|mentioning)\b/i, label: "it is worth noting/remembering" },
  { pattern: /\bit is (important|essential|crucial|vital) to (remember|note|keep in mind)\b/i, label: "it is important/essential to note" },
  { pattern: /\bkeep\b.{0,35}\bin mind\b/i, label: "keep ... in mind" },
  { pattern: /\bever wondered\b/i, label: "ever wondered" },
  { pattern: /\bwith a little planning\b/i, label: "with a little planning" },
  { pattern: /\bwith just a few\b/i, label: "with just a few" },
  { pattern: /\blook(ing)? to (transform|make the most of|elevate)\b/i, label: "looking to transform" },
  { pattern: /\bby following these (tips|steps|ideas)\b/i, label: "by following these tips" },
  { pattern: /\bin essence\b/i, label: "in essence" },
  { pattern: /\babove all else\b/i, label: "above all else" },
  { pattern: /\ball in all\b/i, label: "all in all" },
  { pattern: /\bin summary\b/i, label: "in summary" },
  { pattern: /\bto sum up\b/i, label: "to sum up" },
  { pattern: /\bat the end of the day\b/i, label: "at the end of the day" },
  { pattern: /\bnow that we have covered\b/i, label: "now that we have covered" },
  { pattern: /\bremember,? your home is\b/i, label: "remember, your home is" },
  { pattern: /\bin conclusion\b/i, label: "in conclusion" },
  { pattern: /\blook no further\b/i, label: "look no further" },
  { pattern: /\bwithout further ado\b/i, label: "without further ado" },
  { pattern: /\bit goes without saying\b/i, label: "it goes without saying" },
  { pattern: /\bneedless to say\b/i, label: "needless to say" },
  { pattern: /\bin a world where\b/i, label: "in a world where" },
  { pattern: /\bserves as a testament\b/i, label: "serves as a testament" },
  { pattern: /\ba rich tapestry\b/i, label: "a rich tapestry" },
  { pattern: /\bfor those (looking|seeking|wanting)\b/i, label: "for those looking/seeking" },
  { pattern: /,\s+plus\b/i, label: "robotic ', plus' replacement" },
  { pattern: /\bbelow is a (clear|quick|simple) look\b/i, label: "below is a clear look" },
  { pattern: /\bcheck the table below\b/i, label: "check the table below" },
  { pattern: /\bfollow these (practical|simple) steps\b/i, label: "follow these practical steps" },
  { pattern: /\bneither .* is automatically right\b/i, label: "neither X is automatically right" },
  { pattern: /\btucked-in drape\b/i, label: "tucked-in drape" },
  { pattern: /\bduring transit\b/i, label: "during transit" },
  { pattern: /\bworlds apart\b/i, label: "worlds apart" },
  { pattern: /\bkinder on your wallet\b/i, label: "kinder on your wallet" },
  { pattern: /\bmoney well spent\b/i, label: "money well spent" },
  { pattern: /\bsolid (job|option|pick|choice)\b/i, label: "solid job/option" },
  { pattern: /\bsensible pick\b/i, label: "sensible pick" },
  { pattern: /\btug-of-war\b/i, label: "tug-of-war" },
  { pattern: /\bswear by\b/i, label: "swear by" },
  { pattern: /\bhere'?s a trick\b/i, label: "here's a trick" },
  { pattern: /\bwalk down any\b/i, label: "walk down any" },
  { pattern: /\bdon'?t panic\b/i, label: "don't panic" },
  { pattern: /\bsteer clear of\b/i, label: "steer clear of" },
  { pattern: /\bbe honest about\b/i, label: "be honest about" },
  { pattern: /\bwithout hassle\b/i, label: "without hassle" },
  { pattern: /\bfocal point\b/i, label: "focal point" },
  { pattern: /\bbalanced warmth\b/i, label: "balanced warmth" },
  { pattern: /\bquiet (colour|color|stripes|tone|tones)\b/i, label: "quiet colour/stripes" },
  { pattern: /\bties the (house|room|space) together\b/i, label: "ties the house together" },
  { pattern: /\bchasing (short-lived )?trends\b/i, label: "chasing trends" },
  { pattern: /\bdecorating regrets\b/i, label: "decorating regrets" },
  { pattern: /\blean away from\b/i, label: "lean away from" },
  { pattern: /\bwrestling with\b/i, label: "wrestling with" },
  { pattern: /\bclassic diy headache\b/i, label: "classic DIY headache" },
  { pattern: /\bhunting for\b/i, label: "hunting for" },
  { pattern: /\bharsh colour breaks\b/i, label: "harsh colour breaks" },
  { pattern: /\bdecides how messy\b/i, label: "decides how messy" },
  { pattern: /\bwrap the whole room\b/i, label: "wrap the whole room" },
  { pattern: /\bhidden traps?\b/i, label: "hidden trap(s)" },
  { pattern: /\bglossy product pages\b/i, label: "glossy product pages" },
  { pattern: /\bthe downside is simple\b/i, label: "the downside is simple" },
  { pattern: /\bthe biggest misunderstanding\b/i, label: "the biggest misunderstanding" },
  { pattern: /\bthe fastest way to\b/i, label: "the fastest way to" },
  { pattern: /\bthe easiest habit\b/i, label: "the easiest habit" },
  { pattern: /\bvanish(es)? into\b/i, label: "vanish into" },
  { pattern: /\bwithout wrecking\b/i, label: "without wrecking" },
  { pattern: /\bthere is a big catch\b/i, label: "there is a big catch" },
  { pattern: /\bdiy sheets\b/i, label: "DIY sheets" },
  { pattern: /\bcalming echo\b/i, label: "calming echo" },
  { pattern: /\bout of sight\b/i, label: "out of sight" },
  { pattern: /\bblend(s)? straight into\b/i, label: "blend straight into" },
  { pattern: /\bleave it untouched\b/i, label: "leave it untouched" },
  { pattern: /\bstill, plenty of\b/i, label: "still, plenty of" },
  { pattern: /\bearns? its money\b/i, label: "earns its money" },
  { pattern: /\bhonest downside\b/i, label: "honest downside" },
  { pattern: /\bsecond pair of hands\b/i, label: "second pair of hands" },
  { pattern: /\bwill live\b/i, label: "will live" },
  { pattern: /\bhugs? (both|the) walls?\b/i, label: "hugs the wall" },
  { pattern: /\bnoticeable difference\b/i, label: "noticeable difference" },
  { pattern: /\binsist on\b/i, label: "insist on" },
  { pattern: /\bbefore you open a single\b/i, label: "before you open a single" },
  { pattern: /\bdamp headache\b/i, label: "damp headache" },
  { pattern: /\bcatches out\b/i, label: "catches out" },
  { pattern: /\bevery (square metre|inch) counts\b/i, label: "every square metre/inch counts" },
  { pattern: /\bfighting a dirty\b/i, label: "fighting a dirty" },
  { pattern: /\bsmartest (daily )?choice\b/i, label: "smartest choice" },
  { pattern: /\bdust traps?\b/i, label: "dust trap(s)" },
  { pattern: /\bmagazine photos\b/i, label: "magazine photos" },
  { pattern: /\bbrings (two|three|four) big problems\b/i, label: "brings X big problems" },
  { pattern: /\bknees tucked\b/i, label: "knees tucked" },
  { pattern: /\bmulti-day labour\b/i, label: "multi-day labour" },
  { pattern: /\bpeople often ask\b/i, label: "people often ask" },
  { pattern: /\bif you wonder\b/i, label: "if you wonder" },
  { pattern: /\bwhen you look up\b/i, label: "when you look up" },
  { pattern: /\bbreathing room\b/i, label: "breathing room" },
  { pattern: /\bsolves that problem\b/i, label: "solves that problem" },
  { pattern: /\bmakes (all the difference|life much easier)\b/i, label: "makes all the difference" },
  { pattern: /\bswallow(s)? up\b/i, label: "swallow up" },
  { pattern: /\bhuge relief\b/i, label: "huge relief" },
  { pattern: /\bstuffed full\b/i, label: "stuffed full" },
  { pattern: /\bof the .* type\b/i, label: "of the X type" },
  { pattern: /\bpulls? off\b/i, label: "pull off" },
  { pattern: /\bfools? the eye\b/i, label: "fool the eye" },
  { pattern: /\bswallow glare\b/i, label: "swallow glare" },
  { pattern: /\bskims? across\b/i, label: "skim across" },
  { pattern: /\bdead (straight|level|upright)\b/i, label: "dead straight/level/upright" },
  { pattern: /\bfaint whisper\b/i, label: "faint whisper" },
  { pattern: /\bglowing (dots|border|points)\b/i, label: "glowing dots/border" },
  { pattern: /\bsilent hazard\b/i, label: "silent hazard" },
  { pattern: /\bshuts? down almost all\b/i, label: "shuts down almost all" },
  { pattern: /\bstraight answers to\b/i, label: "straight answers to" },
  { pattern: /\bcatch(es)? .* by surprise\b/i, label: "catches by surprise" }
];

export function verifyArticle(article) {
  const issues = [];

  // Extract all text
  let fullText = `${article.title || ""} ${article.excerpt || ""} ${article.metaDescription || ""}`;
  (article.content || []).forEach(s => {
    fullText += ` ${s.heading || ""} ${s.body || ""}`;
    if (s.table) {
      fullText += ` ${(s.table.headers || []).join(" ")}`;
      (s.table.rows || []).forEach(r => {
        fullText += ` ${r.join(" ")}`;
      });
    }
  });
  (article.faqs || []).forEach(f => {
    fullText += ` ${f.question || ""} ${f.answer || ""}`;
  });

  // 1. Word count
  const words = fullText.trim().split(/\s+/).length;
  if (words < 1800) {
    issues.push(`Word count too low: ${words} words (Required: >= 1800).`);
  }

  // 2. Comma-and check
  const commaAndMatches = fullText.match(/,\s+and\b/gi) || [];
  if (commaAndMatches.length > 0) {
    issues.push(`Found ${commaAndMatches.length} occurrences of comma before and (', and').`);
  }

  // 3. Banned AI Words
  const foundBannedWords = BANNED_AI_WORDS.filter(w => new RegExp(`\\b${w}\\b`, "i").test(fullText));
  if (foundBannedWords.length > 0) {
    issues.push(`Found banned AI words: ${foundBannedWords.join(", ")}`);
  }

  // 4. Banned AI Sentence Patterns
  const foundPatterns = BANNED_AI_PATTERNS.filter(p => p.pattern.test(fullText)).map(p => p.label);
  if (foundPatterns.length > 0) {
    issues.push(`Found AI sentence formulas: ${foundPatterns.join(", ")}`);
  }

  // 5. Bolded keywords (**keyword**)
  if (/\*\*[^*]{3,40}\*\*/.test(fullText)) {
    const boldMatches = fullText.match(/\*\*[^*]+\*\*/g) || [];
    issues.push(`Found bold formatting: ${boldMatches.slice(0, 3).join(", ")}`);
  }

  // 6. Meta Title Check
  if (!article.title) {
    issues.push("Missing title.");
  } else {
    if (article.title.length > 60) {
      issues.push(`Meta Title too long: ${article.title.length} chars (Max 60).`);
    }
    if (article.title.includes(":")) {
      issues.push("Meta Title contains forbidden colon (':').");
    }
  }

  // 7. Meta Description Check
  if (!article.metaDescription) {
    issues.push("Missing metaDescription.");
  } else {
    if (/^(learn how|discover|explore)\b/i.test(article.metaDescription)) {
      issues.push("Meta Description starts with forbidden opener (Learn how / Discover / Explore).");
    }
    if (/,\s+and\b/i.test(article.metaDescription)) {
      issues.push("Meta Description contains forbidden ', and'.");
    }
  }

  // 8. FAQs Check
  const faqs = article.faqs || [];
  if (faqs.length < 5 || faqs.length > 7) {
    issues.push(`FAQ count issue: found ${faqs.length} FAQs (Required: 5 to 7).`);
  }
  const faqsWithoutQuestionMark = faqs.filter(f => !f.question.trim().endsWith("?"));
  if (faqsWithoutQuestionMark.length > 0) {
    issues.push(`${faqsWithoutQuestionMark.length} FAQ questions do not end with '?'.`);
  }

  return {
    passed: issues.length === 0,
    wordCount: words,
    commaAndCount: commaAndMatches.length,
    foundBannedWords,
    foundPatterns,
    issues
  };
}
