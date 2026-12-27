/* =========================================
   SECURE QR GENERATOR V3.1
   AES-256-GCM + SUPABASE
   Multi-language + Single Page Navigation
========================================= */

// SUPABASE CONFIG
const SUPABASE_URL = "https://smqfrlzbxkstcpdednxl.supabase.co";

const SUPABASE_KEY = "sb_publishable_R6xAmlFG1qUId1f4cOqJVw_BUsduzBk";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let currentQR = null;
let scanner = null;
let activeObjectURL = null;
let currentLanguage = "en";
let scannerStarting = false;
let currentUser = null;
let authMode = "login";
let authBusy = false;
let recipientMode = new URLSearchParams(window.location.search).has("qr");

// HELPERS

function el(id) {
    const aliases = {
        authScreen: ["authScreen", "authPage"],
        authSubmitBtn: ["authSubmitBtn", "authSubmit"],
        accountEmail: ["accountEmail", "sidebarUserEmail"],
        authNameWrap: ["authNameWrap", "nameLabel"]
    };
    const candidates = aliases[id] || [id];
    for (const candidate of candidates) {
        const found = document.getElementById(candidate);
        if (found) return found;
    }
    return null;
}

function t(key) {
    return translations[currentLanguage]?.[key]
        || translations.en[key]
        || key;
}

function showMessage(id, message, error = false) {
    const element = el(id);
    if (!element) return;

    element.textContent = message;
    element.classList.toggle("error", error);
}

function historyStorageKey() {
    return `secureQRHistory:${currentUser?.id || "guest"}`;
}

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(historyStorageKey()) || "[]");
    } catch {
        return [];
    }
}

function saveHistory() {
    // QR record is already saved in Supabase.
    // Refresh cloud history.
    loadHistory();
}

// =========================================
// TRANSLATIONS
// =========================================

const translations = {

    en: {
        workspace: "WORKSPACE",
        preferences: "PREFERENCES",
        dashboard: "Dashboard",
        generator: "Generate QR",
        scanner: "QR Scanner",
        history: "QR History",
        settings: "Settings",
        encrypted: "● End-to-end encrypted",
        subtitle: "SECURE FILE SHARING",
        protected: "🔒 Protected",
        welcome: "WELCOME TO SECURE QR",
        bannerTitle: "Your content.<br>Your privacy.",
        bannerDescription: "Create password-protected QR codes and share them securely.",
        createQR: "Create Secure QR →",
        totalQR: "Total QR Codes",
        savedHistory: "Saved History",
        encryption: "Encryption",
        createNew: "CREATE NEW",
        generateTitle: "Generate Secure QR",
        generateDescription: "Choose your content and protect it with a password.",
        contentType: "Content Type",
        textOption: "Text / Message",
        urlOption: "Website URL",
        fileOption: "Upload File",
        enterText: "Enter Text",
        messagePlaceholder: "Write your private message here...",
        websiteURL: "Website URL",
        chooseFile: "Choose File",
        maxSize: "Maximum file size: 25 MB",
        createPassword: "Create Password",
        confirmPassword: "Confirm Password",
        passwordPlaceholder: "Minimum 8 characters",
        confirmPlaceholder: "Confirm password",
        securityNote: "🔒 Your content is encrypted before cloud upload. Your password is never stored.",
        generateButton: "Generate Secure QR →",
        yourQRCode: "YOUR QR CODE",
        qrPreview: "QR Preview",
        qrWaiting: "Your secure QR code will appear here.",
        downloadQR: "Download QR Code",
        scanInstruction: "Scan using any standard mobile QR scanner.",
        scanEyebrow: "SCAN QR CODE",
        scannerTitle: "QR Code Scanner",
        scannerDescription: "Scan a Secure QR code using your camera or upload a QR image.",
        startCamera: "Start Camera",
        stopCamera: "Stop Camera",
        uploadQR: "Upload QR Image",
        savedCodes: "YOUR SAVED CODES",
        historyTitle: "QR Generation History",
        historyDescription: "Your recently generated QR codes on this browser.",
        noHistory: "No history available.",
        personalize: "PERSONALIZE",
        settingsTitle: "Settings",
        language: "Language",
        languageDescription: "Choose your preferred language.",
        appearance: "Appearance",
        appearanceDescription: "Choose light or dark mode.",
        darkMode: "Dark Mode",
        lightMode: "Light Mode",
        privacyTitle: "🔐 Privacy Policy",
        privacyDescription: "Your content is encrypted in your browser using AES-256-GCM. Your password is not uploaded or stored.",
        passwordProtected: "PASSWORD PROTECTED",
        unlockTitle: "Unlock Secure QR",
        unlockDescription: "Enter the password to access this content.",
        enterPassword: "Enter Password",
        unlockPlaceholder: "Enter your QR password",
        unlockButton: "Unlock Content →",
        footer: "Secure QR Generator · Diploma CSE Project",
        pageDashboard: "Dashboard",
        pageGenerator: "Generate QR",
        pageScanner: "QR Scanner",
        pageHistory: "QR History",
        pageSettings: "Settings",
        pageDecrypt: "Unlock Secure QR",
        enterMessage: "Enter your message.",
        enterURL: "Enter a website URL.",
        invalidURL: "Only HTTP and HTTPS URLs are allowed.",
        selectFile: "Select a file first.",
        largeFile: "Maximum file size is 25 MB.",
        passwordShort: "Password must contain at least 8 characters.",
        passwordMismatch: "Passwords do not match.",
        qrSuccess: "Secure QR created successfully!",
        qrFailed: "QR generation failed.",
        qrReady: "Your secure QR code is ready!",
        generateFirst: "Generate a QR code first.",
        invalidLink: "Invalid QR link.",
        enterYourPassword: "Enter your password.",
        wrongPassword: "Access denied. Wrong password or unavailable QR content.",
        unlocked: "Content unlocked successfully!",
        cameraStarted: "Camera scanner started.",
        cameraStopped: "Camera scanner stopped.",
        cameraError: "Camera unavailable. Use HTTPS and allow camera permission.",
        scannerBusy: "Scanner is already starting.",
        scannerLibrary: "Scanner library unavailable.",
        uploadImage: "Unable to read this QR image.",
        invalidQR: "Invalid QR code.",
        notSecureQR: "This is not a valid Secure QR link.",
        noHistoryText: "No QR history available.",
        openQR: "Open QR",
        downloadFile: "↓ Download Decrypted File",
        uploading: "Encrypting and uploading...",
        unlocking: "Unlocking...",
        fileUnavailable: "File unavailable.",
        qrMissing: "Secure QR ID is missing."
    },

    ta: {
        workspace: "பணியிடம்",
        preferences: "விருப்பங்கள்",
        dashboard: "முகப்பு",
        generator: "QR உருவாக்கு",
        scanner: "QR ஸ்கேனர்",
        history: "QR வரலாறு",
        settings: "அமைப்புகள்",
        encrypted: "● முழுமையாக குறியாக்கம் செய்யப்பட்டது",
        subtitle: "பாதுகாப்பான கோப்பு பகிர்வு",
        protected: "🔒 பாதுகாப்பானது",
        welcome: "SECURE QR-க்கு வரவேற்கிறோம்",
        bannerTitle: "உங்கள் தகவல்.<br>உங்கள் தனியுரிமை.",
        bannerDescription: "கடவுச்சொல் பாதுகாப்புடன் QR உருவாக்கி பாதுகாப்பாக பகிருங்கள்.",
        createQR: "பாதுகாப்பான QR உருவாக்கு →",
        totalQR: "மொத்த QR குறியீடுகள்",
        savedHistory: "சேமித்த வரலாறு",
        encryption: "குறியாக்கம்",
        createNew: "புதிதாக உருவாக்கு",
        generateTitle: "பாதுகாப்பான QR உருவாக்கு",
        generateDescription: "உங்கள் தகவலை தேர்ந்தெடுத்து கடவுச்சொல்லால் பாதுகாக்கவும்.",
        contentType: "தகவல் வகை",
        textOption: "உரை / செய்தி",
        urlOption: "இணையதள முகவரி",
        fileOption: "கோப்பை பதிவேற்றவும்",
        enterText: "உரையை உள்ளிடவும்",
        messagePlaceholder: "உங்கள் தனிப்பட்ட செய்தியை எழுதுங்கள்...",
        websiteURL: "இணையதள முகவரி",
        chooseFile: "கோப்பை தேர்வு செய்யவும்",
        maxSize: "அதிகபட்ச கோப்பு அளவு: 25 MB",
        createPassword: "கடவுச்சொல் உருவாக்கவும்",
        confirmPassword: "கடவுச்சொல்லை உறுதிப்படுத்தவும்",
        passwordPlaceholder: "குறைந்தது 8 எழுத்துகள்",
        confirmPlaceholder: "மீண்டும் கடவுச்சொல்லை உள்ளிடவும்",
        securityNote: "🔒 பதிவேற்றுவதற்கு முன் தகவல் குறியாக்கம் செய்யப்படும். உங்கள் கடவுச்சொல் சேமிக்கப்படாது.",
        generateButton: "பாதுகாப்பான QR உருவாக்கு →",
        yourQRCode: "உங்கள் QR குறியீடு",
        qrPreview: "QR முன்னோட்டம்",
        qrWaiting: "உங்கள் பாதுகாப்பான QR இங்கே தோன்றும்.",
        downloadQR: "QR குறியீட்டை பதிவிறக்கவும்",
        scanInstruction: "எந்த மொபைல் QR ஸ்கேனரிலும் ஸ்கேன் செய்யலாம்.",
        scanEyebrow: "QR ஸ்கேன்",
        scannerTitle: "QR குறியீடு ஸ்கேனர்",
        scannerDescription: "கேமரா மூலம் ஸ்கேன் செய்யவும் அல்லது QR படத்தை பதிவேற்றவும்.",
        startCamera: "கேமராவை தொடங்கு",
        stopCamera: "கேமராவை நிறுத்து",
        uploadQR: "QR படத்தை பதிவேற்றவும்",
        savedCodes: "சேமித்த குறியீடுகள்",
        historyTitle: "QR உருவாக்கிய வரலாறு",
        historyDescription: "இந்த உலாவியில் உருவாக்கிய QR குறியீடுகள்.",
        noHistory: "வரலாறு எதுவும் இல்லை.",
        personalize: "தனிப்பயனாக்கம்",
        settingsTitle: "அமைப்புகள்",
        language: "மொழி",
        languageDescription: "உங்களுக்கு விருப்பமான மொழியை தேர்வு செய்யவும்.",
        appearance: "தோற்றம்",
        appearanceDescription: "Light அல்லது Dark Mode தேர்வு செய்யவும்.",
        darkMode: "இருண்ட தோற்றம்",
        lightMode: "வெளிச்ச தோற்றம்",
        privacyTitle: "🔐 தனியுரிமை கொள்கை",
        privacyDescription: "உங்கள் தகவல் AES-256-GCM மூலம் உலாவியில் குறியாக்கம் செய்யப்படுகிறது. கடவுச்சொல் பதிவேற்றப்படாது அல்லது சேமிக்கப்படாது.",
        passwordProtected: "கடவுச்சொல் பாதுகாப்பு",
        unlockTitle: "பாதுகாப்பான QR திறக்கவும்",
        unlockDescription: "தகவலை பெற கடவுச்சொல்லை உள்ளிடவும்.",
        enterPassword: "கடவுச்சொல்லை உள்ளிடவும்",
        unlockPlaceholder: "உங்கள் QR கடவுச்சொல்",
        unlockButton: "தகவலை திறக்கவும் →",
        footer: "Secure QR Generator · Diploma CSE Project",
        pageDashboard: "முகப்பு",
        pageGenerator: "QR உருவாக்கு",
        pageScanner: "QR ஸ்கேனர்",
        pageHistory: "QR வரலாறு",
        pageSettings: "அமைப்புகள்",
        pageDecrypt: "பாதுகாப்பான QR திறக்கவும்",
        enterMessage: "உங்கள் செய்தியை உள்ளிடவும்.",
        enterURL: "இணையதள முகவரியை உள்ளிடவும்.",
        invalidURL: "HTTP அல்லது HTTPS முகவரிகள் மட்டுமே அனுமதிக்கப்படும்.",
        selectFile: "முதலில் கோப்பை தேர்வு செய்யவும்.",
        largeFile: "அதிகபட்ச கோப்பு அளவு 25 MB.",
        passwordShort: "கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்.",
        passwordMismatch: "கடவுச்சொற்கள் பொருந்தவில்லை.",
        qrSuccess: "பாதுகாப்பான QR வெற்றிகரமாக உருவாக்கப்பட்டது!",
        qrFailed: "QR உருவாக்க முடியவில்லை.",
        qrReady: "உங்கள் பாதுகாப்பான QR தயார்!",
        generateFirst: "முதலில் QR உருவாக்கவும்.",
        invalidLink: "தவறான QR இணைப்பு.",
        enterYourPassword: "கடவுச்சொல்லை உள்ளிடவும்.",
        wrongPassword: "அணுகல் மறுக்கப்பட்டது. தவறான கடவுச்சொல் அல்லது தகவல் கிடைக்கவில்லை.",
        unlocked: "தகவல் வெற்றிகரமாக திறக்கப்பட்டது!",
        cameraStarted: "கேமரா ஸ்கேனர் தொடங்கப்பட்டது.",
        cameraStopped: "கேமரா நிறுத்தப்பட்டது.",
        cameraError: "கேமரா கிடைக்கவில்லை. HTTPS பயன்படுத்தி அனுமதி வழங்கவும்.",
        scannerBusy: "ஸ்கேனர் தொடங்கப்படுகிறது.",
        scannerLibrary: "ஸ்கேனர் வசதி கிடைக்கவில்லை.",
        uploadImage: "இந்த QR படத்தை படிக்க முடியவில்லை.",
        invalidQR: "தவறான QR குறியீடு.",
        notSecureQR: "இது சரியான Secure QR இணைப்பு அல்ல.",
        noHistoryText: "QR வரலாறு இல்லை.",
        openQR: "QR திறக்கவும்",
        downloadFile: "↓ மறைகுறியாக்கப்பட்ட கோப்பை பதிவிறக்கவும்",
        uploading: "குறியாக்கம் செய்து பதிவேற்றப்படுகிறது...",
        unlocking: "திறக்கப்படுகிறது...",
        fileUnavailable: "கோப்பு கிடைக்கவில்லை.",
        qrMissing: "Secure QR அடையாள எண் இல்லை."
    },

    te: {
        workspace: "వర్క్‌స్పేస్",
        preferences: "ప్రాధాన్యతలు",
        dashboard: "డాష్‌బోర్డ్",
        generator: "QR సృష్టించండి",
        scanner: "QR స్కానర్",
        history: "QR చరిత్ర",
        settings: "సెట్టింగ్‌లు",
        encrypted: "● ఎండ్-టు-ఎండ్ ఎన్‌క్రిప్టెడ్",
        subtitle: "సురక్షిత ఫైల్ షేరింగ్",
        protected: "🔒 రక్షించబడింది",
        welcome: "SECURE QR కు స్వాగతం",
        bannerTitle: "మీ సమాచారం.<br>మీ గోప్యత.",
        bannerDescription: "పాస్‌వర్డ్ రక్షణతో QR కోడ్‌లను సృష్టించి సురక్షితంగా పంచుకోండి.",
        createQR: "సురక్షిత QR సృష్టించండి →",
        totalQR: "మొత్తం QR కోడ్‌లు",
        savedHistory: "సేవ్ చేసిన చరిత్ర",
        encryption: "ఎన్‌క్రిప్షన్",
        createNew: "కొత్తది సృష్టించండి",
        generateTitle: "సురక్షిత QR సృష్టించండి",
        generateDescription: "మీ కంటెంట్‌ను ఎంచుకుని పాస్‌వర్డ్‌తో రక్షించండి.",
        contentType: "కంటెంట్ రకం",
        textOption: "టెక్స్ట్ / సందేశం",
        urlOption: "వెబ్‌సైట్ URL",
        fileOption: "ఫైల్ అప్‌లోడ్",
        enterText: "టెక్స్ట్ నమోదు చేయండి",
        messagePlaceholder: "మీ ప్రైవేట్ సందేశాన్ని ఇక్కడ రాయండి...",
        websiteURL: "వెబ్‌సైట్ URL",
        chooseFile: "ఫైల్ ఎంచుకోండి",
        maxSize: "గరిష్ట ఫైల్ పరిమాణం: 25 MB",
        createPassword: "పాస్‌వర్డ్ సృష్టించండి",
        confirmPassword: "పాస్‌వర్డ్ నిర్ధారించండి",
        passwordPlaceholder: "కనీసం 8 అక్షరాలు",
        confirmPlaceholder: "పాస్‌వర్డ్‌ను నిర్ధారించండి",
        securityNote: "🔒 అప్‌లోడ్‌కు ముందు మీ సమాచారం ఎన్‌క్రిప్ట్ చేయబడుతుంది. మీ పాస్‌వర్డ్ నిల్వ చేయబడదు.",
        generateButton: "సురక్షిత QR సృష్టించండి →",
        yourQRCode: "మీ QR కోడ్",
        qrPreview: "QR ప్రివ్యూ",
        qrWaiting: "మీ సురక్షిత QR ఇక్కడ కనిపిస్తుంది.",
        downloadQR: "QR కోడ్ డౌన్‌లోడ్ చేయండి",
        scanInstruction: "ఏదైనా మొబైల్ QR స్కానర్‌తో స్కాన్ చేయండి.",
        scanEyebrow: "QR స్కాన్",
        scannerTitle: "QR కోడ్ స్కానర్",
        scannerDescription: "కెమెరాతో స్కాన్ చేయండి లేదా QR చిత్రాన్ని అప్‌లోడ్ చేయండి.",
        startCamera: "కెమెరా ప్రారంభించండి",
        stopCamera: "కెమెరా ఆపండి",
        uploadQR: "QR చిత్రాన్ని అప్‌లోడ్ చేయండి",
        savedCodes: "మీ సేవ్ చేసిన కోడ్‌లు",
        historyTitle: "QR జనరేషన్ చరిత్ర",
        historyDescription: "ఈ బ్రౌజర్‌లో మీరు ఇటీవల సృష్టించిన QR కోడ్‌లు.",
        noHistory: "చరిత్ర అందుబాటులో లేదు.",
        personalize: "వ్యక్తిగతీకరణ",
        settingsTitle: "సెట్టింగ్‌లు",
        language: "భాష",
        languageDescription: "మీకు ఇష్టమైన భాషను ఎంచుకోండి.",
        appearance: "రూపం",
        appearanceDescription: "లైట్ లేదా డార్క్ మోడ్ ఎంచుకోండి.",
        darkMode: "డార్క్ మోడ్",
        lightMode: "లైట్ మోడ్",
        privacyTitle: "🔐 గోప్యతా విధానం",
        privacyDescription: "మీ సమాచారం AES-256-GCM ద్వారా బ్రౌజర్‌లో ఎన్‌క్రిప్ట్ చేయబడుతుంది. పాస్‌వర్డ్ అప్‌లోడ్ లేదా నిల్వ చేయబడదు.",
        passwordProtected: "పాస్‌వర్డ్ రక్షణ",
        unlockTitle: "సురక్షిత QR తెరవండి",
        unlockDescription: "సమాచారాన్ని పొందడానికి పాస్‌వర్డ్ నమోదు చేయండి.",
        enterPassword: "పాస్‌వర్డ్ నమోదు చేయండి",
        unlockPlaceholder: "మీ QR పాస్‌వర్డ్",
        unlockButton: "కంటెంట్ తెరవండి →",
        footer: "Secure QR Generator · Diploma CSE Project",
        pageDashboard: "డాష్‌బోర్డ్",
        pageGenerator: "QR సృష్టించండి",
        pageScanner: "QR స్కానర్",
        pageHistory: "QR చరిత్ర",
        pageSettings: "సెట్టింగ్‌లు",
        pageDecrypt: "సురక్షిత QR తెరవండి",
        enterMessage: "మీ సందేశాన్ని నమోదు చేయండి.",
        enterURL: "వెబ్‌సైట్ URL నమోదు చేయండి.",
        invalidURL: "HTTP మరియు HTTPS URLలు మాత్రమే అనుమతించబడతాయి.",
        selectFile: "ముందుగా ఫైల్ ఎంచుకోండి.",
        largeFile: "గరిష్ట ఫైల్ పరిమాణం 25 MB.",
        passwordShort: "పాస్‌వర్డ్ కనీసం 8 అక్షరాలు ఉండాలి.",
        passwordMismatch: "పాస్‌వర్డ్‌లు సరిపోలడం లేదు.",
        qrSuccess: "సురక్షిత QR విజయవంతంగా సృష్టించబడింది!",
        qrFailed: "QR సృష్టించడంలో విఫలమైంది.",
        qrReady: "మీ సురక్షిత QR సిద్ధంగా ఉంది!",
        generateFirst: "ముందుగా QR సృష్టించండి.",
        invalidLink: "చెల్లని QR లింక్.",
        enterYourPassword: "పాస్‌వర్డ్ నమోదు చేయండి.",
        wrongPassword: "యాక్సెస్ నిరాకరించబడింది. తప్పు పాస్‌వర్డ్ లేదా QR సమాచారం అందుబాటులో లేదు.",
        unlocked: "కంటెంట్ విజయవంతంగా తెరవబడింది!",
        cameraStarted: "కెమెరా స్కానర్ ప్రారంభమైంది.",
        cameraStopped: "కెమెరా ఆగిపోయింది.",
        cameraError: "కెమెరా అందుబాటులో లేదు. HTTPS మరియు కెమెరా అనుమతి అవసరం.",
        scannerBusy: "స్కానర్ ఇప్పటికే ప్రారంభమవుతోంది.",
        scannerLibrary: "స్కానర్ లైబ్రరీ అందుబాటులో లేదు.",
        uploadImage: "ఈ QR చిత్రాన్ని చదవలేకపోయాము.",
        invalidQR: "చెల్లని QR కోడ్.",
        notSecureQR: "ఇది సరైన Secure QR లింక్ కాదు.",
        noHistoryText: "QR చరిత్ర లేదు.",
        openQR: "QR తెరవండి",
        downloadFile: "↓ డీక్రిప్ట్ చేసిన ఫైల్ డౌన్‌లోడ్ చేయండి",
        uploading: "ఎన్‌క్రిప్ట్ చేసి అప్‌లోడ్ చేస్తోంది...",
        unlocking: "తెరుస్తోంది...",
        fileUnavailable: "ఫైల్ అందుబాటులో లేదు.",
        qrMissing: "Secure QR ID లేదు."
    },

    hi: {
        workspace: "कार्यस्थान",
        preferences: "प्राथमिकताएँ",
        dashboard: "डैशबोर्ड",
        generator: "QR बनाएं",
        scanner: "QR स्कैनर",
        history: "QR इतिहास",
        settings: "सेटिंग्स",
        encrypted: "● एंड-टू-एंड एन्क्रिप्टेड",
        subtitle: "सुरक्षित फ़ाइल साझाकरण",
        protected: "🔒 सुरक्षित",
        welcome: "SECURE QR में आपका स्वागत है",
        bannerTitle: "आपकी सामग्री।<br>आपकी गोपनीयता।",
        bannerDescription: "पासवर्ड से सुरक्षित QR कोड बनाएं और सुरक्षित रूप से साझा करें।",
        createQR: "सुरक्षित QR बनाएं →",
        totalQR: "कुल QR कोड",
        savedHistory: "सहेजा गया इतिहास",
        encryption: "एन्क्रिप्शन",
        createNew: "नया बनाएं",
        generateTitle: "सुरक्षित QR बनाएं",
        generateDescription: "अपनी सामग्री चुनें और पासवर्ड से सुरक्षित करें।",
        contentType: "सामग्री का प्रकार",
        textOption: "टेक्स्ट / संदेश",
        urlOption: "वेबसाइट URL",
        fileOption: "फ़ाइल अपलोड करें",
        enterText: "टेक्स्ट दर्ज करें",
        messagePlaceholder: "अपना निजी संदेश यहाँ लिखें...",
        websiteURL: "वेबसाइट URL",
        chooseFile: "फ़ाइल चुनें",
        maxSize: "अधिकतम फ़ाइल आकार: 25 MB",
        createPassword: "पासवर्ड बनाएं",
        confirmPassword: "पासवर्ड की पुष्टि करें",
        passwordPlaceholder: "कम से कम 8 अक्षर",
        confirmPlaceholder: "पासवर्ड की पुष्टि करें",
        securityNote: "🔒 अपलोड से पहले आपकी सामग्री एन्क्रिप्ट की जाती है। आपका पासवर्ड संग्रहीत नहीं होता।",
        generateButton: "सुरक्षित QR बनाएं →",
        yourQRCode: "आपका QR कोड",
        qrPreview: "QR पूर्वावलोकन",
        qrWaiting: "आपका सुरक्षित QR यहाँ दिखाई देगा।",
        downloadQR: "QR कोड डाउनलोड करें",
        scanInstruction: "किसी भी मोबाइल QR स्कैनर से स्कैन करें।",
        scanEyebrow: "QR स्कैन करें",
        scannerTitle: "QR कोड स्कैनर",
        scannerDescription: "कैमरे से स्कैन करें या QR छवि अपलोड करें।",
        startCamera: "कैमरा शुरू करें",
        stopCamera: "कैमरा बंद करें",
        uploadQR: "QR छवि अपलोड करें",
        savedCodes: "आपके सहेजे गए कोड",
        historyTitle: "QR निर्माण इतिहास",
        historyDescription: "इस ब्राउज़र में आपके हाल ही में बनाए गए QR कोड।",
        noHistory: "कोई इतिहास उपलब्ध नहीं है।",
        personalize: "व्यक्तिगत बनाएं",
        settingsTitle: "सेटिंग्स",
        language: "भाषा",
        languageDescription: "अपनी पसंदीदा भाषा चुनें।",
        appearance: "दिखावट",
        appearanceDescription: "लाइट या डार्क मोड चुनें।",
        darkMode: "डार्क मोड",
        lightMode: "लाइट मोड",
        privacyTitle: "🔐 गोपनीयता नीति",
        privacyDescription: "आपकी सामग्री ब्राउज़र में AES-256-GCM से एन्क्रिप्ट होती है। आपका पासवर्ड अपलोड या संग्रहीत नहीं होता।",
        passwordProtected: "पासवर्ड सुरक्षित",
        unlockTitle: "सुरक्षित QR खोलें",
        unlockDescription: "सामग्री तक पहुँचने के लिए पासवर्ड दर्ज करें।",
        enterPassword: "पासवर्ड दर्ज करें",
        unlockPlaceholder: "अपना QR पासवर्ड दर्ज करें",
        unlockButton: "सामग्री खोलें →",
        footer: "Secure QR Generator · Diploma CSE Project",
        pageDashboard: "डैशबोर्ड",
        pageGenerator: "QR बनाएं",
        pageScanner: "QR स्कैनर",
        pageHistory: "QR इतिहास",
        pageSettings: "सेटिंग्स",
        pageDecrypt: "सुरक्षित QR खोलें",
        enterMessage: "अपना संदेश दर्ज करें।",
        enterURL: "वेबसाइट URL दर्ज करें।",
        invalidURL: "केवल HTTP और HTTPS URL की अनुमति है।",
        selectFile: "पहले फ़ाइल चुनें।",
        largeFile: "अधिकतम फ़ाइल आकार 25 MB है।",
        passwordShort: "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।",
        passwordMismatch: "पासवर्ड मेल नहीं खाते।",
        qrSuccess: "सुरक्षित QR सफलतापूर्वक बनाया गया!",
        qrFailed: "QR बनाने में विफल।",
        qrReady: "आपका सुरक्षित QR तैयार है!",
        generateFirst: "पहले QR कोड बनाएं।",
        invalidLink: "अमान्य QR लिंक।",
        enterYourPassword: "अपना पासवर्ड दर्ज करें।",
        wrongPassword: "पहुँच अस्वीकृत। गलत पासवर्ड या QR सामग्री उपलब्ध नहीं है।",
        unlocked: "सामग्री सफलतापूर्वक खुल गई!",
        cameraStarted: "कैमरा स्कैनर शुरू हो गया।",
        cameraStopped: "कैमरा बंद हो गया।",
        cameraError: "कैमरा उपलब्ध नहीं है। HTTPS और कैमरा अनुमति आवश्यक है।",
        scannerBusy: "स्कैनर पहले से शुरू हो रहा है।",
        scannerLibrary: "स्कैनर लाइब्रेरी उपलब्ध नहीं है।",
        uploadImage: "इस QR छवि को पढ़ नहीं सके।",
        invalidQR: "अमान्य QR कोड।",
        notSecureQR: "यह मान्य Secure QR लिंक नहीं है।",
        noHistoryText: "कोई QR इतिहास नहीं है।",
        openQR: "QR खोलें",
        downloadFile: "↓ डिक्रिप्ट की गई फ़ाइल डाउनलोड करें",
        uploading: "एन्क्रिप्ट और अपलोड हो रहा है...",
        unlocking: "खोल रहा है...",
        fileUnavailable: "फ़ाइल उपलब्ध नहीं है।",
        qrMissing: "Secure QR ID उपलब्ध नहीं है।"
    }
};

