import type { GeminiAnalysis, Language, RedFlag, ScanType, Verdict } from '@scam-shield/shared';

interface LocalizedStrings {
  safeSummary: string;
  uncertainSummary: string;
  suspiciousSummaryPrefix: string;
  dangerousSummaryPrefix: string;
  safeWithFlagsPrefix: string;
  safeTip: string;
  riskTip: string;
  uncertainTip: string;
  actionsByVerdict: Record<Verdict, string[]>;
}

interface LocalizedFlagCopy {
  title: string;
  description: string;
}

const LOCALIZED_FLAGS: Record<Language, Record<string, LocalizedFlagCopy>> = {
  en: {
    'rule-otp-pin-request': {
      title: 'Asks for OTP, UPI PIN, or CVV',
      description:
        'Legitimate banks, NPCI, and UPI apps never ask you to share an OTP or enter your UPI PIN to receive money.',
    },
    'rule-remote-access': {
      title: 'Requests remote screen-sharing app',
      description:
        'Scammers use AnyDesk, TeamViewer, or QuickSupport to watch your screen and steal banking credentials.',
    },
    'rule-urgency-freeze': {
      title: 'Creates artificial urgency or account-freeze threat',
      description:
        'Phrases threatening immediate account suspension, KYC expiry, or SIM block pressure you into acting without verifying.',
    },
    'rule-upi-payment-lure': {
      title: 'Fake cashback, refund, or lottery reward',
      description:
        'Unsolicited prize, scratch-card, or cashback claims are classic lures to trick you into approving a debit.',
    },
    'rule-impersonation': {
      title: 'Mentions a bank, UPI provider, or government agency',
      description:
        'References trusted payment brands or regulators; verify any instructions directly in your official app.',
    },
    'rule-job-loan-scam': {
      title: 'Suspicious easy-income, task, or instant-loan offer',
      description:
        'Promises of guaranteed daily income for simple tasks or instant zero-document loans often demand upfront fees.',
    },
    'rule-payment-pressure': {
      title: 'Pressures immediate transfer or fee payment',
      description:
        'Demanding urgent UPI transfer, customs duty, or verification fee is a hallmark of social engineering.',
    },
    'rule-ceo-giftcard': {
      title: 'Urgent executive / boss gift-card or favor request',
      description:
        'Impersonating a manager or CEO to request confidential gift cards or urgent wire transfers is a common BEC scam.',
    },
    'rule-fake-invoice-callback': {
      title: 'Fake invoice or unauthorized auto-debit callback trap',
      description:
        'Scammers send fake renewal invoices or auto-debit alerts urging you to call a helpline to cancel and steal banking access.',
    },
    'rule-crypto-investment-lure': {
      title: 'Guaranteed-return crypto or UPI investment scheme',
      description:
        'Promises of guaranteed daily profits, doubled returns, or VIP trading groups are hallmarks of investment scams.',
    },
    'url-unsafe-or-internal': {
      title: 'Blocked or malformed link',
      description: 'The link uses an unsafe scheme or internal address.',
    },
    'url-ssrf-dns': {
      title: 'Link resolves to private or unresolvable network',
      description: 'This domain resolves to an internal/reserved IP address or failed safe DNS resolution.',
    },
    'url-credential-trick': {
      title: 'Deceptive @ credential trick in URL',
      description: 'Attackers place a trusted domain before "@" to hide the real destination.',
    },
    'url-ip-literal': {
      title: 'Raw IP address instead of domain name',
      description: 'Legitimate banks and UPI apps never send links using raw IP addresses.',
    },
    'url-punycode': {
      title: 'Lookalike internationalized domain (Punycode)',
      description: 'The domain uses hidden Unicode characters to imitate a trusted brand.',
    },
    'url-shortener': {
      title: 'Shortened link hides real destination',
      description: 'Scammers use URL shorteners in SMS/WhatsApp to mask phishing domains.',
    },
    'url-risky-tld': {
      title: 'High-risk domain extension',
      description: 'Cheap or disposable domain extensions are heavily abused in payment scams.',
    },
    'url-insecure-http': {
      title: 'Unencrypted HTTP link',
      description: 'Official banking and payment portals always use HTTPS encryption.',
    },
    'url-many-subdomains': {
      title: 'Excessive subdomains',
      description: 'Multiple subdomains are often used to make a fake site look official.',
    },
    'url-brand-impersonation': {
      title: 'Possible brand lookalike domain',
      description: 'The domain references a trusted brand name without matching an official domain.',
    },
    'url-suspicious-path': {
      title: 'Payment/KYC lure in link path',
      description: 'The URL path uses urgent payment, KYC, or reward keywords.',
    },
    'email-reply-mismatch': {
      title: 'Sender and Reply-To domains do not match',
      description: 'Replies are routed to a different domain than the claimed sender.',
    },
    'email-return-path-mismatch': {
      title: 'Return-Path domain mismatch',
      description: 'The bounce/return address differs from the claimed sender domain.',
    },
    'email-freemail-brand': {
      title: 'Official brand name using free email account',
      description: 'Banks and payment providers do not send official alerts from free webmail accounts.',
    },
    'email-auth-fail': {
      title: 'Email authentication check failed (SPF/DKIM/DMARC)',
      description: 'The sending server failed cryptographic verification, a strong sign of spoofing.',
    },
  },
  bn: {
    'rule-otp-pin-request': {
      title: 'OTP, UPI PIN বা CVV চাওয়া হয়েছে',
      description:
        'বৈধ ব্যাংক, NPCI বা UPI অ্যাপ কখনোই টাকা পাওয়ার জন্য OTP বা UPI PIN চায় না।',
    },
    'rule-remote-access': {
      title: 'স্ক্রিন-শেয়ারিং অ্যাপ ইনস্টল করতে বলা হয়েছে',
      description:
        'প্রতারকরা AnyDesk, TeamViewer বা QuickSupport ব্যবহার করে আপনার স্ক্রিন দেখে ব্যাংক তথ্য চুরি করে।',
    },
    'rule-urgency-freeze': {
      title: 'অ্যাকাউন্ট বন্ধ বা KYC-এর জরুরি ভয় দেখানো হয়েছে',
      description:
        '২৪ ঘণ্টায় অ্যাকাউন্ট বা SIM বন্ধের হুমকি দিয়ে যাচাই না করেই পদক্ষেপ নিতে চাপ দেওয়া হয়।',
    },
    'rule-upi-payment-lure': {
      title: 'ভুয়া ক্যাশব্যাক, রিফান্ড বা লটারির লোভ',
      description:
        'অপ্রত্যাশিত পুরস্কার, স্ক্র্যাচ কার্ড বা ক্যাশব্যাকের দাবি দেখিয়ে টাকা কেটে নেওয়ার ফাঁদ পাতা হয়।',
    },
    'rule-impersonation': {
      title: 'ব্যাংক, UPI বা সরকারি সংস্থার নাম ব্যবহার করা হয়েছে',
      description:
        'পরিচিত পেমেন্ট ব্র্যান্ডের নাম উল্লেখ আছে; যেকোনো নির্দেশনা সরাসরি অফিসিয়াল অ্যাপে যাচাই করুন।',
    },
    'rule-job-loan-scam': {
      title: 'সন্দেহজনক সহজ আয়, টাস্ক বা তাৎক্ষণিক লোনের অফার',
      description:
        'সহজ কাজে নিশ্চিত দৈনিক আয় বা বিনা কাগজপত্রে লোনের নামে অগ্রিম ফি দাবি করা হয়।',
    },
    'rule-payment-pressure': {
      title: 'তাৎক্ষণিক টাকা পাঠানো বা ফি দেওয়ার চাপ',
      description:
        'জরুরি UPI ট্রান্সফার, কাস্টমস ডিউটি বা ভেরিফিকেশন ফি চাওয়া প্রতারণার স্পষ্ট লক্ষণ।',
    },
    'rule-ceo-giftcard': {
      title: 'বস বা নির্বাহীর নামে জরুরি গিফট-কার্ড দাবি',
      description:
        'ম্যানেজার বা CEO সেজে গোপনে গিফট কার্ড বা জরুরি টাকা পাঠানোর অনুরোধ একটি পরিচিত BEC স্ক্যাম।',
    },
    'rule-fake-invoice-callback': {
      title: 'ভুয়া ইনভয়েস বা অটো-ডেবিট বাতিলের কল-ব্যাক ফাঁদ',
      description:
        'ভুয়া অটো-রিনিউয়াল বা টাকা কাটার বার্তা দিয়ে অজানা হেল্পলাইনে কল করিয়ে ব্যাংক অ্যাক্সেস নেওয়া হয়।',
    },
    'rule-crypto-investment-lure': {
      title: 'নিশ্চিত লাভের ক্রিপ্টো বা UPI বিনিয়োগ স্কিম',
      description:
        'দৈনিক নিশ্চিত লাভ, টাকা দ্বিগুণ বা VIP ট্রেডিং গ্রুপের লোভ দেখানো বিনিয়োগ প্রতারণার লক্ষণ।',
    },
    'url-unsafe-or-internal': {
      title: 'ব্লক করা বা ত্রুটিপূর্ণ লিঙ্ক',
      description: 'লিঙ্কটিতে অনিরাপদ স্কিম বা অভ্যন্তরীণ ঠিকানা রয়েছে।',
    },
    'url-ssrf-dns': {
      title: 'লিঙ্কটি প্রাইভেট বা অকার্যকর নেটওয়ার্কে যায়',
      description: 'এই ডোমেইনটি অভ্যন্তরীণ IP ঠিকানায় নির্দেশ করে বা নিরাপদ DNS যাচাইয়ে ব্যর্থ হয়েছে।',
    },
    'url-credential-trick': {
      title: 'URL-এ প্রতারণামূলক @ কৌশল',
      description: 'আসল গন্তব্য লুকাতে "@" চিহ্নের আগে পরিচিত ব্র্যান্ডের নাম বসানো হয়েছে।',
    },
    'url-ip-literal': {
      title: 'ডোমেইন নামের বদলে সরাসরি IP ঠিকানা',
      description: 'বৈধ ব্যাংক বা UPI অ্যাপ কখনোই সরাসরি IP ঠিকানার লিঙ্ক পাঠায় না।',
    },
    'url-punycode': {
      title: 'নকল আন্তর্জাতিক ডোমেইন (Punycode)',
      description: 'বিশ্বস্ত ব্র্যান্ড নকল করতে লুকানো ইউনিকোড অক্ষর ব্যবহার করা হয়েছে।',
    },
    'url-shortener': {
      title: 'সংক্ষিপ্ত লিঙ্কে আসল ঠিকানা লুকানো',
      description: 'ফিশিং ডোমেইন লুকাতে SMS/WhatsApp-এ URL শর্টনার ব্যবহার করা হয়।',
    },
    'url-risky-tld': {
      title: 'উচ্চ-ঝুঁকিপূর্ণ ডোমেইন এক্সটেনশন',
      description: 'সস্তা বা অস্থায়ী ডোমেইন এক্সটেনশন পেমেন্ট স্ক্যামে ব্যাপকভাবে ব্যবহৃত হয়।',
    },
    'url-insecure-http': {
      title: 'অনিরাপদ HTTP লিঙ্ক',
      description: 'অফিসিয়াল ব্যাংকিং ও পেমেন্ট পোর্টাল সর্বদা এনক্রিপ্টেড HTTPS ব্যবহার করে।',
    },
    'url-many-subdomains': {
      title: 'অতিরিক্ত সাবডোমেইন',
      description: 'ভুয়া সাইটকে আসল দেখাতে একাধিক সাবডোমেইন ব্যবহার করা হয়।',
    },
    'url-brand-impersonation': {
      title: 'সম্ভাব্য নকল ব্র্যান্ড ডোমেইন',
      description: 'ডোমেইনটিতে বিশ্বস্ত ব্র্যান্ডের নাম থাকলেও এটি অফিসিয়াল ডোমেইন নয়।',
    },
    'url-suspicious-path': {
      title: 'লিঙ্কের পাথে পেমেন্ট/KYC-এর প্রলোভন',
      description: 'URL পাথে জরুরি পেমেন্ট, KYC বা পুরস্কারের শব্দ ব্যবহার করা হয়েছে।',
    },
    'email-reply-mismatch': {
      title: 'প্রেরক ও Reply-To ডোমেইন মিলছে না',
      description: 'ইমেইলের উত্তর দাবি করা প্রেরকের ডোমেইনের বদলে অন্য ডোমেইনে যায়।',
    },
    'email-return-path-mismatch': {
      title: 'Return-Path ডোমেইন অসামঞ্জস্যপূর্ণ',
      description: 'বাউন্স/রিটার্ন ঠিকানা প্রেরকের ডোমেইন থেকে আলাদা।',
    },
    'email-freemail-brand': {
      title: 'ফ্রি ইমেইল অ্যাকাউন্ট থেকে অফিসিয়াল ব্র্যান্ডের দাবি',
      description: 'ব্যাংক ও পেমেন্ট সংস্থা ফ্রি ওয়েবমেইল অ্যাকাউন্ট থেকে অফিসিয়াল সতর্কতা পাঠায় না।',
    },
    'email-auth-fail': {
      title: 'ইমেইল প্রমাণীকরণ ব্যর্থ (SPF/DKIM/DMARC)',
      description: 'প্রেরক সার্ভার ক্রিপ্টোগ্রাফিক যাচাইয়ে ব্যর্থ হয়েছে, যা স্পুফিংয়ের স্পষ্ট লক্ষণ।',
    },
  },
  hi: {
    'rule-otp-pin-request': {
      title: 'OTP, UPI PIN या CVV मांगा गया है',
      description:
        'असली बैंक, NPCI और UPI ऐप पैसे प्राप्त करने के लिए कभी OTP या UPI PIN नहीं मांगते।',
    },
    'rule-remote-access': {
      title: 'स्क्रीन-शेयरिंग ऐप इंस्टॉल करने को कहा गया है',
      description:
        'धोखेबाज़ AnyDesk, TeamViewer या QuickSupport से आपकी स्क्रीन देखकर बैंकिंग जानकारी चुराते हैं।',
    },
    'rule-urgency-freeze': {
      title: 'खाता बंद होने या KYC की झूठी जल्दी दिखाई गई है',
      description:
        '24 घंटे में खाता या SIM बंद करने की धमकी देकर बिना जांचे कदम उठाने का दबाव बनाया जाता है।',
    },
    'rule-upi-payment-lure': {
      title: 'फर्जी कैशबैक, रिफंड या लॉटरी का लालच',
      description:
        'अनचाहे इनाम, स्क्रैच कार्ड या कैशबैक का झांसा देकर पैसे कटवाने का जाल बिछाया जाता है।',
    },
    'rule-impersonation': {
      title: 'बैंक, UPI या सरकारी संस्था का नाम इस्तेमाल हुआ है',
      description:
        'संदेश में विश्वसनीय ब्रांड का नाम है; किसी भी निर्देश की पुष्टि सीधे आधिकारिक ऐप में करें।',
    },
    'rule-job-loan-scam': {
      title: 'संदिग्ध आसान कमाई, टास्क या तुरंत लोन का ऑफर',
      description:
        'आसान काम से रोज़ कमाई या बिना दस्तावेज़ लोन के नाम पर अक्सर अग्रिम शुल्क मांगा जाता है।',
    },
    'rule-payment-pressure': {
      title: 'तुरंत पैसे भेजने या शुल्क चुकाने का दबाव',
      description:
        'तत्काल UPI ट्रांसफर, कस्टम शुल्क या वेरिफिकेशन फीस मांगना धोखाधड़ी का स्पष्ट संकेत है।',
    },
    'rule-ceo-giftcard': {
      title: 'बॉस या अधिकारी के नाम पर अर्जेंट गिफ्ट-कार्ड मांग',
      description:
        'मैनेजर या CEO बनकर गोपनीय गिफ्ट कार्ड या तुरंत ट्रांसफर मांगना एक सामान्य BEC स्कैम है।',
    },
    'rule-fake-invoice-callback': {
      title: 'फर्जी इनवॉइस या ऑटो-डेबिट रद्द करने का कॉलबैक जाल',
      description:
        'फर्जी रिन्यूअल या पैसे कटने का अलर्ट भेजकर अनजान हेल्पलाइन पर कॉल करवाया जाता है ताकि बैंक एक्सेस चुराया जा सके।',
    },
    'rule-crypto-investment-lure': {
      title: 'गारंटीड रिटर्न वाला क्रिप्टो या UPI निवेश झांसा',
      description:
        'रोज़ाना पक्के मुनाफे, पैसे दोगुना करने या VIP ट्रेडिंग ग्रुप के वादे निवेश धोखाधड़ी के संकेत हैं।',
    },
    'url-unsafe-or-internal': {
      title: 'ब्लॉक किया गया या अमान्य लिंक',
      description: 'लिंक में असुरक्षित स्कीम या आंतरिक पता है।',
    },
    'url-ssrf-dns': {
      title: 'लिंक प्राइवेट या अमान्य नेटवर्क की ओर जाता है',
      description: 'यह डोमेन आंतरिक IP पते पर जाता है या सुरक्षित DNS जांच में विफल रहा है।',
    },
    'url-credential-trick': {
      title: 'URL में भ्रामक @ क्रेडेंशियल चाल',
      description: 'असली गंतव्य छिपाने के लिए "@" से पहले भरोसेमंद डोमेन का नाम रखा गया है।',
    },
    'url-ip-literal': {
      title: 'डोमेन नाम के बजाय सीधा IP पता',
      description: 'असली बैंक और UPI ऐप कभी भी सीधे IP पते वाले लिंक नहीं भेजते।',
    },
    'url-punycode': {
      title: 'मिलता-जुलता नकली अंतरराष्ट्रीय डोमेन (Punycode)',
      description: 'भरोसेमंद ब्रांड की नकल करने के लिए छिपे हुए यूनिकोड अक्षरों का उपयोग किया गया है।',
    },
    'url-shortener': {
      title: 'छोटा किया गया लिंक असली पता छिपाता है',
      description: 'फ़िशिंग डोमेन छिपाने के लिए SMS/WhatsApp में URL शॉर्टनर का उपयोग किया जाता है।',
    },
    'url-risky-tld': {
      title: 'उच्च-जोखिम वाला डोमेन एक्सटेंशन',
      description: 'सस्ते या अस्थायी डोमेन एक्सटेंशन का भुगतान धोखाधड़ी में भारी दुरुपयोग होता है।',
    },
    'url-insecure-http': {
      title: 'असुरक्षित बिना-एन्क्रिप्शन वाला HTTP लिंक',
      description: 'आधिकारिक बैंकिंग और भुगतान पोर्टल हमेशा HTTPS एन्क्रिप्शन का उपयोग करते हैं।',
    },
    'url-many-subdomains': {
      title: 'अत्यधिक सबडोमेन',
      description: 'नकली साइट को असली दिखाने के लिए कई सबडोमेन जोड़े जाते हैं।',
    },
    'url-brand-impersonation': {
      title: 'संभावित नकली ब्रांड डोमेन',
      description: 'डोमेन में भरोसेमंद ब्रांड का नाम है, लेकिन यह आधिकारिक डोमेन से मेल नहीं खाता।',
    },
    'url-suspicious-path': {
      title: 'लिंक पाथ में पेमेंट/KYC का झांसा',
      description: 'URL पाथ में अर्जेंट पेमेंट, KYC या इनाम से जुड़े शब्दों का उपयोग है।',
    },
    'email-reply-mismatch': {
      title: 'प्रेषक और Reply-To डोमेन मेल नहीं खाते',
      description: 'ईमेल के जवाब दावा किए गए प्रेषक के बजाय किसी दूसरे डोमेन पर जाते हैं।',
    },
    'email-return-path-mismatch': {
      title: 'Return-Path डोमेन में अंतर',
      description: 'बाउंस/रिटर्न पता प्रेषक डोमेन से अलग है।',
    },
    'email-freemail-brand': {
      title: 'फ्री ईमेल खाते से आधिकारिक ब्रांड का दावा',
      description: 'बैंक और भुगतान प्रदाता मुफ्त वेबमेल खातों से आधिकारिक अलर्ट नहीं भेजते।',
    },
    'email-auth-fail': {
      title: 'ईमेल प्रमाणीकरण विफल (SPF/DKIM/DMARC)',
      description: 'भेजने वाला सर्वर क्रिप्टोग्राफ़िक जांच में विफल रहा, जो स्पूफ़िंग का मजबूत संकेत है।',
    },
  },
};

