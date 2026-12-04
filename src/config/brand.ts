import { INDIA_LANGUAGES, INDIA_STATES } from "./india-states";

export const BRAND = {
  name: "BawaalRank",
  tagline: "आपके शहर या जगह की टॉप लेवल गाली कौन-सी है?",
  shortTagline: "पूरे भारत का देसी मीटर",
  domain: "bawaalrank.in",
  handle: "@bawaalrank",
  description:
    "आपके शहर या जगह की टॉप लेवल गाली कौन-सी है? जानिए पूरे भारत (सभी 28 राज्यों व केंद्र शासित प्रदेशों) की सबसे ज़्यादा बोली जाने वाली देसी गालियाँ और स्लैंग — वोट करें और रैंकिंग देखें।",
  launchStates: INDIA_STATES,
  languages: INDIA_LANGUAGES,
  copy: {
    emptyRegion: "अभी यहाँ शांति है — पहला बवाल शब्द आप जोड़ें!",
    searchPlaceholder: "कोई भी शब्द या शहर खोजें... (भौकाल, बकलोल, भसड़, झक्कास)",
    disclaimer:
      "रैंकिंग केवल BawaalRank पर आए लोगों की भागीदारी दिखाती है — यह कोई वैज्ञानिक सर्वेक्षण नहीं है।",
  },
} as const;