// AUTH SCREEN TRANSLATIONS
const authTranslations = {
    en: {
        titleLogin: "Welcome back", subtitleLogin: "Sign in to continue to your Secure QR workspace.",
        titleSignup: "Create your account", subtitleSignup: "Create an account to access your Secure QR workspace.",
        google: "Continue with Google", divider: "or continue with email",
        fullName: "Full name", namePlaceholder: "Your name", email: "Email address",
        emailPlaceholder: "you@example.com", password: "Password", passwordPlaceholder: "Enter your password",
        signIn: "Sign in", createAccount: "Create account", newUser: "New to Secure QR?",
        existingUser: "Already have an account?", logout: "Log out"
    },
    ta: {
        titleLogin: "மீண்டும் வரவேற்கிறோம்", subtitleLogin: "Secure QR பணியிடத்தைத் தொடர உள்நுழையவும்.",
        titleSignup: "உங்கள் கணக்கை உருவாக்குங்கள்", subtitleSignup: "Secure QR பயன்படுத்த புதிய கணக்கை உருவாக்குங்கள்.",
        google: "Google மூலம் தொடரவும்", divider: "அல்லது மின்னஞ்சல் மூலம் தொடரவும்",
        fullName: "முழு பெயர்", namePlaceholder: "உங்கள் பெயர்", email: "மின்னஞ்சல் முகவரி",
        emailPlaceholder: "உங்கள் மின்னஞ்சல்", password: "கடவுச்சொல்", passwordPlaceholder: "கடவுச்சொல்லை உள்ளிடவும்",
        signIn: "உள்நுழைய", createAccount: "கணக்கை உருவாக்கு", newUser: "Secure QR-க்கு புதியவரா?",
        existingUser: "ஏற்கனவே கணக்கு உள்ளதா?", logout: "வெளியேறு"
    },
    te: {
        titleLogin: "తిరిగి స్వాగతం", subtitleLogin: "మీ Secure QR వర్క్‌స్పేస్‌ను కొనసాగించడానికి సైన్ ఇన్ చేయండి.",
        titleSignup: "మీ ఖాతాను సృష్టించండి", subtitleSignup: "Secure QR ఉపయోగించడానికి కొత్త ఖాతాను సృష్టించండి.",
        google: "Googleతో కొనసాగించండి", divider: "లేదా ఇమెయిల్‌తో కొనసాగించండి",
        fullName: "పూర్తి పేరు", namePlaceholder: "మీ పేరు", email: "ఇమెయిల్ చిరునామా",
        emailPlaceholder: "మీ ఇమెయిల్", password: "పాస్‌వర్డ్", passwordPlaceholder: "మీ పాస్‌వర్డ్ నమోదు చేయండి",
        signIn: "సైన్ ఇన్", createAccount: "ఖాతా సృష్టించండి", newUser: "Secure QRకి కొత్తవారా?",
        existingUser: "ఇప్పటికే ఖాతా ఉందా?", logout: "లాగ్ అవుట్"
    },
    hi: {
        titleLogin: "वापसी पर स्वागत है", subtitleLogin: "अपने Secure QR कार्यक्षेत्र में जारी रखने के लिए साइन इन करें।",
        titleSignup: "अपना खाता बनाएं", subtitleSignup: "Secure QR का उपयोग करने के लिए नया खाता बनाएं।",
        google: "Google से जारी रखें", divider: "या ईमेल से जारी रखें",
        fullName: "पूरा नाम", namePlaceholder: "आपका नाम", email: "ईमेल पता",
        emailPlaceholder: "आपका ईमेल", password: "पासवर्ड", passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
        signIn: "साइन इन", createAccount: "खाता बनाएं", newUser: "Secure QR पर नए हैं?",
        existingUser: "पहले से खाता है?", logout: "लॉग आउट"
    }
};