const MESSAGES: Record<Language, LocalizedStrings> = {
  en: {
    safeSummary:
      'No common UPI, banking, or phishing red flags were detected in this content. Still verify unexpected payment requests inside your official bank or UPI app.',
    uncertainSummary:
      'AI visual inspection is currently unavailable and no text caption was provided, so this screenshot could not be fully verified. Do not scan QR codes or act on it without independent verification.',
    suspiciousSummaryPrefix:
      'This content shows warning signs commonly used in digital payment and phishing scams',
    dangerousSummaryPrefix:
      'High risk of a digital payment or phishing scam. Do not click any links, scan QR codes, or enter your UPI PIN or OTP',
    safeWithFlagsPrefix:
      'Low overall risk, though a minor signal was noted',
    safeTip:
      'Legitimate banks and UPI apps never ask for your PIN, OTP, or remote screen access over SMS, WhatsApp, or phone calls.',
    riskTip:
      'Always remember: you NEVER need to enter your UPI PIN or share an OTP to receive money—PINs are only for sending money.',
    uncertainTip:
      'Add a short caption describing what the sender asked you to do, or verify any payment/QR request directly inside your official bank or UPI app.',
    actionsByVerdict: {
      Safe: [
        'If this involves a payment or account update, open your official bank or UPI app directly rather than using links in messages.',
        'Double-check the recipient name and UPI ID before approving any transaction.',
      ],
      Uncertain: [
        'Do not scan any QR code, click links, or call phone numbers shown in the screenshot.',
        'Add context in the caption field and re-scan, or verify directly inside your official bank/UPI app.',
        'Never share an OTP, CVV, or UPI PIN to receive money or refunds.',
      ],
      Suspicious: [
        'Do not click any links or call phone numbers listed in the message.',
        'Verify directly by opening your official bank/UPI app or calling the number on the back of your debit card.',
        'Never share an OTP, CVV, or UPI PIN—even if the sender claims to be bank support.',
      ],
      Dangerous: [
        'Do NOT click any links, download files, or approve any UPI collect request.',
        'Never share OTP, UPI PIN, CVV, or install screen-sharing apps like AnyDesk or TeamViewer.',
        'Block and report the sender in your messaging/UPI app. If you shared details or lost money, call 1930 immediately or report at cybercrime.gov.in.',
        'Contact your bank directly through its official app or helpline to freeze compromised cards or UPI IDs.',
      ],
    },
  },
  bn: {
    safeSummary:
      'এই বার্তায় সাধারণ UPI, ব্যাংকিং বা ফিশিং জালিয়াতির কোনো লক্ষণ পাওয়া যায়নি। তবুও অপ্রত্যাশিত পেমেন্ট অনুরোধ আপনার অফিসিয়াল ব্যাংক বা UPI অ্যাপে যাচাই করুন।',
    uncertainSummary:
      'AI ভিজ্যুয়াল বিশ্লেষণ এই মুহূর্তে উপলব্ধ নয় এবং কোনো ক্যাপশন দেওয়া হয়নি, তাই স্ক্রিনশটটি সম্পূর্ণ যাচাই করা যায়নি। আলাদাভাবে যাচাই না করে কোনো QR কোড স্ক্যান বা লেনদেন করবেন না।',
    suspiciousSummaryPrefix:
      'এই কন্টেন্টে ডিজিটাল পেমেন্ট ও ফিশিং জালিয়াতির সতর্কতামূলক লক্ষণ রয়েছে',
    dangerousSummaryPrefix:
      'এটি ডিজিটাল পেমেন্ট বা ফিশিং স্ক্যাম হওয়ার প্রবল ঝুঁকি রয়েছে। কোনো লিঙ্কে ক্লিক করবেন না, QR কোড স্ক্যান করবেন না এবং UPI PIN বা OTP দেবেন না',
    safeWithFlagsPrefix:
      'সামগ্রিক ঝুঁকি কম, তবে একটি সাধারণ সংকেত পাওয়া গেছে',
    safeTip:
      'বৈধ ব্যাংক বা UPI অ্যাপ কখনোই SMS, WhatsApp বা ফোনে আপনার PIN, OTP বা স্ক্রিন-শেয়ারিং চায় না।',
    riskTip:
      'মনে রাখবেন: টাকা পাওয়ার জন্য কখনোই UPI PIN দিতে বা OTP শেয়ার করতে হয় না—PIN শুধুমাত্র টাকা পাঠানোর জন্য।',
    uncertainTip:
      'প্রেরক আপনাকে কী করতে বলেছে তা ক্যাপশনে লিখে আবার স্ক্যান করুন, অথবা সরাসরি অফিসিয়াল ব্যাংক/UPI অ্যাপে যাচাই করুন।',
    actionsByVerdict: {
      Safe: [
        'পেমেন্ট বা অ্যাকাউন্ট আপডেট সংক্রান্ত হলে মেসেজের লিঙ্কের বদলে সরাসরি অফিসিয়াল ব্যাংক বা UPI অ্যাপ খুলুন।',
        'যেকোনো লেনদেন অনুমোদনের আগে প্রাপকের নাম ও UPI ID ভালো করে দেখে নিন।',
      ],
      Uncertain: [
        'স্ক্রিনশটে থাকা কোনো QR কোড স্ক্যান করবেন না, লিঙ্কে ক্লিক করবেন না বা অজানা নম্বরে কল করবেন না।',
        'ক্যাপশনে বিস্তারিত লিখে আবার স্ক্যান করুন অথবা সরাসরি আপনার অফিসিয়াল ব্যাংক/UPI অ্যাপে যাচাই করুন।',
        'টাকা বা রিফান্ড পাওয়ার জন্য কখনোই OTP, CVV বা UPI PIN শেয়ার করবেন না।',
      ],
      Suspicious: [
        'মেসেজে থাকা কোনো লিঙ্কে ক্লিক করবেন না বা অজানা নম্বরে কল করবেন না।',
        'সরাসরি আপনার অফিসিয়াল ব্যাংক/UPI অ্যাপ বা ডেবিট কার্ডের পেছনে থাকা হেল্পলাইন নম্বরে যাচাই করুন।',
        'ব্যাংক সাপোর্ট বলে দাবি করলেও কখনোই OTP, CVV বা UPI PIN শেয়ার করবেন না।',
      ],
      Dangerous: [
        'কোনো লিঙ্কে ক্লিক করবেন না, ফাইল ডাউনলোড করবেন না বা কোনো UPI কালেক্ট রিকোয়েস্ট অনুমোদন করবেন না।',
        'কখনোই OTP, UPI PIN, CVV দেবেন না এবং AnyDesk বা TeamViewer-এর মতো অ্যাপ ইনস্টল করবেন না।',
        'প্রেরককে ব্লক ও রিপোর্ট করুন। টাকা খোয়া গেলে বা তথ্য দিয়ে থাকলে অবিলম্বে ১৯৩০ (1930) নম্বরে কল করুন অথবা cybercrime.gov.in-এ অভিযোগ জানান।',
        'কার্ড বা UPI সুরক্ষিত করতে সরাসরি আপনার ব্যাংকের অফিসিয়াল অ্যাপ বা হেল্পলাইনে যোগাযোগ করুন।',
      ],
    },
  },
  hi: {
    safeSummary:
      'इस सामग्री में सामान्य UPI, बैंकिंग या फ़िशिंग धोखाधड़ी के कोई संकेत नहीं मिले। फिर भी किसी भी अनपेक्षित भुगतान अनुरोध को अपने आधिकारिक बैंक या UPI ऐप में जांचें।',
    uncertainSummary:
      'AI विज़ुअल जांच अभी उपलब्ध नहीं है और कोई कैप्शन नहीं दिया गया था, इसलिए इस स्क्रीनशॉट की पूरी पुष्टि नहीं हो सकी। स्वतंत्र जांच के बिना किसी QR कोड को स्कैन न करें।',
    suspiciousSummaryPrefix:
      'इस सामग्री में डिजिटल भुगतान और फ़िशिंग धोखाधड़ी के चेतावनी संकेत दिख रहे हैं',
    dangerousSummaryPrefix:
      'यह डिजिटल भुगतान या फ़िशिंग स्कैम होने का उच्च जोखिम है। किसी लिंक पर क्लिक न करें, QR कोड स्कैन न करें, और UPI PIN या OTP साझा न करें',
    safeWithFlagsPrefix:
      'कुल जोखिम कम है, हालांकि एक सामान्य संकेत मिला है',
    safeTip:
      'असली बैंक और UPI ऐप कभी भी SMS, WhatsApp या कॉल पर आपका PIN, OTP या स्क्रीन-शेयरिंग नहीं मांगते।',
    riskTip:
      'हमेशा याद रखें: पैसे प्राप्त करने के लिए कभी भी UPI PIN डालने या OTP बताने की ज़रूरत नहीं होती—PIN केवल पैसे भेजने के लिए होता है।',
    uncertainTip:
      'भेजने वाले ने क्या करने को कहा यह कैप्शन में लिखकर फिर से स्कैन करें, या सीधे अपने आधिकारिक बैंक/UPI ऐप में जांचें।',
    actionsByVerdict: {
      Safe: [
        'यदि यह भुगतान या खाता अपडेट से जुड़ा है, तो संदेश के लिंक के बजाय सीधे अपना आधिकारिक बैंक या UPI ऐप खोलें।',
        'कोई भी लेनदेन मंज़ूर करने से पहले प्राप्तकर्ता का नाम और UPI ID ध्यान से जांच लें।',
      ],
      Uncertain: [
        'स्क्रीनशॉट में दिखाए गए किसी भी QR कोड को स्कैन न करें, लिंक पर क्लिक न करें और न ही अनजान नंबर पर कॉल करें।',
        'कैप्शन में संदर्भ जोड़कर फिर से स्कैन करें, या सीधे अपने आधिकारिक बैंक/UPI ऐप में पुष्टि करें।',
        'पैसे या रिफंड पाने के लिए कभी भी OTP, CVV या UPI PIN साझा न करें।',
      ],
      Suspicious: [
        'संदेश में दिए गए किसी भी लिंक पर क्लिक न करें और न ही अनजान नंबर पर कॉल करें।',
        'सीधे अपने आधिकारिक बैंक/UPI ऐप या डेबिट कार्ड के पीछे दिए गए हेल्पलाइन नंबर से पुष्टि करें।',
        'भले ही सामने वाला बैंक सपोर्ट होने का दावा करे, कभी भी OTP, CVV या UPI PIN साझा न करें।',
      ],
      Dangerous: [
        'किसी भी लिंक पर क्लिक न करें, फ़ाइल डाउनलोड न करें और किसी UPI कलेक्ट रिक्वेस्ट को मंज़ूर न करें।',
        'कभी भी OTP, UPI PIN, CVV साझा न करें और AnyDesk या TeamViewer जैसे स्क्रीन-शेयरिंग ऐप इंस्टॉल न करें।',
        'भेजने वाले को ब्लॉक और रिपोर्ट करें। यदि आपने जानकारी साझा की है या पैसे कट गए हैं, तो तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
        'अपने कार्ड या UPI को सुरक्षित करने के लिए तुरंत अपने बैंक के आधिकारिक ऐप या हेल्पलाइन से संपर्क करें।',
      ],
    },
  },
};