function changeLanguage() {
    currentLanguage = el("languageSelect")?.value || "en";
    const authText = authTranslations[currentLanguage] || authTranslations.en;
    document.documentElement.lang = currentLanguage;

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        const translated = t(key);
        if (key === "bannerTitle") element.innerHTML = translated;
        else element.textContent = translated;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
        element.placeholder = t(element.dataset.i18nPlaceholder);
    });

    // Translate authentication screen labels and controls.
    if (el("authTitle")) el("authTitle").textContent = authMode === "signup" ? authText.titleSignup : authText.titleLogin;
    if (el("authSubtitle")) el("authSubtitle").textContent = authMode === "signup" ? authText.subtitleSignup : authText.subtitleLogin;
    if (el("googleLoginBtn")) el("googleLoginBtn").innerHTML = '<span class="google-mark" aria-hidden="true">G</span> ' + authText.google;
    const divider = document.querySelector(".auth-divider span");
    if (divider) divider.textContent = authText.divider;
    const labels = document.querySelectorAll("#authForm label");
    labels.forEach(label => {
        if (label.htmlFor === "authName") label.textContent = authText.fullName;
        if (label.htmlFor === "authEmail") label.textContent = authText.email;
        if (label.htmlFor === "authPassword") label.textContent = authText.password;
    });
    if (el("authName")) el("authName").placeholder = authText.namePlaceholder;
    if (el("authEmail")) el("authEmail").placeholder = authText.emailPlaceholder;
    if (el("authPassword")) el("authPassword").placeholder = authText.passwordPlaceholder;
    if (el("authSubmitBtn")) el("authSubmitBtn").textContent = authMode === "signup" ? authText.createAccount : authText.signIn;
    if (el("authSwitchText")) el("authSwitchText").textContent = authMode === "signup" ? authText.existingUser : authText.newUser;
    if (el("authModeBtn")) el("authModeBtn").textContent = authMode === "signup" ? authText.signIn : authText.createAccount;
    if (el("logoutBtn")) el("logoutBtn").textContent = authText.logout;

    localStorage.setItem("secureQRLanguage", currentLanguage);
    const currentPage = getCurrentPage();
    if (el("pageTitle")) updatePageTitle(currentPage);

    // Refresh dynamic controls and history in the selected language.
    if (el("generateBtn") && !el("generateBtn").disabled) el("generateBtn").textContent = t("generateButton");
    if (el("downloadBtn")) {
        const span = el("downloadBtn").querySelector("span");
        if (span) span.textContent = t("downloadQR");
    }
    if (el("decryptBtn") && !el("decryptBtn").disabled) el("decryptBtn").textContent = t("unlockButton");
    loadHistory();
}

// =========================================
// SINGLE PAGE NAVIGATION
// =========================================

const pageTitles = {
    dashboard: "pageDashboard",
    generator: "pageGenerator",
    scanner: "pageScanner",
    history: "pageHistory",
    settings: "pageSettings",
    profile: "pageProfile",
    decryptPanel: "pageDecrypt"
};

function getCurrentPage() {
    const hash = window.location.hash.replace("#", "");

    if (window.location.search.includes("qr=")) {
        return "decryptPanel";
    }

    return ["dashboard", "generator", "scanner", "history", "settings"]
        .includes(hash) || hash === "profile" ? hash : "dashboard";
}

function updatePageTitle(page) {
    el("pageTitle").textContent = t(pageTitles[page] || "pageDashboard");
}

function showPage(page, updateAddress = true) {
    const target = el(page);

    if (!target) return;

    // Stop camera when leaving scanner
    if (page !== "scanner" && scanner) {
        stopScanner();
    }

    document.querySelectorAll(".page-view").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll("[data-page]").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === page
        );
    });

    updatePageTitle(page);

    if (updateAddress && page !== "decryptPanel") {
        history.pushState(null, "", "#" + page);
    }

    window.scrollTo(0, 0);
}

document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

document.querySelector(".logo").addEventListener("click", event => {
    event.preventDefault();

    if (new URLSearchParams(location.search).has("qr")) {
        location.href = location.pathname;
    } else {
        showPage("dashboard");
    }
});

window.addEventListener("popstate", () => {
    if (new URLSearchParams(location.search).has("qr")) {
        showPage("decryptPanel", false);
    } else {
        showPage(getCurrentPage(), false);
    }
});

// =========================================
// CONTENT TYPE
// =========================================

el("contentType").addEventListener("change", () => {
    const type = el("contentType").value;

    el("textArea").classList.toggle("hidden", type !== "text");
    el("urlArea").classList.toggle("hidden", type !== "url");
    el("fileArea").classList.toggle("hidden", type !== "file");
});

el("qrFile").addEventListener("change", event => {
    const file = event.target.files[0];

    el("selectedFile").textContent = file ? file.name : "";
});

el("qrImage").addEventListener("change", scanQRFile);

// =========================================
// ENCRYPTION
// =========================================

async function deriveKey(password, salt) {
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt,
            iterations: 250000,
            hash: "SHA-256"
        },
        keyMaterial,
        {
            name: "AES-GCM",
            length: 256
        },
        false,
        ["encrypt", "decrypt"]
    );
}

function toBase64(bytes) {
    let binary = "";
    const chunkSize = 0x8000;

    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(
            ...bytes.subarray(i, i + chunkSize)
        );
    }

    return btoa(binary);
}

function fromBase64(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
}

async function encryptContent(data, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const key = await deriveKey(password, salt);

    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        data
    );

    return {
        salt: toBase64(salt),
        iv: toBase64(iv),
        encrypted
    };
}

// =========================================
// SUPABASE ANONYMOUS SESSION
// =========================================

async function ensureAnonymousSession() {
    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    if (data.session) return data.session;

    const result = await db.auth.signInAnonymously();

    if (result.error) {
        throw new Error(
            "Enable Anonymous Sign-ins in Supabase Authentication settings."
        );
    }

    return result.data.session;
}

// =========================================
// GENERATE SECURE QR
// =========================================

async function generateQR() {
    const button = el("generateBtn");

    if (!window.crypto?.subtle) {
        return showMessage(
            "message",
            "Please use HTTPS or localhost.",
            true
        );
    }

    if (!window.QRCode) {
        return showMessage(
            "message",
            "QR library unavailable. Reload the page.",
            true
        );
    }

    const password = el("qrPassword").value;
    const confirm = el("confirmPassword").value;
    const type = el("contentType").value;

    if (password.length < 8) {
        return showMessage("message", t("passwordShort"), true);
    }

    if (password !== confirm) {
        return showMessage("message", t("passwordMismatch"), true);
    }

    let data;
    let fileName = "secure-content";
    let mimeType = "text/plain";

    try {
        if (type === "text") {
            const value = el("qrContent").value;

            if (!value.trim()) {
                throw new Error(t("enterMessage"));
            }

            data = new TextEncoder().encode(value);
        }

        if (type === "url") {
            const value = el("qrUrl").value.trim();

            if (!value) {
                throw new Error(t("enterURL"));
            }

            const parsed = new URL(value);

            if (!["http:", "https:"].includes(parsed.protocol)) {
                throw new Error(t("invalidURL"));
            }

            data = new TextEncoder().encode(parsed.href);
            mimeType = "text/plain";
            fileName = "website-link.txt";
        }

        if (type === "file") {
            const file = el("qrFile").files[0];

            if (!file) {
                throw new Error(t("selectFile"));
            }

            if (file.size > 25 * 1024 * 1024) {
                throw new Error(t("largeFile"));
            }

            data = await file.arrayBuffer();
            fileName = file.name;
            mimeType = file.type || "application/octet-stream";
        }

        button.disabled = true;
        button.textContent = getPasswordToggleLabel(input.type === "text");

        const { data: userData, error: userError } = await db.auth.getUser();
        if (userError || !userData.user || userData.user.is_anonymous) {
            throw new Error("Please sign in before generating a QR code.");
        }
        const ownerId = userData.user.id;

        // Encrypt before cloud upload
        const encrypted = await encryptContent(data, password);

        const id = crypto.randomUUID();
        const path = `${ownerId}/${id}.bin`;

        const encryptedBlob = new Blob(
            [encrypted.encrypted],
            { type: "application/octet-stream" }
        );

        const { error: uploadError } = await db.storage
            .from("encrypted-files")
            .upload(path, encryptedBlob, {
                contentType: "application/octet-stream",
                upsert: false
            });

        if (uploadError) throw uploadError;

        const record = {
            id,
            owner_id: ownerId,
            storage_path: path,
            salt: encrypted.salt,
            iv: encrypted.iv,
            content_type: type,
            file_name: fileName,
            mime_type: mimeType
        };

        const { error: saveError } = await db
            .from("secure_qr")
            .insert(record);

        if (saveError) {
            await db.storage
                .from("encrypted-files")
                .remove([path]);

            throw saveError;
        }

        // Generate absolute deployed website URL.
        // Keep the existing hosting subdirectory if present.
        const qrURL = new URL(window.location.href);

        qrURL.search = "";
        qrURL.hash = "";
        qrURL.searchParams.set("qr", id);

        // Generate QR
        el("qrcode").innerHTML = "";

        new QRCode(el("qrcode"), {
            text: qrURL.href,
            width: 220,
            height: 220,
            correctLevel: QRCode.CorrectLevel.H
        });

        currentQR = id;

        el("qrPlaceholderText").textContent = t("qrReady");
        el("downloadBtn").disabled = false;

        saveHistory();

        showMessage("message", t("qrSuccess"));

        el("qrPassword").value = "";
        el("confirmPassword").value = "";

    } catch (error) {
        console.error(error);

        showMessage(
            "message",
            error.message || t("qrFailed"),
            true
        );
    } finally {
        button.disabled = false;
        button.textContent = t("generateButton");
    }
}

// =========================================
// DOWNLOAD QR
// =========================================

function downloadQR() {
    const canvas = document.querySelector("#qrcode canvas");
    const image = document.querySelector("#qrcode img");

    let url;

    if (canvas) {
        url = canvas.toDataURL("image/png");
    } else if (image) {
        url = image.src;
    } else {
        return showMessage(
            "message",
            t("generateFirst"),
            true
        );
    }

    const link = document.createElement("a");

    link.download = "Secure-QR.png";
    link.href = url;
    link.click();
}

// =========================================
// DECRYPT SECURE QR
// =========================================

async function decryptQR() {
    const id = new URLSearchParams(window.location.search).get("qr");
    const passwordInput = el("decryptPassword");
    const button = el("decryptBtn");

    let debugStep = "Checking QR link";

    if (!id) {
        showMessage("decryptMessage", t("invalidLink"), true);
        return;
    }

    if (!passwordInput || !passwordInput.value) {
        showMessage("decryptMessage", t("enterYourPassword"), true);
        return;
    }

    const password = passwordInput.value;

    try {
        button.disabled = true;
        button.textContent = t("unlocking");

        // Step 1: Create anonymous guest session
        debugStep = "Creating guest session";

        const session = await ensureAnonymousSession();
        const jwtPayload = session?.access_token
    ? JSON.parse(
        atob(
            session.access_token
                .split(".")[1]
                .replace(/-/g, "+")
                .replace(/_/g, "/")
        )
    )
    : null;

console.log("QR AUTH DETAILS:", JSON.stringify({
    userId: session?.user?.id,
    isAnonymous: session?.user?.is_anonymous,
    hasAccessToken: Boolean(session?.access_token),
    jwtRole: jwtPayload?.role,
    tokenExpiry: jwtPayload?.exp
        ? new Date(jwtPayload.exp * 1000).toISOString()
        : null
}));
        console.log("QR AUTH CHECK:", {
    sessionExists: Boolean(session),
    userId: session?.user?.id,
    isAnonymous: session?.user?.is_anonymous
});
console.log("QR Session Diagnostic:", {
    sessionExists: Boolean(session),
    isAnonymous: session?.user?.is_anonymous,
    hasAccessToken: Boolean(session?.access_token)
});
        if (!session?.user) {
            throw new Error("Guest session was not created.");
        }

        // Step 2: Load QR record
        debugStep = "Loading QR record";

        const { data: records, error: recordError } =
            await db.rpc("get_shared_secure_qr", {
                p_qr_id: id
            });

        if (recordError) throw recordError;
const record = Array.isArray(records)
    ? records[0]
    : records;
if (!record) {
    throw new Error(
        "This QR code has expired or is unavailable."
    );
}
console.log("QR RECORD CHECK:", {
    recordFound: Boolean(record),
    qrId: record?.id,
    storagePath: record?.storage_path
});


         console.log("QR RECORD CHECK:", {
    recordFound: Boolean(record),
    qrId: record?.id,
    storagePath: record?.storage_path
});
        
        // Step 3: Download encrypted file

        // Step 3: Request temporary signed download URL
        debugStep = "Requesting secure download link";

        const { data: signedResult, error: signedError } =
            await db.functions.invoke(
                "get-shared-qr-file",
                {
                    body: {
                        qr_id: id
                    },
                    headers: {
                        Authorization: `Bearer ${session.access_token}`
                    }
                }
            );

        
if (signedError) {
    let responseDetails = null;

    try {
        if (signedError.context instanceof Response) {
            responseDetails = await signedError.context.clone().json();
        }
    } catch (parseError) {
        console.warn("Could not parse function error response:", parseError);
    }

    console.error("SECURE QR FUNCTION ERROR:", {
        name: signedError.name,
        message: signedError.message,
        status: signedError.context?.status,
        response: responseDetails
    });

    const detailsText = responseDetails
        ? JSON.stringify(responseDetails)
        : (signedError.message || String(signedError));

    throw new Error(
        `Secure download link failed (${signedError.context?.status || "unknown"}): ${detailsText}`
    );
}


        // Step 4: Download encrypted file
        debugStep = "Downloading encrypted file";

        const fileResponse = await fetch(
            signedResult.signedUrl,
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (!fileResponse.ok) {
            throw new Error(
                `Signed download failed: HTTP ${fileResponse.status}`
            );
        }

        const encryptedData =
            await fileResponse.arrayBuffer();

        if (encryptedData.byteLength === 0) {
            throw new Error("Downloaded encrypted file is empty.");
        }

        console.log("Signed download successful:", {
            downloaded: true,
            size: encryptedData.byteLength
        });

        // Step 4: Derive encryption key
        debugStep = "Creating decryption key";

        const key = await deriveKey(
            password,
            fromBase64(record.salt)
        );

        // Step 5: Decrypt content
        debugStep = "Decrypting content";

        const decrypted = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: fromBase64(record.iv)
            },
            key,
            encryptedData
        );

        const blob = new Blob(
            [decrypted],
            {
                type: record.mime_type || "application/octet-stream"
            }
        );

        // Step 6: Display content
        debugStep = "Displaying content";

        displayDecryptedContent(blob, record);

        showMessage("decryptMessage", t("unlocked"));
        passwordInput.value = "";

    } catch (error) {
        console.error("QR Unlock Error:", debugStep, error);

        el("decryptedResult")?.replaceChildren();

        showMessage(
            "decryptMessage",
            debugStep + ": " + (error.message || error.name),
            true
        );

    } finally {
        if (button) {
            button.disabled = false;

            const span = button.querySelector("span");

            if (span) {
                span.textContent = t("unlockButton");
            } else {
                button.textContent = t("unlockButton");
            }
        }
    }
}
// =========================================
// DISPLAY DECRYPTED CONTENT
// =========================================

function displayDecryptedContent(blob, record) {
    const result = el("decryptedResult");

    result.innerHTML = "";

    if (activeObjectURL) {
        URL.revokeObjectURL(activeObjectURL);
    }

    activeObjectURL = URL.createObjectURL(blob);

    const mime = record.mime_type || "";

    if (mime.startsWith("image/")) {
        const image = document.createElement("img");

        image.src = activeObjectURL;
        image.alt = "Decrypted image";
        image.className = "decrypted-image";

        result.appendChild(image);

    } else if (mime.startsWith("video/")) {
        const video = document.createElement("video");

        video.src = activeObjectURL;
        video.controls = true;
        video.playsInline = true;
        video.className = "decrypted-media";

        result.appendChild(video);

    } else if (mime.startsWith("audio/")) {
        const audio = document.createElement("audio");

        audio.src = activeObjectURL;
        audio.controls = true;
        audio.className = "decrypted-media";

        result.appendChild(audio);

    } else if (mime === "application/pdf") {
        const frame = document.createElement("iframe");

        frame.src = activeObjectURL;
        frame.className = "pdf-viewer";
        frame.title = "Decrypted PDF";

        result.appendChild(frame);

    } else if (
        record.content_type === "text" ||
        record.content_type === "url" ||
        mime.startsWith("text/")
    ) {
        blob.text().then(text => {
            if (record.content_type === "url") {
                try {
                    const url = new URL(text);

                    if (["http:", "https:"].includes(url.protocol)) {
                        const link = document.createElement("a");

                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = url.href;

                        result.appendChild(link);
                        return;
                    }
                } catch {}
            }

            const output = document.createElement("pre");

            output.textContent = text;

            result.appendChild(output);
        });

    } else {
        const link = document.createElement("a");

        link.href = activeObjectURL;
        link.download = record.file_name || "secure-file";
        link.textContent = t("downloadFile");

        result.appendChild(link);
    }
}

// =========================================
// CAMERA SCANNER
// =========================================

async function startScanner() {
    if (scannerStarting) {
        return showMessage("scanStatus", t("scannerBusy"), true);
    }

    if (scanner) {
        if (scanner.isScanning) {
            return showMessage("scanStatus", t("scannerBusy"));
        }

        await stopScanner();
    }

    if (!window.Html5Qrcode) {
        return showMessage(
            "scanStatus",
            t("scannerLibrary"),
            true
        );
    }

    if (!navigator.mediaDevices?.getUserMedia) {
        return showMessage(
            "scanStatus",
            t("cameraError"),
            true
        );
    }

    scannerStarting = true;

    try {
        scanner = new Html5Qrcode("reader");

        await scanner.start(
            { facingMode: "environment" },
            {
                fps: 10,
                qrbox: (width, height) => {
                    const size = Math.min(width, height, 280);
                    return { width: size, height: size };
                },
                aspectRatio: 1
            },
            decodedText => {
                handleScannedQR(decodedText);
            },
            () => {}
        );

        showMessage("scanStatus", t("cameraStarted"));

    } catch (error) {
        console.error(error);

        if (scanner) {
            try {
                if (scanner.isScanning) {
                    await scanner.stop();
                }

                await scanner.clear();
            } catch {}

            scanner = null;
        }

        showMessage(
            "scanStatus",
            t("cameraError"),
            true
        );
    } finally {
        scannerStarting = false;
    }
}

async function stopScanner() {
    if (!scanner) return;

    const oldScanner = scanner;
    scanner = null;

    try {
        if (oldScanner.isScanning) {
            await oldScanner.stop();
        }

        await oldScanner.clear();

        showMessage("scanStatus", t("cameraStopped"));

    } catch (error) {
        console.warn("Scanner stop:", error);
    }
}

// =========================================
// QR IMAGE SCAN
// =========================================

async function scanQRFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.Html5Qrcode) {
        showMessage("scanStatus", t("scannerLibrary"), true);
        event.target.value = "";
        return;
    }

    if (!file.type.startsWith("image/")) {
        showMessage("scanStatus", "Please choose a PNG, JPG, or other image file.", true);
        event.target.value = "";
        return;
    }

    let temporaryScanner = null;
    let temporaryElement = null;

    try {
        showMessage("scanStatus", "Reading QR image...");

        // Keep image decoding separate from the live camera's #reader element.
        // Reusing #reader can cause conflicts when the camera scanner has mounted UI.
        if (scanner) {
            await stopScanner();
        }

        temporaryElement = document.createElement("div");
        temporaryElement.id = "qr-file-reader-" + Date.now();
        temporaryElement.style.position = "fixed";
        temporaryElement.style.left = "-10000px";
        temporaryElement.style.top = "0";
        temporaryElement.style.width = "420px";
        temporaryElement.style.height = "420px";
        temporaryElement.style.overflow = "hidden";
        document.body.appendChild(temporaryElement);

        temporaryScanner = new Html5Qrcode(temporaryElement.id);

        let decodedText = "";

        try {
            // html5-qrcode's file decoder
            decodedText = await temporaryScanner.scanFile(file, false);
        } catch (libraryError) {
            console.warn("html5-qrcode image decode failed; trying browser QR detector.", libraryError);

            // Native fallback on browsers that implement BarcodeDetector.
            if ("BarcodeDetector" in window && "createImageBitmap" in window) {
                const detector = new BarcodeDetector({ formats: ["qr_code"] });
                const bitmap = await createImageBitmap(file);

                try {
                    const results = await detector.detect(bitmap);
                    if (results.length > 0) {
                        decodedText = results[0].rawValue || "";
                    }
                } finally {
                    bitmap.close?.();
                }
            }

            if (!decodedText) throw libraryError;
        }

        if (!decodedText) {
            throw new Error("No QR code was found in the selected image.");
        }

        showMessage("scanStatus", "QR detected. Opening secure page...");
        handleScannedQR(decodedText);

    } catch (error) {
        console.error("QR image scan failed:", error);

        const message = error?.message || "";
        if (message.includes("No QR code") || message.toLowerCase().includes("qr code parse")) {
            showMessage(
                "scanStatus",
                "No readable QR code found. Upload a clear, uncropped PNG/JPG image.",
                true
            );
        } else {
            showMessage(
                "scanStatus",
                "Unable to read this QR image. Try a clear, uncropped PNG/JPG image.",
                true
            );
        }
    } finally {
        if (temporaryScanner) {
            try {
                await temporaryScanner.clear();
            } catch (cleanupError) {
                console.warn("Temporary QR scanner cleanup:", cleanupError);
            }
        }

        if (temporaryElement?.parentNode) {
            temporaryElement.parentNode.removeChild(temporaryElement);
        }

        // Allow selecting the same image again after a failed scan.
        event.target.value = "";
    }
}

// =========================================
// HANDLE SCANNED QR
// =========================================

function handleScannedQR(value) {
    try {
        const url = new URL(value);

        const currentOrigin = window.location.origin;

        const secureProtocol =
            url.protocol === "https:" ||
            (["localhost", "127.0.0.1"].includes(url.hostname) && url.protocol === "http:");

        if (
            secureProtocol &&
            url.origin === currentOrigin &&
            url.searchParams.has("qr")
        ) {
            const id = url.searchParams.get("qr");

            if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
                throw new Error("Invalid QR ID");
            }

            // Stop camera and redirect to the unlock page
            const destination = new URL(
                window.location.pathname,
                window.location.origin
            );

            destination.searchParams.set("qr", id);

            window.location.assign(destination.href);

        } else {
            showMessage(
                "scanStatus",
                t("notSecureQR"),
                true
            );
        }

    } catch (error) {
        console.error(error);

        showMessage(
            "scanStatus",
            t("invalidQR"),
            true
        );
    }
}

// =========================================
// LOCAL HISTORY
// =========================================

async function loadHistory() {
   const list = el("historyList");
if (!list) return;

list.replaceChildren();

if (!currentUser?.id) return;

showHistorySkeleton(list);
showHistorySkeleton(list);
    try {
        const { data: items, error } = await db
            .from("secure_qr")
            .select("id, file_name, content_type, created_at")
            .eq("owner_id", currentUser.id)
            .order("created_at", { ascending: false });

        if (error) throw error;
list.replaceChildren();
        if (el("totalQRCount"))
            el("totalQRCount").textContent = items.length;

        if (el("historyCount"))
            el("historyCount").textContent = items.length;

        const search = (
            el("historySearch")?.value || ""
        ).trim().toLowerCase();

        const filtered = items.filter(item =>
            (item.file_name || item.content_type || "")
                .toLowerCase().includes(search)
        );

        if (!filtered.length) {
            const p = document.createElement("p");
            p.className = "muted";
            p.textContent = items.length
                ? t("noSearchResults")
                : t("noHistoryText");

            list.appendChild(p);
            return;
        }

        filtered.forEach(item => {
            const row = document.createElement("article");
            row.className = "history-item";

            const info = document.createElement("div");
            info.className = "history-item-info";

            const title = document.createElement("h3");
            title.textContent =
                item.file_name || item.content_type || "Secure QR";

            const date = document.createElement("p");
            date.className = "muted";
            date.textContent = item.created_at
                ? new Date(item.created_at).toLocaleString(currentLanguage)
                : "";

            info.append(title, date);

            const actions = document.createElement("div");
            actions.className = "history-actions";

            const open = document.createElement("button");
            open.textContent = t("openQR");
            open.onclick = () => {
                location.href = buildSecureQRUrl(item.id);
            };

            const share = document.createElement("button");
            share.textContent = t("share");
            share.onclick = () => shareSecureQR(item.id);

            const rename = document.createElement("button");
            rename.textContent = t("rename");
            rename.onclick = () => renameHistoryItem(item.id);

            const del = document.createElement("button");
            del.textContent = t("delete");
            del.onclick = () => deleteHistoryItem(item.id);

            actions.append(open, share, rename, del);
            row.append(info, actions);
            list.appendChild(row);
        });

    } catch (error) {
        console.error("Cloud History Error:", error);
        showMessage(
            "message",
            "Unable to load QR history: " + error.message,
            true
        );
    }
}
// =========================================
// THEME
// =========================================

function changeTheme() {
    const theme = el("themeSelect").value;

    document.body.classList.toggle(
        "light",
        theme === "light"
    );

    localStorage.setItem("secureQRTheme", theme);
}

// =========================================
// AUTHENTICATION (EMAIL + GOOGLE)
// =========================================

function setAuthMode(mode) {
    authMode = mode;

    const signup = mode === "signup";
    const words = authTranslations[currentLanguage] || authTranslations.en;

    if (el("authTitle")) {
        el("authTitle").textContent = signup
            ? words.titleSignup
            : words.titleLogin;
    }

    if (el("authSubtitle")) {
        el("authSubtitle").textContent = signup
            ? words.subtitleSignup
            : words.subtitleLogin;
    }

    if (el("authSubmitBtn")) {
        el("authSubmitBtn").textContent = signup
            ? words.createAccount
            : words.signIn;
    }

    if (el("authSwitchText")) {
        el("authSwitchText").textContent = signup
            ? words.existingUser
            : words.newUser;
    }

    if (el("authModeBtn")) {
        el("authModeBtn").textContent = signup
            ? words.signIn
            : words.createAccount;
    }

    if (el("authNameWrap")) {
        el("authNameWrap").classList.toggle("hidden", !signup);
    }

    if (el("authName")) {
        el("authName").required = signup;
    }

    const nameLabel = document.querySelector('label[for="authName"]');
    if (nameLabel) {
        nameLabel.classList.toggle("hidden", !signup);
    }

    if (el("authPassword")) {
        el("authPassword").autocomplete = signup
            ? "new-password"
            : "current-password";
    }

   
    showMessage("authMessage", "");
}

function showAuthScreen() {
    el("authScreen")?.classList.remove("hidden");
    if (el("appShell")) {
        el("appShell").style.display = "none";
        el("appShell").classList.add("hidden");
    }
    document.body.classList.remove("recipient-mode");
}

function showWorkspace(user) {
    currentUser = user;
    el("authScreen")?.classList.add("hidden");
    if (el("appShell")) {
        el("appShell").style.display = "";
        el("appShell").classList.remove("hidden");
    }
    document.body.classList.remove("recipient-mode");
    el("accountEmail").textContent = user.email || "Signed in with Google";
    el("accountEmail").title = user.email || "";
    loadHistory();
    const page = getCurrentPage();
    showPage(["dashboard", "generator", "scanner", "history", "settings", "profile"].includes(page) ? page : "dashboard", false);
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    if (authBusy) return;

    const email = el("authEmail").value.trim();
    const password = el("authPassword").value;
    const fullName = el("authName").value.trim();

    if (!email || !password) {
        return showMessage("authMessage", "Enter your email and password.", true);
    }
    if (authMode === "signup" && password.length < 6) {
        return showMessage("authMessage", "Password must contain at least 6 characters.", true);
    }

    authBusy = true;
    if (el("authSubmitBtn")) el("authSubmitBtn").disabled = true;
    if (el("googleLoginBtn")) el("googleLoginBtn").disabled = true;
    showMessage("authMessage", authMode === "signup" ? "Creating your account..." : "Signing in...");

    try {
        if (authMode === "signup") {
            const { data, error } = await db.auth.signUp({
                email,
                password,
                options: {
                    data: fullName ? { full_name: fullName } : {},
                    emailRedirectTo: window.location.origin + window.location.pathname
                }
            });
            if (error) throw error;

            if (data.session && data.user && !data.user.is_anonymous) {
                showWorkspace(data.user);
            } else {
                showMessage("authMessage", "Account created. Check your email and confirm your address, then sign in.");
            }
        } else {
            const { data, error } = await db.auth.signInWithPassword({ email, password });
            if (error) throw error;
            if (!data.user || data.user.is_anonymous) throw new Error("Sign-in did not return an authenticated account.");
            showWorkspace(data.user);
        }
    } catch (error) {
        console.error("Authentication error:", error);
        showMessage("authMessage", error.message || "Authentication failed. Please try again.", true);
    } finally {
        authBusy = false;
        if (el("authSubmitBtn")) el("authSubmitBtn").disabled = false;
        if (el("googleLoginBtn")) el("googleLoginBtn").disabled = false;
    }
}

async function signInWithGoogle() {
    if (authBusy) return;
    authBusy = true;
    if (el("googleLoginBtn")) el("googleLoginBtn").disabled = true;
    showMessage("authMessage", "Connecting to Google...");
    try {
        const { error } = await db.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: window.location.origin + window.location.pathname
            }
        });
        if (error) throw error;
    } catch (error) {
        console.error("Google sign-in error:", error);
        showMessage("authMessage", error.message || "Google sign-in failed.", true);
        authBusy = false;
        if (el("googleLoginBtn")) el("googleLoginBtn").disabled = false;
    }
}

// =========================================
// SIGN OUT
// =========================================

async function signOutUser() {
    try {
        const { error } = await db.auth.signOut();

        if (error) throw error;

        currentUser = null;
        showAuthScreen();
        setAuthMode("login");

    } catch (error) {
        console.error("Sign out error:", error);

        showMessage(
            "authMessage",
            error.message || "Unable to sign out.",
            true
        );
    }
}
// =========================================
// EVENTS
// =========================================