function localizeFlags(redFlags: RedFlag[], language: Language): RedFlag[] {
  const dict = LOCALIZED_FLAGS[language];
  return redFlags.slice(0, 10).map((flag) => {
    const localized = dict[flag.id];
    if (!localized) return flag;
    return {
      ...flag,
      title: localized.title,
      description: localized.description,
    };
  });
}

function buildDynamicSummary(
  verdict: Verdict,
  localizedFlags: RedFlag[],
  m: LocalizedStrings,
): string {
  if (verdict === 'Uncertain') {
    return m.uncertainSummary;
  }

  const flagTitles = localizedFlags
    .slice(0, 3)
    .map((f) => f.title)
    .join('; ');

  if (verdict === 'Safe') {
    return flagTitles ? `${m.safeWithFlagsPrefix}: ${flagTitles}.` : m.safeSummary;
  }
  if (verdict === 'Suspicious') {
    return flagTitles ? `${m.suspiciousSummaryPrefix}: ${flagTitles}.` : `${m.suspiciousSummaryPrefix}.`;
  }
  return flagTitles ? `${m.dangerousSummaryPrefix}: ${flagTitles}.` : `${m.dangerousSummaryPrefix}.`;
}

export function buildFallbackAnalysis(params: {
  verdict: Verdict;
  riskScore: number;
  redFlags: RedFlag[];
  language: Language;
  inputType: ScanType;
}): GeminiAnalysis {
  const m = MESSAGES[params.language];
  const localizedFlags = localizeFlags(params.redFlags, params.language);
  const summary = buildDynamicSummary(params.verdict, localizedFlags, m);

  const actions = [...m.actionsByVerdict[params.verdict]];
  if (params.inputType === 'url' && (params.verdict === 'Suspicious' || params.verdict === 'Dangerous')) {
    actions[0] =
      params.language === 'en'
        ? 'Do not open this link. Type the official bank or service web address manually in your browser.'
        : actions[0] ?? '';
  }

  const spotTip =
    params.verdict === 'Safe'
      ? m.safeTip
      : params.verdict === 'Uncertain'
        ? m.uncertainTip
        : m.riskTip;

  return {
    verdict: params.verdict,
    riskScore: params.riskScore,
    summary: summary.slice(0, 600),
    redFlags: localizedFlags,
    actions: actions.filter(Boolean).slice(0, 8),
    spotTip,
  };
}