el("languageSelect").addEventListener(
    "change",
    changeLanguage
);

el("themeSelect").addEventListener(
    "change",
    changeTheme
);

el("generateBtn").addEventListener(
    "click",
    generateQR
);

el("downloadBtn").addEventListener(
    "click",
    downloadQR
);

el("decryptBtn").addEventListener(
    "click",
    decryptQR
);

el("startCameraBtn").addEventListener(
    "click",
    startScanner
);

el("stopCameraBtn").addEventListener(
    "click",
    stopScanner
);

el("decryptPassword").addEventListener("keydown", event => {
    if (event.key === "Enter") {
        decryptQR();
    }
});

// Authentication events
el("authForm")?.addEventListener("submit", handleAuthSubmit);
el("authModeBtn")?.addEventListener("click", () => setAuthMode(authMode === "login" ? "signup" : "login"));
el("loginTab")?.addEventListener("click", () => setAuthMode("login"));
el("signupTab")?.addEventListener("click", () => setAuthMode("signup"));
el("forgotPasswordBtn")?.addEventListener(
    "click",
    sendPasswordResetEmail
);
el("googleLoginBtn")?.addEventListener("click", signInWithGoogle);
el("logoutBtn")?.addEventListener("click", signOutUser);

// =========================================
// INITIALIZATION
// =========================================
async function initializeAuthentication() {

    if (recipientMode) {
        document.body.classList.add("recipient-mode");
        el("authScreen")?.classList.add("hidden");

        if (el("appShell")) {
            el("appShell").style.display = "";
            el("appShell").classList.remove("hidden");
        }

        currentUser = null;
        return;
    }

    setAuthMode("login");
    showAuthScreen();

    const hashParams = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
    );

    const queryParams = new URLSearchParams(
        window.location.search
    );

    let recoveryMode =
        hashParams.get("type") === "recovery" ||
        queryParams.get("type") === "recovery";

    // Listen BEFORE checking the session
    db.auth.onAuthStateChange((event, session) => {

        if (recipientMode) return;

        if (event === "PASSWORD_RECOVERY") {
            recoveryMode = true;
            currentUser = session?.user || null;
            showPasswordRecoveryForm();
            return;
        }

        if (recoveryMode) return;

        const user = session?.user;

        if (user && !user.is_anonymous) {
            showWorkspace(user);
        } else {
            currentUser = null;
            showAuthScreen();
        }
    });

    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    const user = data.session?.user;

    if (recoveryMode && user && !user.is_anonymous) {
        currentUser = user;
        showPasswordRecoveryForm();
        return;
    }

    if (user && !user.is_anonymous) {
        showWorkspace(user);
    } else {
        if (user?.is_anonymous) {
            await db.auth.signOut();
        }

        showAuthScreen();
    }
}

async function initializeApp() {
    const savedLanguage =
        localStorage.getItem("secureQRLanguage") || "en";

    const savedTheme =
        localStorage.getItem("secureQRTheme") || "dark";

    el("languageSelect").value =
        translations[savedLanguage] ? savedLanguage : "en";

    el("themeSelect").value =
        savedTheme === "light" ? "light" : "dark";

    changeLanguage();
    changeTheme();

    const params = new URLSearchParams(window.location.search);
    if (params.has("qr")) {
        document.body.classList.add("recipient-mode");
        el("authScreen")?.classList.add("hidden");
        if (el("appShell")) {
        el("appShell").style.display = "";
        el("appShell").classList.remove("hidden");
    }
        showPage("decryptPanel", false);
        el("decryptFileName").textContent = t("unlockDescription");
        return;
    }

    await initializeAuthentication();
}

initializeApp().catch(error => {
    console.error("App initialization failed:", error);
    showAuthScreen();
    showMessage("authMessage", "Unable to initialize sign-in. Check your Supabase configuration.", true);
});

// =========================================
// FEATURE UPDATE: progress, share, searchable history, safe deletion, profile translations
// =========================================

const extraTranslations = {
 en: { profileNav:"Profile", profileEyebrow:"ACCOUNT", profileTitle:"Profile", profileProviderLabel:"Sign-in method:", searchHistory:"Search history", searchPlaceholder:"Search by saved name...", shareQR:"Share QR", share:"Share", rename:"Rename", delete:"Delete", cancel:"Cancel", confirmTitle:"Confirm deletion", confirmDelete:"Delete this QR history item? The associated encrypted file will also be removed if permitted.", renamed:"QR name updated on this browser.", deleted:"QR item deleted.", deleteFailed:"Could not delete this QR item. Check your Supabase delete permissions.", noSearchResults:"No matching QR codes.", progressNote:"Progress shows completed processing stages; exact upload byte progress is not available from the storage client.", stageValidate:"Validating content", stageEncrypt:"Encrypting content", stageUpload:"Uploading encrypted file", stageSave:"Saving secure record", stageQR:"Creating QR code", stageDone:"Completed", profileUnknown:"Not available", pageProfile:"Profile", logout:"Log out", googleProvider:"Google", emailProvider:"Email" },
 ta: { profileNav:"சுயவிவரம்", profileEyebrow:"கணக்கு", profileTitle:"சுயவிவரம்", profileProviderLabel:"உள்நுழைவு முறை:", searchHistory:"வரலாற்றைத் தேடு", searchPlaceholder:"பெயரால் தேடுங்கள்...", shareQR:"QR பகிர்", share:"பகிர்", rename:"பெயர் மாற்று", delete:"நீக்கு", cancel:"ரத்து", confirmTitle:"நீக்குவதை உறுதிப்படுத்தவும்", confirmDelete:"இந்த QR வரலாற்றை நீக்கவா? அனுமதி இருந்தால் குறியாக்கப்பட்ட கோப்பும் நீக்கப்படும்.", renamed:"இந்த உலாவியில் QR பெயர் மாற்றப்பட்டது.", deleted:"QR நீக்கப்பட்டது.", deleteFailed:"QR நீக்க முடியவில்லை. Supabase delete அனுமதியைச் சரிபார்க்கவும்.", noSearchResults:"பொருத்தமான QR எதுவும் இல்லை.", progressNote:"முடிந்த செயல்பாட்டு நிலைகளின் அடிப்படையில் முன்னேற்றம் காட்டப்படுகிறது; பதிவேற்றத்தின் துல்லியமான byte முன்னேற்றம் கிடைக்காது.", stageValidate:"தகவலைச் சரிபார்க்கிறது", stageEncrypt:"தகவலை குறியாக்கம் செய்கிறது", stageUpload:"குறியாக்கப்பட்ட கோப்பை பதிவேற்றுகிறது", stageSave:"பாதுகாப்பு பதிவை சேமிக்கிறது", stageQR:"QR உருவாக்குகிறது", stageDone:"முடிந்தது", profileUnknown:"கிடைக்கவில்லை", pageProfile:"சுயவிவரம்", logout:"வெளியேறு", googleProvider:"Google", emailProvider:"மின்னஞ்சல்" },
 te: { profileNav:"ప్రొఫైల్", profileEyebrow:"ఖాతా", profileTitle:"ప్రొఫైల్", profileProviderLabel:"సైన్-ఇన్ విధానం:", searchHistory:"చరిత్రను వెతకండి", searchPlaceholder:"పేరు ద్వారా వెతకండి...", shareQR:"QR షేర్ చేయండి", share:"షేర్", rename:"పేరు మార్చండి", delete:"తొలగించండి", cancel:"రద్దు", confirmTitle:"తొలగింపును నిర్ధారించండి", confirmDelete:"ఈ QR చరిత్ర అంశాన్ని తొలగించాలా? అనుమతి ఉంటే ఎన్‌క్రిప్ట్ చేసిన ఫైల్ కూడా తొలగించబడుతుంది.", renamed:"ఈ బ్రౌజర్‌లో QR పేరు మార్చబడింది.", deleted:"QR తొలగించబడింది.", deleteFailed:"QR తొలగించలేకపోయాం. Supabase delete అనుమతులను తనిఖీ చేయండి.", noSearchResults:"సరిపోలే QRలు లేవు.", progressNote:"పూర్తయిన దశల ఆధారంగా ప్రోగ్రెస్ చూపబడుతుంది; ఖచ్చితమైన upload byte ప్రోగ్రెస్ అందుబాటులో లేదు.", stageValidate:"కంటెంట్‌ను తనిఖీ చేస్తోంది", stageEncrypt:"కంటెంట్‌ను ఎన్‌క్రిప్ట్ చేస్తోంది", stageUpload:"ఎన్‌క్రిప్ట్ చేసిన ఫైల్‌ను అప్‌లోడ్ చేస్తోంది", stageSave:"సురక్షిత రికార్డును సేవ్ చేస్తోంది", stageQR:"QR సృష్టిస్తోంది", stageDone:"పూర్తయింది", profileUnknown:"అందుబాటులో లేదు", pageProfile:"ప్రొఫైల్", logout:"లాగ్ అవుట్", googleProvider:"Google", emailProvider:"ఇమెయిల్" },
 hi: { profileNav:"प्रोफ़ाइल", profileEyebrow:"खाता", profileTitle:"प्रोफ़ाइल", profileProviderLabel:"साइन-इन तरीका:", searchHistory:"इतिहास खोजें", searchPlaceholder:"नाम से खोजें...", shareQR:"QR साझा करें", share:"साझा करें", rename:"नाम बदलें", delete:"हटाएं", cancel:"रद्द करें", confirmDelete:"क्या यह QR इतिहास आइटम हटाएं? अनुमति होने पर एन्क्रिप्टेड फ़ाइल भी हटाई जाएगी।", renamed:"इस ब्राउज़र में QR का नाम अपडेट हुआ।", deleted:"QR आइटम हटा दिया गया।", deleteFailed:"QR हटाया नहीं जा सका। Supabase delete अनुमति जांचें।", noSearchResults:"कोई मेल खाता QR नहीं मिला।", progressNote:"प्रगति पूरे हुए चरणों को दिखाती है; सटीक upload byte progress उपलब्ध नहीं है।", stageValidate:"सामग्री जांच रहे हैं", stageEncrypt:"सामग्री एन्क्रिप्ट कर रहे हैं", stageUpload:"एन्क्रिप्टेड फ़ाइल अपलोड हो रही है", stageSave:"सुरक्षित रिकॉर्ड सहेज रहे हैं", stageQR:"QR बना रहे हैं", stageDone:"पूरा हुआ", profileUnknown:"उपलब्ध नहीं", pageProfile:"प्रोफ़ाइल", logout:"लॉग आउट", googleProvider:"Google", emailProvider:"ईमेल" }
};

for (const lang of Object.keys(extraTranslations)) Object.assign(translations[lang] || (translations[lang] = {}), extraTranslations[lang]);

function updateGenerationProgress(percent, stageKey) {
 const wrap=el("generationProgress"), bar=el("progressBar"), label=el("progressStage"), value=el("progressPercent");
 if (!wrap || !bar || !label || !value) return;
 wrap.classList.remove("hidden");
 bar.style.width=Math.max(0,Math.min(100,percent))+"%";
 value.textContent=Math.max(0,Math.min(100,percent))+"%";
 label.textContent=t(stageKey);
}

async function generateQR() {
 const button=el("generateBtn");
 if (button.disabled) return;
 const password=el("qrPassword").value, confirm=el("confirmPassword").value, type=el("contentType").value;
 const progress=el("generationProgress");
 if (!window.crypto?.subtle) return showMessage("message","Please use HTTPS or localhost.",true);
 if (!window.QRCode) return showMessage("message","QR library unavailable. Reload the page.",true);
 let data, fileName="secure-content", mimeType="text/plain", uploadedPath=null, saved=false;
 try {
  button.disabled=true;
  let expiresAt = null;

const expiryValue =
    document.getElementById("qrExpiryInput")?.value || "";

if (expiryValue) {
    const expiryDate = new Date(expiryValue);

    if (
        Number.isNaN(expiryDate.getTime()) ||
        expiryDate.getTime() <= Date.now()
    ) {
        throw new Error("Please choose a valid future expiry date.");
    }

    expiresAt = expiryDate.toISOString();
}
  if(password.length<8) throw new Error(t("passwordShort"));
  if(password!==confirm) throw new Error(t("passwordMismatch"));
  updateGenerationProgress(5,"stageValidate");
  if(type==="text") { const v=el("qrContent").value; if(!v.trim()) throw new Error(t("enterMessage")); data=new TextEncoder().encode(v); }
  else if(type==="url") { const v=el("qrUrl").value.trim(); if(!v) throw new Error(t("enterURL")); const u=new URL(v); if(!["http:","https:"].includes(u.protocol)) throw new Error(t("invalidURL")); data=new TextEncoder().encode(u.href); fileName="website-link.txt"; }
  else if(type==="file") { const f=el("qrFile").files[0]; if(!f) throw new Error(t("selectFile")); if(f.size>25*1024*1024) throw new Error(t("largeFile")); data=await f.arrayBuffer(); fileName=f.name; mimeType=f.type||"application/octet-stream"; }
  else throw new Error("Unsupported content type.");
  const {data:userData,error:userError}=await db.auth.getUser();
  if(userError||!userData.user||userData.user.is_anonymous) throw new Error("Please sign in before generating a QR code.");
  const ownerId=userData.user.id;
  updateGenerationProgress(12,"stageEncrypt");
  const encrypted=await encryptContent(data,password);
  updateGenerationProgress(48,"stageUpload");
  const id=crypto.randomUUID(), path=`${ownerId}/${id}.bin`; uploadedPath=path;
  const encryptedBlob=new Blob([encrypted.encrypted],{type:"application/octet-stream"});
  const {error:uploadError}=await db.storage.from("encrypted-files").upload(path,encryptedBlob,{contentType:"application/octet-stream",upsert:false});
  if(uploadError) throw uploadError;
  updateGenerationProgress(73,"stageSave");
const record = {
    id,
    owner_id: ownerId,
    storage_path: path,
    salt: encrypted.salt,
    iv: encrypted.iv,
    content_type: type,
    file_name: fileName,
    mime_type: mimeType,
    expires_at: expiresAt
};
  const {error:saveError}=await db.from("secure_qr").insert(record);
  if(saveError) throw saveError;
  saved=true;
  updateGenerationProgress(88,"stageQR");
  const qrURL=new URL(window.location.href); qrURL.search=""; qrURL.hash=""; qrURL.searchParams.set("qr",id);
  el("qrcode").replaceChildren();
  new QRCode(el("qrcode"),{text:qrURL.href,width:220,height:220,correctLevel:QRCode.CorrectLevel.H});
  currentQR=id;
  el("qrPlaceholderText").textContent=t("qrReady");
  el("downloadBtn").disabled=false; if(el("shareBtn")) el("shareBtn").disabled=false;
  saveHistory();
  updateGenerationProgress(100,"stageDone");
  showMessage("message",t("qrSuccess"));
  el("qrPassword").value=""; el("confirmPassword").value="";
 } catch(error) {
  console.error("QR generation failed:",error);
  if(uploadedPath && !saved) { try { await db.storage.from("encrypted-files").remove([uploadedPath]); } catch(cleanupError) { console.warn("Encrypted upload cleanup failed:",cleanupError); } }
  showMessage("message",error.message||t("qrFailed"),true);
  if(progress) progress.classList.add("hidden");
 } finally { button.disabled=false; const span=button.querySelector("span"); if(span) span.textContent=t("generateButton"); else button.textContent=t("generateButton"); }
}

function buildSecureQRUrl(id) { const u=new URL(window.location.pathname,window.location.origin); u.searchParams.set("qr",id); return u.href; }


async function createStyledQRBlob(id) {
    const link = buildSecureQRUrl(id);

    // Generate a temporary QR for this exact history item
    const temp = document.createElement("div");

    new QRCode(temp, {
        text: link,
        width: 600,
        height: 600,
        correctLevel: QRCode.CorrectLevel.H
    });

    let qrSource = temp.querySelector("canvas");

    if (!qrSource) {
        const img = temp.querySelector("img");
        if (!img) throw new Error("QR generation failed.");

        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
        });

        qrSource = img;
    }

    // Premium share card
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;

    const ctx = canvas.getContext("2d");

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
    gradient.addColorStop(0, "#101426");
    gradient.addColorStop(0.5, "#29205b");
    gradient.addColorStop(1, "#11152c");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1350);

    // Decorative glow circles
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#a78bfa";
    ctx.beginPath();
    ctx.arc(100, 150, 230, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6366f1";
    ctx.beginPath();
    ctx.arc(1000, 1150, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Branding
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 58px Arial";
    ctx.fillText("SECURE QR", 540, 150);

    ctx.fillStyle = "#b9b8d8";
    ctx.font = "25px Arial";
    ctx.fillText("PRIVATE • ENCRYPTED • PROTECTED", 540, 200);

    // Main card
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(170, 275, 740, 760, 45);
    ctx.fill();

    // QR code with white quiet zone
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrSource, 240, 345, 600, 600);

    // Heading
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 48px Arial";
    ctx.fillText("SCAN TO UNLOCK", 540, 1130);

    ctx.fillStyle = "#c4c5e5";
    ctx.font = "28px Arial";
    ctx.fillText("Enter the password to access content", 540, 1185);

    // Footer
    ctx.fillStyle = "#a5a6c5";
    ctx.font = "22px Arial";
    ctx.fillText("Your content. Your privacy.", 540, 1270);

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error("Unable to create QR image."));
        }, "image/png");
    });
}


async function shareSecureQR(id) {
    if (!id) {
        showMessage("message", "Please generate a QR code first.", true);
        return;
    }

    try {
        const qrLink = buildSecureQRUrl(id);
        const blob = await createStyledQRBlob(id);

        const file = new File(
            [blob],
            "SecureQR-Share.png",
            { type: "image/png" }
        );

        if (
            navigator.share &&
            navigator.canShare &&
            navigator.canShare({ files: [file] })
        ) {
            await navigator.share({
                title: "Secure QR Generator",
                text: `Scan or open your secure QR link:\n${qrLink}`,
                files: [file]
            });
        } else {
            const imageURL = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = imageURL;
            a.download = "SecureQR-Share.png";
            a.click();

            setTimeout(() => URL.revokeObjectURL(imageURL), 1000);

            try {
                await navigator.clipboard.writeText(qrLink);
                showMessage("message", "Share card downloaded and QR link copied!");
            } catch {
                showMessage("message", "Share card downloaded. Copy this link: " + qrLink);
            }
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            console.error("QR sharing failed:", error);
            showMessage("message", "Unable to share QR code.", true);
        }
    }
}

function downloadQR() {
 const canvas=document.querySelector("#qrcode canvas"), img=document.querySelector("#qrcode img");
 let url=canvas?canvas.toDataURL("image/png"):img?.src;
 if(!url) return showMessage("message",t("generateFirst"),true);
 const a=document.createElement("a"); a.download="Secure-QR.png"; a.href=url; a.click();
}
// ==========================================
// QR HISTORY - RENAME
// ==========================================

async function renameHistoryItem(id) {
    if (!currentUser?.id) {
        showMessage("message", "Please sign in first.", true);
        return;
    }

    try {
        const { data: existing, error: readError } = await db
            .from("secure_qr")
            .select("id, file_name, content_type")
            .eq("id", id)
            .eq("owner_id", currentUser.id)
            .maybeSingle();

        if (readError) throw readError;
        if (!existing) throw new Error("QR record not found.");

        const next = window.prompt(
            t("rename"),
            existing.file_name || existing.content_type || "Secure QR"
        );

        if (next === null) return;

        const name = next.trim();

        if (!name) {
            showMessage("message", "Please enter a valid name.", true);
            return;
        }

        const { data: updated, error: updateError } = await db
            .from("secure_qr")
            .update({ file_name: name })
            .eq("id", id)
            .eq("owner_id", currentUser.id)
            .select("id, file_name")
            .maybeSingle();

        if (updateError) throw updateError;
        if (!updated) throw new Error("QR name was not updated.");

        await loadHistory();
        showMessage("message", t("renamed"));

    } catch (error) {
        console.error("QR Rename Error:", error);
        showMessage("message", error.message || "Unable to rename QR.", true);
    }
}


// ==========================================
// QR HISTORY - DELETE
// ==========================================

async function deleteHistoryItem(id) {
    if (!currentUser?.id) {
        showMessage("message", "Please sign in first.", true);
        return;
    }

    if (!(await showDeleteConfirmation())) return;

    try {
        // Get QR record
        const { data: row, error: readError } = await db
            .from("secure_qr")
            .select("id, owner_id, storage_path")
            .eq("id", id)
            .eq("owner_id", currentUser.id)
            .maybeSingle();

        if (readError) throw readError;
        if (!row) throw new Error("QR record not found.");

        // Delete database record
        const { data: deleted, error: deleteError } = await db
            .from("secure_qr")
            .delete()
            .eq("id", id)
            .eq("owner_id", currentUser.id)
            .select("id");

        if (deleteError) throw deleteError;
        if (!deleted?.length) {
            throw new Error("QR record could not be deleted.");
        }

        // Refresh history
        await loadHistory();

        // Remove encrypted file
        if (row.storage_path) {
            const { error: storageError } = await db.storage
                .from("encrypted-files")
                .remove([row.storage_path]);

            if (storageError) {
                console.error("Storage Delete Error:", storageError);

                showMessage(
                    "message",
                    "QR deleted, but encrypted file cleanup failed: " +
                    storageError.message,
                    true
                );
                return;
            }
        }

        showMessage("message", t("deleted"));

    } catch (error) {
        console.error("QR Delete Error:", error);

        showMessage(
            "message",
            error.message || t("deleteFailed"),
            true
        );
    }
}
function updateProfileView(user=currentUser) {
 if(!user) return;
 const meta=user.user_metadata||{}; const name=meta.full_name||meta.name||user.email?.split("@")[0]||t("profileUnknown");
 if(el("profileName")) el("profileName").textContent=name;
 if(el("profileEmail")) el("profileEmail").textContent=user.email||t("profileUnknown");
 if(el("profileAvatar")) el("profileAvatar").textContent=(name.trim()[0]||"P").toUpperCase();
 if(el("profileProvider")) { const provider=user.app_metadata?.provider||"email"; el("profileProvider").textContent=provider==="google"?t("googleProvider"):t("emailProvider"); }
}

// Re-apply language to the added controls and refresh account details.
const _changeLanguageOriginal=changeLanguage;
changeLanguage=function() { _changeLanguageOriginal(); if(el("shareBtn")) el("shareBtn").textContent=t("shareQR"); updateProfileView(); loadHistory(); };

const _showWorkspaceOriginal=showWorkspace;
showWorkspace=function(user) { _showWorkspaceOriginal(user); updateProfileView(user); };

const _showPageOriginal=showPage;
showPage=function(page,updateAddress=true) { _showPageOriginal(page,updateAddress); if(page==="profile") updateProfileView(); };

// New controls
el("shareBtn")?.addEventListener("click",()=>shareSecureQR(currentQR));
el("historySearch")?.addEventListener("input",loadHistory);
el("profileLogoutBtn")?.addEventListener("click",signOutUser);


try { changeLanguage(); } catch (languageError) { console.warn("Added UI translation refresh:", languageError); }

function showDeleteConfirmation() {
 const modal=el("confirmModal"); if(!modal) return Promise.resolve(window.confirm(t("confirmDelete")));
 return new Promise(resolve=>{
  const cancel=el("confirmCancelBtn"), yes=el("confirmDeleteBtn");
  const finish=value=>{ modal.classList.add("hidden"); cancel.removeEventListener("click",onCancel); yes.removeEventListener("click",onYes); resolve(value); };
  const onCancel=()=>finish(false), onYes=()=>finish(true);
  cancel.addEventListener("click",onCancel,{once:true}); yes.addEventListener("click",onYes,{once:true});
  modal.classList.remove("hidden"); yes.focus();
 });
}
try { changeLanguage(); } catch (languageError) { console.warn("Modal translation refresh:",languageError); }
// =====================================
// SECURE QR - ADMIN LOGIN ACCESS
// =====================================

let isCurrentUserAdmin = false;

pageTitles.adminPanel = "adminTitle";

translations.en.adminTitle = "Admin Dashboard";
translations.ta.adminTitle = "நிர்வாகக் கட்டுப்பாட்டு பலகை";
translations.te.adminTitle = "అడ్మిన్ డాష్‌బోర్డ్";
translations.hi.adminTitle = "एडमिन डैशबोर्ड";

// Verify Admin role from Supabase
async function verifyAdminRole(user) {
    if (!user?.id || user.is_anonymous) return false;

    const { data, error } = await db
        .from("app_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) {
        console.error("Admin verification error:", error);
        return false;
    }

    return data?.user_id === user.id;
}

// Create Admin page and navigation
function createAdminDashboard() {
    const navs = document.querySelectorAll(".sidebar nav");
    const accountNav = navs[navs.length - 1];
    const main = document.querySelector(".main-content");

    // Admin sidebar link
    if (!document.getElementById("adminNavLink") && accountNav) {
        const link = document.createElement("a");

        link.id = "adminNavLink";
        link.href = "#adminPanel";
        link.dataset.page = "adminPanel";
        link.textContent = "🛡 Admin Dashboard";

        link.addEventListener("click", event => {
            event.preventDefault();
            showPage("adminPanel");
        });

        accountNav.appendChild(link);
    }

    if (!document.getElementById("adminPanel") && main) {
        const panel = document.createElement("section");

        panel.id = "adminPanel";
        panel.className = "page-view panel admin-panel";

        panel.innerHTML = `
            <div class="section-heading">
                <div>
                    <span class="eyebrow">SECURE QR CONTROL CENTER</span>
                    <h2>Admin Dashboard</h2>
                    <p class="muted">Manage and monitor your Secure QR platform.</p>
                </div>
                <strong class="admin-badge">🛡 ADMIN</strong>
            </div>

            <div class="settings-row">
                <div>
                    <h3>Administrator Account</h3>
                    <p id="adminEmail" class="muted"></p>
                </div>
                <span>Verified</span>
            </div>

            <div class="admin-tabs">
                <button type="button" data-admin-tab="overview" class="active">Overview</button>
                <button type="button" data-admin-tab="users">Users</button>
                <button type="button" data-admin-tab="qrs">QR Management</button>
                <button type="button" data-admin-tab="security">Security</button>
                <button type="button" data-admin-tab="storage">Storage</button>
            </div>

            <!-- OVERVIEW -->
            <div data-admin-view="overview">
                <h3>Platform Overview</h3>

                <div class="admin-stats-grid">
                    <div class="stat-card">
                        <span class="stat-icon">👥</span>
                        <p>Saved Profiles</p>
                        <h2 id="adminTotalUsers">—</h2>
                    </div>

                    <div class="stat-card">
                        <span class="stat-icon">▦</span>
                        <p>Total QR Codes</p>
                        <h2 id="adminTotalQR">—</h2>
                    </div>

                    <div class="stat-card">
                        <span class="stat-icon">📁</span>
                        <p>Encrypted Files</p>
                        <h2 id="adminTotalFiles">—</h2>
                    </div>
                </div>

                <p id="adminOverviewStatus" class="muted">
                    Dashboard data connection is not configured yet.
                </p>
                <div class="settings-row">
    <div>
        <h3>Registered Profiles</h3>
        <p class="muted">Users who created a profile</p>
    </div>
    <strong id="adminProfileCount">Loading...</strong>
</div>

<h3 style="margin-top:25px;">User Profiles</h3>

<p id="adminProfilesStatus" class="muted">
    Loading profiles...
</p>

<div id="adminProfilesGrid"
     style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:15px;">
</div>
            </div>

            <!-- USERS -->
            <div data-admin-view="users" class="hidden">
                <h3>User Management</h3>
                <p class="muted">View registered profile details.</p>

                <div class="admin-table-wrap">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Gender</th>
                                <th>User ID</th>
                            </tr>
                        </thead>
                        <tbody id="adminUsersBody">
                            <tr>
                                <td colspan="4">User data not connected yet.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- QR MANAGEMENT -->
            <div data-admin-view="qrs" class="hidden">
                <h3>QR Management</h3>
                <p class="muted">View QR metadata and ownership.</p>

                <div class="admin-table-wrap">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>File Name</th>
                                <th>Type</th>
                                <th>Owner ID</th>
                                <th>QR ID</th>
                            </tr>
                        </thead>
                        <tbody id="adminQRBody">
                            <tr>
                                <td colspan="4">QR data not connected yet.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SECURITY -->
            <div data-admin-view="security" class="hidden">
                <h3>Security Center</h3>

                <div class="settings-row">
                    <span>Admin role verification</span>
                    <strong>Active</strong>
                </div>

                <div class="settings-row">
                    <span>Profile Row Level Security</span>
                    <strong>Enabled</strong>
                </div>

                <div class="settings-row">
                    <span>Encrypted QR content</span>
                    <strong>AES-256-GCM</strong>
                </div>

                <p class="muted">
                    Security event monitoring requires audit logging setup.
                </p>
            </div>

            <!-- STORAGE -->
            <div data-admin-view="storage" class="hidden">
                <h3>Storage Management</h3>

                <div class="settings-row">
                    <div>
                        <strong>Encrypted Files</strong>
                        <p class="muted">encrypted-files bucket</p>
                    </div>
                    <span id="adminEncryptedStorage">—</span>
                </div>

                <div class="settings-row">
                    <div>
                        <strong>Profile Photos</strong>
                        <p class="muted">profile-photos bucket</p>
                    </div>
                    <span>Private</span>
                </div>

                <p class="muted">
                    Storage usage and cleanup controls will be connected separately.
                </p>
            </div>
        `;

        main.appendChild(panel);

        // Admin tab navigation
        panel.addEventListener("click", event => {
            const tab = event.target.closest("[data-admin-tab]");
            if (!tab) return;

            const selected = tab.dataset.adminTab;

            panel.querySelectorAll("[data-admin-tab]").forEach(button => {
                button.classList.toggle("active", button === tab);
            });

            panel.querySelectorAll("[data-admin-view]").forEach(view => {
                view.classList.toggle(
                    "hidden",
                    view.dataset.adminView !== selected
                );
            });
        });
    }
}


// Protect Admin page navigation
const normalShowPage = showPage;

showPage = function(page, updateAddress = true) {
    if (page === "adminPanel" && !isCurrentUserAdmin) {
        console.warn("Admin access denied");
        return normalShowPage("dashboard", false);
    }

    return normalShowPage(page, updateAddress);
};

// Check Admin role after login
const normalShowWorkspace = showWorkspace;

showWorkspace = async function(user) {
    const isAdmin = await verifyAdminRole(user);

    currentUser = user;
    isCurrentUserAdmin = isAdmin;

    if (isAdmin) {
        createAdminDashboard();
    } else {
        removeAdminDashboard();
    }

    normalShowWorkspace(user);

    if (isAdmin) {
        const email = document.getElementById("adminEmail");

        if (email) {
            email.textContent = user.email || "Admin account";
        }

        showPage("adminPanel");
    }
};

// Clear Admin access after logout
function removeAdminDashboard() {
    const adminPanel = document.getElementById("adminPanel");

    if (adminPanel) {
        adminPanel.remove();
    }

    document.querySelectorAll('[data-page="adminPanel"]').forEach(link => {
        link.remove();
    });
}
const normalShowAuthScreen = showAuthScreen;

showAuthScreen = function() {
    isCurrentUserAdmin = false;
    removeAdminDashboard();

    return normalShowAuthScreen();
};
// =====================================
// FORGOT PASSWORD
// =====================================

async function sendPasswordResetEmail() {
    const email = el("authEmail")?.value.trim();

    if (!email) {
        showMessage(
            "authMessage",
            "Enter your registered email address first.",
            true
        );
        return;
    }

    const button = el("forgotPasswordBtn");
    button.disabled = true;

    try {
        const { error } = await db.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + window.location.pathname
        });

        if (error) throw error;

        showMessage(
            "authMessage",
            "If this email is registered, a password reset link has been sent. Check your inbox and spam folder."
        );

    } catch (error) {
        console.error("Password reset error:", error);
        showMessage("authMessage", error.message, true);
    } finally {
        button.disabled = false;
    }
}

function showPasswordRecoveryForm() {
    showAuthScreen();

    el("authTitle").textContent = "Reset Password";
    el("authSubtitle").textContent =
        "Enter your new password below.";

    el("googleLoginBtn")?.classList.add("hidden");
    document.querySelector(".auth-divider")?.classList.add("hidden");
    el("authForm")?.classList.add("hidden");
    el("authMessage")?.classList.add("hidden");
    el("authScreen").querySelectorAll(".auth-switch")
        .forEach(item => item.classList.add("hidden"));
    document.querySelector(".auth-footnote")?.classList.add("hidden");

    el("passwordRecoveryForm")?.classList.remove("hidden");
}
async function handlePasswordRecoverySubmit(event) {
    event.preventDefault();

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmNewPassword").value;
    const message = document.getElementById("passwordRecoveryMessage");

    if (newPassword.length < 6) {
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    try {
        const { data, error } = await db.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;

        message.textContent = "Password updated successfully!";
        document.getElementById("passwordRecoveryForm").reset();

        if (data.user) {
            showWorkspace(data.user);
        }

    } catch (error) {
        console.error("Password update error:", error);
        message.textContent = error.message || "Unable to update password.";
    }
}
el("passwordRecoveryForm")?.addEventListener(
    "submit",
    
    handlePasswordRecoverySubmit
);
// Show / Hide QR unlock password
// =====================================
// PASSWORD SHOW / HIDE - ALL THREE
// =====================================

document.addEventListener("click", function(event) {
    const button = event.target.closest(".password-toggle");

    if (!button) return;

    const wrapper = button.closest(".password-wrapper");
    const input = wrapper?.querySelector("input");

    if (!input) return;

    const showPassword = input.type === "password";

    input.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "Hide" : "Show";
});
// ==========================================
// SECURE QR - SUPABASE PROFILE SYSTEM
// ==========================================

let currentProfileRecord = null;
let profilePreviewURL = null;

// Show profile photo
function displayProfilePhoto(url) {
    const image = document.getElementById("profileAvatarImage");
    const avatar = document.getElementById("profileAvatar");

    if (!image || !avatar) return;

    if (url) {
        image.src = url;
        image.classList.remove("hidden");
        avatar.classList.add("hidden");
    } else {
        image.removeAttribute("src");
        image.classList.add("hidden");
        avatar.classList.remove("hidden");
    }
}

// Load profile from Supabase
async function loadSecureProfile(user) {
    if (!user?.id) return;

    const status = document.getElementById("profileStatus");

    try {
        const { data, error } = await db
            .from("profiles")
            .select("id,full_name,age,gender,avatar_path,avatar_url")
            .eq("id", user.id)
            .maybeSingle();

        if (error) throw error;

        currentProfileRecord = data || {};

        const meta = user.user_metadata || {};

        const name =
            data?.full_name ||
            meta.full_name ||
            meta.name ||
            user.email?.split("@")[0] ||
            "";

        document.getElementById("profileFullName").value = name;
        document.getElementById("profileAge").value = data?.age ?? "";
        document.getElementById("profileGender").value = data?.gender || "";

        document.getElementById("profileName").textContent = name || "User";
        document.getElementById("profileEmail").textContent = user.email || "";

        const provider = user.app_metadata?.provider || "email";
        document.getElementById("profileProvider").textContent =
            provider === "google" ? "Google" : "Email";

        const avatar = document.getElementById("profileAvatar");
        avatar.textContent = (name.trim()[0] || "P").toUpperCase();

        let photoURL = data?.avatar_url || meta.avatar_url || meta.picture || null;

        // Private Supabase photo: generate a temporary signed URL
        if (data?.avatar_path) {
            const { data: signedData, error: signedError } = await db.storage
                .from("profile-photos")
                .createSignedUrl(data.avatar_path, 3600);

            if (signedError) throw signedError;

            photoURL = signedData.signedUrl;
        }

        displayProfilePhoto(photoURL);
// Update dashboard topbar profile
const accountArea = document.getElementById("accountEmail");

if (accountArea) {
    const avatar = document.createElement("img");

    avatar.className = "account-profile-photo";
    avatar.alt = "Profile picture";

    if (photoURL) {
        avatar.src = photoURL;
    }

    const fallback = document.createElement("span");
    fallback.className = "account-profile-fallback";
    fallback.textContent = (name.trim()[0] || "P").toUpperCase();

    const greeting = document.createElement("span");
    greeting.className = "account-greeting";
    greeting.dataset.name = name;
greeting.textContent = getLocalizedGreeting(name);

    accountArea.replaceChildren(
        photoURL ? avatar : fallback,
        greeting
    );

    accountArea.title = name;
}
        if (status) status.textContent = "";

    } catch (error) {
        console.error("Profile loading error:", error);

        if (status) {
            status.textContent = "Unable to load profile: " + error.message;
        }
    }
}

// Photo preview
document.getElementById("profilePhoto")?.addEventListener("change", function () {
    const file = this.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        this.value = "";
        document.getElementById("profileStatus").textContent =
            "Choose JPG, PNG or WEBP image.";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        this.value = "";
        document.getElementById("profileStatus").textContent =
            "Photo must be smaller than 5 MB.";
        return;
    }

    if (profilePreviewURL) {
        URL.revokeObjectURL(profilePreviewURL);
    }

    profilePreviewURL = URL.createObjectURL(file);
    displayProfilePhoto(profilePreviewURL);
});

// Save profile
document.getElementById("profileEditForm")
    ?.addEventListener("submit", async function (event) {

        event.preventDefault();

        const user = currentUser;
        const status = document.getElementById("profileStatus");
        const button = document.getElementById("saveProfileBtn");
        const photoInput = document.getElementById("profilePhoto");

        if (!user?.id || user.is_anonymous) {
            status.textContent = "Please sign in first.";
            return;
        }

        const fullName =
            document.getElementById("profileFullName").value.trim();

        const ageValue =
            document.getElementById("profileAge").value;

        const gender =
            document.getElementById("profileGender").value;

        const age = ageValue === "" ? null : Number(ageValue);

        if (!fullName) {
            status.textContent = "Enter your full name.";
            return;
        }

        if (
            age !== null &&
            (!Number.isInteger(age) || age < 1 || age > 120)
        ) {
            status.textContent = "Enter a valid age.";
            return;
        }

        const file = photoInput.files?.[0];

        if (file && (
            !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
            file.size > 5 * 1024 * 1024
        )) {
            status.textContent = "Choose a valid image under 5 MB.";
            return;
        }

        button.disabled = true;
        status.textContent = "Saving profile...";

        let uploadedPath = null;

        try {
            const oldAvatarPath = currentProfileRecord?.avatar_path || null;
            let avatarPath = oldAvatarPath;
            let avatarURL = currentProfileRecord?.avatar_url || null;

            // Upload new photo when selected
            if (file) {
                const extension = {
                    "image/jpeg": "jpg",
                    "image/png": "png",
                    "image/webp": "webp"
                }[file.type];

                uploadedPath =
                    `${user.id}/avatar-${Date.now()}.${extension}`;

                const { error: uploadError } = await db.storage
                    .from("profile-photos")
                    .upload(uploadedPath, file, {
                        upsert: false,
                        contentType: file.type
                    });

                if (uploadError) throw uploadError;

                avatarPath = uploadedPath;
                avatarURL = null;
            }

            // Save profile details
            const { data, error } = await db
                .from("profiles")
                .upsert({
                    id: user.id,
                    full_name: fullName,
                    age: age,
                    gender: gender || null,
                    avatar_path: avatarPath,
                    avatar_url: avatarURL,
                    updated_at: new Date().toISOString()
                }, {
                    onConflict: "id"
                })
                .select()
                .single();

            if (error) throw error;

            currentProfileRecord = data;

            // Remove old photo only after profile save succeeds
            if (uploadedPath && oldAvatarPath) {
                const { error: removeError } = await db.storage
                    .from("profile-photos")
                    .remove([oldAvatarPath]);

                if (removeError) {
                    console.warn("Old photo cleanup failed:", removeError);
                }
            }

            // Refresh profile display
            await loadSecureProfile(user);

            photoInput.value = "";

            if (profilePreviewURL) {
                URL.revokeObjectURL(profilePreviewURL);
                profilePreviewURL = null;
            }

            status.textContent = "Profile saved successfully!";

        } catch (error) {
            console.error("Profile save error:", error);

            // Remove uploaded file if database save failed
            if (uploadedPath) {
                await db.storage
                    .from("profile-photos")
                    .remove([uploadedPath]);
            }

            status.textContent =
                error.message || "Unable to save profile.";

        } finally {
            button.disabled = false;
        }
    });

// Load profile whenever authenticated workspace opens
const previousProfileWorkspace = showWorkspace;

showWorkspace = function (user) {
    previousProfileWorkspace(user);
    loadSecureProfile(user);
};

console.log("Secure QR Profile System Loaded");
function getLocalizedGreeting(name) {
    const lang =
        document.getElementById("languageSelect")?.value || "en";

    const greetings = {
        en: "Hey",
        ta: "வணக்கம்",
        te: "హాయ్",
        hi: "नमस्ते"
    };

    return `${greetings[lang] || greetings.en}, ${name}`;
}

document.getElementById("languageSelect")
    ?.addEventListener("change", function () {

        const greeting = document.querySelector(".account-greeting");
        if (!greeting) return;

        const name = greeting.dataset.name;
        if (!name) return;

        greeting.textContent = getLocalizedGreeting(name);
    });
    // Password Show / Hide translations
function getPasswordToggleLabel(isVisible) {
    const lang = document.getElementById("languageSelect")?.value || "en";

    const labels = {
        en: { show: "Show", hide: "Hide" },
        ta: { show: "காட்டு", hide: "மறை" },
        te: { show: "చూపించు", hide: "దాచు" },
        hi: { show: "दिखाएँ", hide: "छिपाएँ" }
    };

    const selected = labels[lang] || labels.en;
    return isVisible ? selected.hide : selected.show;
}

// Refresh all password buttons when language changes
function refreshPasswordToggleLabels() {
    document.querySelectorAll(".password-toggle").forEach(button => {
        const input = button.closest(".password-wrapper")?.querySelector("input");

        if (input) {
            button.textContent =
                getPasswordToggleLabel(input.type === "text");
        }
    });
}

document.getElementById("languageSelect")
    ?.addEventListener("change", refreshPasswordToggleLabels);

refreshPasswordToggleLabels();
// ==========================================
// ADMIN - LIVE USER MANAGEMENT
// ==========================================

async function loadAdminUsers() {
    if (!isCurrentUserAdmin) return;

    const tbody = document.getElementById("adminUsersBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    const loadingRow = document.createElement("tr");
    loadingRow.className = "skeleton-table-row";
    const loadingCell = document.createElement("td");
    loadingCell.colSpan = 6;
    loadingCell.textContent = "Loading users...";
    loadingRow.appendChild(loadingCell);
    tbody.appendChild(loadingRow);

    try {
        const { data, error } = await db.rpc("admin_list_users", {
            p_limit: 100,
            p_offset: 0
        });

        if (error) throw error;

        tbody.innerHTML = "";

        // Update table headings
        const header = document.querySelector(
            "#adminPanel [data-admin-view='users'] thead tr"
        );

        if (header) {
            header.innerHTML = `
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Registered</th>
                <th>User ID</th>
            `;
        }

        if (!data || data.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No registered users found.";

            row.appendChild(cell);
            tbody.appendChild(row);
            return;
        }

        data.forEach(user => {
            const row = document.createElement("tr");

            const values = [
                user.full_name || "—",
                user.email || "—",
                user.age ?? "—",
                user.gender || "—",
                user.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "—",
                user.id || "—"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Admin users loading error:", error);

        tbody.innerHTML = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "Unable to load users: " + error.message;

        row.appendChild(cell);
        tbody.appendChild(row);
    }
}

// Load users when Admin opens Users tab
document.addEventListener("click", event => {
    const usersTab = event.target.closest(
        '[data-admin-tab="users"]'
    );

    if (usersTab) {
        loadAdminUsers();
    }
});
// ==========================================
// ADMIN - LIVE QR MANAGEMENT
// ==========================================

async function loadAdminQRRecords() {
    if (!isCurrentUserAdmin) return;

    const tbody = document.getElementById("adminQRBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    const loadingRow = document.createElement("tr");
    const loadingCell = document.createElement("td");
    loadingCell.colSpan = 6;
    loadingCell.textContent = "Loading QR records...";
    loadingRow.appendChild(loadingCell);
    tbody.appendChild(loadingRow);

    try {
        const { data, error } = await db.rpc(
            "admin_list_qr_records",
            {
                p_limit: 100,
                p_offset: 0
            }
        );

        if (error) throw error;

        tbody.innerHTML = "";

        // Update table headings
        const header = document.querySelector(
            '#adminPanel [data-admin-view="qrs"] thead tr'
        );

        if (header) {
            header.innerHTML = `
                <th>File Name</th>
                <th>Type</th>
                <th>Owner Email</th>
                <th>Created</th>
                <th>Owner ID</th>
                <th>QR ID</th>
            `;
        }

        if (!data || data.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No QR records found.";

            row.appendChild(cell);
            tbody.appendChild(row);
            return;
        }

        data.forEach(qr => {
            const row = document.createElement("tr");

            const values = [
                qr.file_name || "—",
                qr.content_type || "—",
                qr.owner_email || "—",
                qr.created_at
                    ? new Date(qr.created_at).toLocaleString()
                    : "—",
                qr.owner_id || "—",
                qr.qr_id || "—"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = String(value);
                row.appendChild(cell);
            });

            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Admin QR loading error:", error);

        tbody.innerHTML = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "Unable to load QR records: " + error.message;

        row.appendChild(cell);
        tbody.appendChild(row);
    }
}
// Load QR records when Admin opens QR Management
document.addEventListener("click", event => {
    const qrTab = event.target.closest(
        '[data-admin-tab="qrs"]'
    );

    if (qrTab) {
        loadAdminQRRecords();
    }
});


// ==========================================
// ADMIN - LIVE OVERVIEW STATISTICS
// ==========================================

async function loadAdminOverviewStats() {
    if (!isCurrentUserAdmin) return;

    const status = document.getElementById("adminOverviewStatus");

    const userCard = document.getElementById("adminTotalUsers");
    const qrCard = document.getElementById("adminTotalQR");
    const fileCard = document.getElementById("adminTotalFiles");

    if (!userCard || !qrCard || !fileCard) return;

    status.textContent = "Loading dashboard statistics...";

    try {
        const { data, error } = await db.rpc(
            "admin_get_overview_stats"
        );

        if (error) throw error;

        const stats = Array.isArray(data) ? data[0] : data;

        if (!stats) throw new Error("No statistics returned.");

        userCard.textContent =
            Number(stats.total_users).toLocaleString();

        qrCard.textContent =
            Number(stats.total_qr).toLocaleString();

        fileCard.textContent =
            Number(stats.total_encrypted_files).toLocaleString();

        status.textContent = "Dashboard statistics updated successfully.";

    } catch (error) {
        console.error("Admin overview error:", error);

        status.textContent =
            "Unable to load statistics: " + error.message;
    }
}

// Load statistics when Overview tab is selected
document.addEventListener("click", event => {
    const tab = event.target.closest(
        '[data-admin-tab="overview"]'
    );

    if (tab) {
    loadAdminOverviewStats();
    loadAdminProfilesOverview();
}
});
// ==========================================
// ADMIN - PROFILE PHOTO GALLERY
// ==========================================

async function loadAdminProfilesOverview() {
    if (!isCurrentUserAdmin) return;

    const countElement = document.getElementById("adminProfileCount");
    const grid = document.getElementById("adminProfilesGrid");
    const status = document.getElementById("adminProfilesStatus");

    if (!countElement || !grid || !status) return;

    status.textContent = "Loading profiles...";
    grid.replaceChildren();

    try {
        const [countResult, profilesResult] = await Promise.all([
            db.rpc("admin_get_profile_count"),

            db.rpc("admin_list_profiles_with_photos", {
                p_limit: 100,
                p_offset: 0
            })
        ]);

        if (countResult.error) throw countResult.error;
        if (profilesResult.error) throw profilesResult.error;

        const profiles = profilesResult.data || [];

        countElement.textContent =
            Number(countResult.data || 0).toLocaleString();

        if (!profiles.length) {
            status.textContent = "No profiles created yet.";
            return;
        }

        status.textContent =
            `Showing ${profiles.length} profiles.`;

        for (const profile of profiles) {
            let photoURL = profile.avatar_url || null;

            if (profile.avatar_path) {
                const { data, error } = await db.storage
                    .from("profile-photos")
                    .createSignedUrl(profile.avatar_path, 3600);

                if (error) {
                    console.warn("Profile photo error:", error);
                } else {
                    photoURL = data.signedUrl;
                }
            }

            const card = document.createElement("article");

            Object.assign(card.style, {
                padding: "16px",
                border: "1px solid rgba(150,150,150,0.25)",
                borderRadius: "14px",
                textAlign: "center",
                minWidth: "0"
            });

            const image = document.createElement("img");

            image.alt = "Profile photo";
            image.src = photoURL || "";

            Object.assign(image.style, {
                width: "76px",
                height: "76px",
                borderRadius: "50%",
                objectFit: "cover",
                background: "#252b40",
                marginBottom: "12px"
            });

            image.onerror = () => {
                image.style.display = "none";
            };

            const name = document.createElement("h3");

            name.textContent =
                profile.full_name || "Unnamed User";

            const email = document.createElement("p");

            email.textContent =
                profile.email || "No email";

            email.className = "muted";
            email.style.overflowWrap = "anywhere";

            const details = document.createElement("p");

            details.className = "muted";
            details.textContent =
                `Age: ${profile.age ?? "—"} | Gender: ${profile.gender || "—"}`;

            const date = document.createElement("p");

            date.className = "muted";
            date.textContent = profile.registered_at
                ? new Date(profile.registered_at).toLocaleDateString()
                : "";

            if (photoURL) card.appendChild(image);

            card.append(name, email, details, date);

            grid.appendChild(card);
        }

    } catch (error) {
        console.error("Admin profile gallery error:", error);

        status.textContent =
            "Unable to load profiles: " + error.message;
    }
}
// Load statistics automatically when Admin opens
const previousAdminWorkspaceStats = showWorkspace;

showWorkspace = async function(user) {
    await previousAdminWorkspaceStats(user);

    if (isCurrentUserAdmin) {
    loadAdminOverviewStats();
    loadAdminProfilesOverview();
}
};
// ==========================================
// ADMIN - LIVE STORAGE MANAGEMENT
// ==========================================

async function loadAdminStorageStats() {
    if (!isCurrentUserAdmin) return;

    const view = document.querySelector(
        '#adminPanel [data-admin-view="storage"]'
    );

    if (!view) return;

    view.innerHTML = `
        <h3>Storage Management</h3>

        <div class="admin-stats-grid">
            <div class="stat-card">
                <p>Encrypted Files</p>
                <h2 id="storageFileCount">Loading...</h2>
                <p id="storageFileSize" class="muted"></p>
            </div>

            <div class="stat-card">
                <p>Profile Photos</p>
                <h2 id="storagePhotoCount">Loading...</h2>
                <p id="storagePhotoSize" class="muted"></p>
            </div>
        </div>

        <p id="storageAdminStatus" class="muted">
            Loading storage information...
        </p>
    `;

    const formatBytes = bytes => {
        if (!bytes) return "0 Bytes";

        const units = ["Bytes", "KB", "MB", "GB", "TB"];
        const index = Math.min(
            Math.floor(Math.log(bytes) / Math.log(1024)),
            units.length - 1
        );

        return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
    };

    try {
        const { data, error } = await db.rpc(
            "admin_get_storage_stats"
        );

        if (error) throw error;

        const buckets = data || [];

        const encrypted = buckets.find(
            item => item.bucket_id === "encrypted-files"
        );

        const photos = buckets.find(
            item => item.bucket_id === "profile-photos"
        );

        document.getElementById("storageFileCount").textContent =
            Number(encrypted?.file_count || 0).toLocaleString();

        document.getElementById("storageFileSize").textContent =
            formatBytes(Number(encrypted?.total_bytes || 0));

        document.getElementById("storagePhotoCount").textContent =
            Number(photos?.file_count || 0).toLocaleString();

        document.getElementById("storagePhotoSize").textContent =
            formatBytes(Number(photos?.total_bytes || 0));

        const status = document.getElementById("storageAdminStatus");

        status.textContent =
            `Encrypted Files: ${encrypted?.is_public ? "Public" : "Private"} | ` +
            `Profile Photos: ${photos?.is_public ? "Public" : "Private"}`;

    } catch (error) {
        console.error("Admin storage error:", error);

        document.getElementById("storageAdminStatus").textContent =
            "Unable to load storage: " + error.message;
    }
}

// Load storage data when Storage tab opens
document.addEventListener("click", event => {
    const tab = event.target.closest(
        '[data-admin-tab="storage"]'
    );

    if (tab) {
        loadAdminStorageStats();
    }
});
// ==========================================
// ADMIN - LIVE SECURITY CENTER
// ==========================================

async function loadAdminSecurityLogs() {
    if (!isCurrentUserAdmin) return;

    const view = document.querySelector(
        '#adminPanel [data-admin-view="security"]'
    );

    if (!view) return;

    view.innerHTML = `
        <h3>Security Center</h3>
        <p class="muted">Recent account and QR activity.</p>

        <div class="settings-row">
            <span>Admin role verification</span>
            <strong>Active</strong>
        </div>

        <div class="settings-row">
            <span>Profile Row Level Security</span>
            <strong>Enabled</strong>
        </div>

        <div class="settings-row">
            <span>QR encryption</span>
            <strong>AES-256-GCM</strong>
        </div>

        <h3 style="margin-top:25px">Recent Activity</h3>

        <div class="admin-table-wrap">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Action</th>
                        <th>Entity</th>
                        <th>User Email</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody id="adminSecurityBody">
                    <tr>
                        <td colspan="4">Loading activity...</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <p id="adminSecurityStatus" class="muted"></p>
    `;

    const tbody = document.getElementById("adminSecurityBody");
    const status = document.getElementById("adminSecurityStatus");

    try {
        const { data, error } = await db.rpc(
            "admin_list_security_logs",
            {
                p_limit: 100,
                p_offset: 0
            }
        );

        if (error) throw error;

        tbody.innerHTML = "";

        if (!data || data.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No activity recorded yet.";

            row.appendChild(cell);
            tbody.appendChild(row);
        } else {
            data.forEach(log => {
                const row = document.createElement("tr");

                const values = [
                    log.action || "—",
                    log.entity || "—",
                    log.actor_email || "Unknown",
                    log.created_at
                        ? new Date(log.created_at).toLocaleString()
                        : "—"
                ];

                values.forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = String(value);
                    row.appendChild(cell);
                });

                tbody.appendChild(row);
            });
        }

        status.textContent =
            `Showing ${data?.length || 0} recent activity records.`;

    } catch (error) {
        console.error("Admin security logs error:", error);

        tbody.innerHTML = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "Unable to load logs: " + error.message;

        row.appendChild(cell);
        tbody.appendChild(row);
    }
}

// Load logs when Security tab opens
document.addEventListener("click", event => {
    const tab = event.target.closest(
        '[data-admin-tab="security"]'
    );

    if (tab) {
        loadAdminSecurityLogs();
    }
});

function formatExpiryLocalDate(date) {
    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
}



function installQRExpiryControl() {
    const button = el("generateBtn");

    if (!button) return;

    // Remove the old misplaced expiry field
    document.getElementById("qrExpiryWrapper")?.remove();

    const wrapper = document.createElement("div");
    wrapper.id = "qrExpiryWrapper";

    const label = document.createElement("label");
    label.htmlFor = "qrExpiryInput";
    label.textContent = "QR Expiry Date & Time (Optional)";

    const input = document.createElement("input");
    input.type = "datetime-local";
    input.id = "qrExpiryInput";

    const minimum = new Date();
    minimum.setMinutes(minimum.getMinutes() + 1);
    input.min = formatExpiryLocalDate(minimum);

    const hint = document.createElement("small");
    hint.textContent = "Leave empty for no expiry.";

    Object.assign(wrapper.style, {
        display: "block",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        margin: "18px 0"
    });

    Object.assign(label.style, {
        display: "block",
        marginBottom: "9px",
        fontWeight: "600",
        fontSize: "14px"
    });

    Object.assign(input.style, {
        display: "block",
        width: "100%",
        maxWidth: "100%",
        height: "48px",
        padding: "0 13px",
        boxSizing: "border-box",
        borderRadius: "10px",
        border: "1px solid #343d58",
        background: "#101426",
        color: "#ffffff",
        fontSize: "14px"
    });

    Object.assign(hint.style, {
        display: "block",
        marginTop: "8px",
        fontSize: "12px",
        color: "#a5abc4"
    });

    wrapper.append(label, input, hint);

    // Insert inside the Generate QR card,
    // directly before the generate button area.
    const actionArea = button.closest(
        ".form-actions, .button-row, .generate-actions, .button-group"
    ) || button;

    actionArea.parentElement.insertBefore(wrapper, actionArea);

    input.addEventListener("change", () => {
        if (!input.value) return;

        const selected = new Date(input.value);

        if (
            Number.isNaN(selected.getTime()) ||
            selected.getTime() <= Date.now()
        ) {
            alert("Please choose a future date and time.");
            input.value = "";
        }
    });
}

installQRExpiryControl();
// ==========================================
// SECURE QR — PROFESSIONAL FINISHING PACK
// SVG ICONS + TOAST + MOBILE NAVIGATION
// ==========================================


// 1. PROFESSIONAL SIDEBAR SVG ICONS

function installSecureQRIcons() {
    const icons = {
        dashboard: `<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>`,

        generator: `<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h3M8 16h2M15 15v4M13 17h4"/>`,

        scanner: `<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16M9 9v6M15 9v6"/>`,

        history: `<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>`,

        profile: `<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`,

        settings: `<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 .2 1.9Z"/>`
    };

    document.querySelectorAll("#appShell a[data-page]").forEach(link => {
        const page = link.dataset.page;
        const label = link.querySelector("span[data-i18n]");

        if (!icons[page] || !label) return;
        if (link.querySelector(".secure-nav-icon")) return;

        // Remove the old text symbol without removing the label
        [...link.childNodes].forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                node.remove();
            }
        });

        const icon = document.createElement("span");
        icon.className = "secure-nav-icon";
        icon.setAttribute("aria-hidden", "true");

        icon.innerHTML = `
            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.7"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                ${icons[page]}
            </svg>
        `;

        link.insertBefore(icon, label);
    });
}

installSecureQRIcons();


// 2. TOAST NOTIFICATIONS

function installSecureQRToasts() {
    let host = document.getElementById("secureQRToastHost");

    if (!host) {
        host = document.createElement("div");
        host.id = "secureQRToastHost";
        host.setAttribute("aria-live", "polite");
        host.setAttribute("aria-atomic", "false");
        document.body.appendChild(host);
    }

    window.secureQRToast = function(message, error = false) {
        if (!message) return;

        const toast = document.createElement("div");
        toast.className = "secure-qr-toast";

        const icon = document.createElement("span");
        icon.className = "secure-toast-icon";
        icon.textContent = error ? "!" : "✓";

        const content = document.createElement("span");
        content.className = "secure-toast-message";
        content.textContent = message;

        const close = document.createElement("button");
        close.type = "button";
        close.className = "secure-toast-close";
        close.textContent = "×";
        close.setAttribute("aria-label", "Close notification");

        toast.classList.toggle("toast-error", error);

        toast.append(icon, content, close);
        host.appendChild(toast);

        let timer = setTimeout(removeToast, 4000);

        function removeToast() {
            clearTimeout(timer);
            toast.classList.add("toast-leaving");
            setTimeout(() => toast.remove(), 250);
        }

        close.addEventListener("click", removeToast);
    };

    // Preserve the existing status message behavior
    if (!window._secureQRToastInstalled) {
        const originalShowMessage = showMessage;

        showMessage = function(id, message, error = false) {
            originalShowMessage(id, message, error);

            if (id === "message" && message) {
                window.secureQRToast(message, error);
            }
        };

        window._secureQRToastInstalled = true;
    }
}

installSecureQRToasts();


// 3. MOBILE SIDEBAR NAVIGATION

function installSecureMobileNavigation() {
    const app = document.getElementById("appShell");
    const sidebar = app?.querySelector(".sidebar");
    const topbar = app?.querySelector(".topbar");

    if (!app || !sidebar || !topbar) return;
    if (document.getElementById("secureQRMobileToggle")) return;

    const toggle = document.createElement("button");
    toggle.id = "secureQRMobileToggle";
    toggle.type = "button";
    toggle.className = "secure-mobile-toggle";
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.setAttribute("aria-expanded", "false");

    toggle.innerHTML = `
        <svg viewBox="0 0 24 24"
             width="23" height="23"
             fill="none"
             stroke="currentColor"
             stroke-width="2"
             stroke-linecap="round">
            <path d="M4 6h16M4 12h16M4 18h16"/>
        </svg>
    `;

    const backdrop = document.createElement("div");
    backdrop.className = "secure-mobile-backdrop";
    backdrop.id = "secureMobileBackdrop";

    document.body.appendChild(backdrop);
    topbar.insertBefore(toggle, topbar.firstChild);

    function openMenu() {
        document.body.classList.add("secure-mobile-nav-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close navigation menu");
    }

    function closeMenu() {
        document.body.classList.remove("secure-mobile-nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation menu");
    }

    toggle.addEventListener("click", () => {
        const isOpen = document.body.classList.contains(
            "secure-mobile-nav-open"
        );

        isOpen ? closeMenu() : openMenu();
    });

    backdrop.addEventListener("click", closeMenu);

    sidebar.addEventListener("click", event => {
        if (event.target.closest("a[data-page]")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 800) closeMenu();
    });
}

installSecureMobileNavigation();

console.log("Secure QR Professional Finishing Pack Loaded");
function showHistorySkeleton(list) {
    list.innerHTML = "";

    for (let i = 0; i < 3; i++) {
        const row = document.createElement("div");
        row.className = "history-skeleton";

        row.innerHTML = `
            <div class="skeleton-line skeleton-title"></div>
            <div class="skeleton-line skeleton-date"></div>
            <div class="skeleton-line skeleton-actions"></div>
        `;

        list.appendChild(row);
    }
}
// Hamburger navigation
const menuToggle = document.getElementById("menuToggle");
const menuOverlay = document.getElementById("menuOverlay");

function closeMenu() {
    document.body.classList.remove("menu-open", "menu-closed");
    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
    const isOpen = document.body.classList.contains("menu-open") ||
                   !document.body.classList.contains("menu-closed");

    if (window.innerWidth <= 760) {
        document.body.classList.toggle("menu-open");
        menuToggle.setAttribute(
            "aria-expanded",
            document.body.classList.contains("menu-open")
        );
    } else {
        document.body.classList.toggle("menu-closed");
        menuToggle.setAttribute(
            "aria-expanded",
            !document.body.classList.contains("menu-closed")
        );
    }
});

menuOverlay.addEventListener("click", closeMenu);

document.querySelectorAll(".sidebar nav a").forEach(link => {
    link.addEventListener("click", closeMenu);
});