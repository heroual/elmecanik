import React, { useState, useRef, createContext, useContext, useEffect, ReactNode } from 'react';
import { Tab, DiagnosticReport, Message, CarPart, TuningPack, RepairPlan } from './types';
import { diagnoseCarProblem, initiateChat, generateTuningPacks, generateRepairPlan } from './services/geminiService';
import { HomeIcon, ChatIcon, CarIcon, GarageIcon, CameraIcon, WrenchIcon, ArrowPathIcon, SendIcon, BoltIcon, ArrowTrendingUpIcon, ClockIcon, BanknotesIcon, ExclamationTriangleIcon, CheckCircleIcon } from './components/icons';
import { Chat } from '@google/genai';

// --- I18n Setup ---

const translations = {
  en: {
    headerTitle: "ElMekanic",
    headerSubtitle: "Your AI Mechanic Assistant",
    scan: "SCAN",
    scanDescription: "Upload a photo, video, or sound of your car issue for an instant AI diagnosis.",
    analyzing: "ANALYZING...",
    analyzingDescription: "Our AI is inspecting your vehicle. Please wait a moment.",
    diagnosisFailed: "DIAGNOSIS FAILED",
    scanAgain: "Scan Again",
    confidence: "Confidence",
    summary: "Summary",
    possibleCauses: "Possible Causes",
    recommendedParts: "Recommended Parts",
    chatWithAI: "Chat with AI Assistant",
    wipTitle: "Coming Soon",
    wipDescription: "This feature is currently under development.",
    tabHome: "Home",
    tabChat: "Chat",
    tabCar: "3D Car",
    tabGarages: "AI Tuning",
    tabRepair: "Repair",
    chatPlaceholder: "Type your message here...",
    chatWelcome: "Hello! I'm ElMekanic, your AI assistant. How can I help you with your vehicle today?",
    chatWelcomeWithReport: "Hello! I see the diagnosis for \"${reportTitle}\". I'm here to help with the next steps. Ask me anything about the report.",
    typing: "Typing...",
    carScreenTitle: "Interactive Vehicle Analysis",
    resetView: "Reset View",
    partInfo: "Part Information",
    status: "Status",
    healthy: "Healthy",
    issueDetected: "Issue Detected",
    sensorData: "Live Sensor Data",
    voltage: "Voltage",
    temperature: "Temperature",
    pressure: "Pressure",
    viewTutorial: "View Tutorial",
    close: "Close",
    tuningHubTitle: "AI Vehicle Tuning Hub",
    tuningHubDescription: "Enter your vehicle's DNA and get instant, personalized tuning packs.",
    vehicleBrand: "Vehicle Brand",
    brandPlaceholder: "e.g., BMW",
    modelAndYear: "Model & Year",
    modelPlaceholder: "e.g., M3 2023",
    engineType: "Engine Type",
    drivingStyle: "Driving Style",
    mainGoal: "Main Goal",
    enginePetrol: "Petrol",
    engineDiesel: "Diesel",
    engineHybrid: "Hybrid",
    engineElectric: "Electric",
    styleSporty: "Sporty",
    styleComfort: "Comfort",
    styleOffroad: "Off-road",
    styleDaily: "Daily",
    styleEco: "Eco",
    goalPerformance: "Performance",
    goalStyle: "Style",
    goalSound: "Sound",
    goalSmartTech: "Smart Tech",
    goalFuelEfficiency: "Fuel Efficiency",
    generatePacks: "Generate Tuning Packs",
    generating: "Generating...",
    generatingSubtitle: "Our AI is crafting your custom tuning packs...",
    aiAnalyzing: "Analyzing your vehicle DNA...",
    aiOptimizing: "Optimizing turbo dynamics...",
    aiGeneratingPack: "Generating your Quantum Power Pack...",
    aiTransformationReady: "Vehicle ready for transformation sequence.",
    tuningResultsTitle: "AI Tuning Packs Generated",
    performanceGain: "Performance Gain",
    upgradedComponents: "Upgraded Components",
    requiredParts: "Required Parts",
    aiAdvice: "AI Advice",
    installationTime: "Installation Time",
    estimatedCost: "Estimated Cost",
    tuneAnotherVehicle: "Tune Another Vehicle",
    repairAssistant: "AI Repair Assistant",
    useLastDiagnosis: "Use Last Diagnosis",
    selectCommonIssue: "Or Select a Common Issue",
    changeFlatTire: "Change a Flat Tire",
    replaceBattery: "Replace Battery",
    generatingRepairPlan: "Generating Your Repair Plan...",
    repairPlanFor: "Repair Plan For",
    difficulty: "Difficulty",
    estTime: "Est. Time",
    toolsRequired: "Tools Required",
    safetyFirst: "Safety First!",
    startRepair: "Start Repair",
    step: "Step",
    of: "of",
    previous: "Previous",
    next: "Next",
    finish: "Finish",
    finalChecks: "Final Checks",
    completeAllSteps: "Please complete all steps to view final checks.",
    done: "Done",
  },
  fr: {
    headerTitle: "ElMekanic",
    headerSubtitle: "Votre Assistant Mécanicien IA",
    scan: "SCAN",
    scanDescription: "Téléchargez une photo, une vidéo ou un son du problème de votre voiture pour un diagnostic IA instantané.",
    analyzing: "ANALYSE EN COURS...",
    analyzingDescription: "Notre IA inspecte votre véhicule. Veuillez patienter un instant.",
    diagnosisFailed: "DIAGNOSTIC ÉCHOUÉ",
    scanAgain: "Scanner à nouveau",
    confidence: "Confiance",
    summary: "Résumé",
    possibleCauses: "Causes Possibles",
    recommendedParts: "Pièces Recommandées",
    chatWithAI: "Discuter avec l'IA",
    wipTitle: "Bientôt Disponible",
    wipDescription: "Cette fonctionnalité est en cours de développement.",
    tabHome: "Accueil",
    tabChat: "Chat",
    tabCar: "Voiture 3D",
    tabGarages: "Tuning IA",
    tabRepair: "Réparation",
    chatPlaceholder: "Écrivez votre message ici...",
    chatWelcome: "Bonjour ! Je suis ElMekanic, votre assistant IA. Comment puis-je vous aider avec votre véhicule aujourd'hui ?",
    chatWelcomeWithReport: "Bonjour ! Je vois le diagnostic pour \"${reportTitle}\". Je suis là pour vous aider avec les prochaines étapes. N'hésitez pas à me poser des questions sur le rapport.",
    typing: "Écrit...",
    carScreenTitle: "Analyse Interactive du Véhicule",
    resetView: "Réinitialiser la Vue",
    partInfo: "Informations sur la Pièce",
    status: "Statut",
    healthy: "Sain",
    issueDetected: "Problème Détecté",
    sensorData: "Données Capteur en Direct",
    voltage: "Voltage",
    temperature: "Température",
    pressure: "Pression",
    viewTutorial: "Voir le Tutoriel",
    close: "Fermer",
    tuningHubTitle: "Hub de Tuning IA pour Véhicules",
    tuningHubDescription: "Entrez l'ADN de votre véhicule et obtenez des packs de tuning personnalisés instantanément.",
    vehicleBrand: "Marque du Véhicule",
    brandPlaceholder: "ex: BMW",
    modelAndYear: "Modèle & Année",
    modelPlaceholder: "ex: M3 2023",
    engineType: "Type de Moteur",
    drivingStyle: "Style de Conduite",
    mainGoal: "Objectif Principal",
    enginePetrol: "Essence",
    engineDiesel: "Diesel",
    engineHybrid: "Hybride",
    engineElectric: "Électrique",
    styleSporty: "Sportif",
    styleComfort: "Confort",
    styleOffroad: "Tout-terrain",
    styleDaily: "Quotidien",
    styleEco: "Éco",
    goalPerformance: "Performance",
    goalStyle: "Style",
    goalSound: "Sonorité",
    goalSmartTech: "Technologie",
    goalFuelEfficiency: "Économie de Carburant",
    generatePacks: "Générer les Packs",
    generating: "Génération...",
    generatingSubtitle: "Notre IA prépare vos packs de tuning personnalisés...",
    aiAnalyzing: "Analyse de l'ADN de votre véhicule...",
    aiOptimizing: "Optimisation de la dynamique du turbo...",
    aiGeneratingPack: "Génération de votre Pack Quantum Power...",
    aiTransformationReady: "Véhicule prêt pour la séquence de transformation.",
    tuningResultsTitle: "Packs de Tuning IA Générés",
    performanceGain: "Gain de Performance",
    upgradedComponents: "Composants Améliorés",
    requiredParts: "Pièces Requises",
    aiAdvice: "Conseil de l'IA",
    installationTime: "Temps d'Installation",
    estimatedCost: "Coût Estimé",
    tuneAnotherVehicle: "Régler un Autre Véhicule",
    repairAssistant: "Assistant de Réparation IA",
    useLastDiagnosis: "Utiliser le Dernier Diagnostic",
    selectCommonIssue: "Ou Choisir un Problème Commun",
    changeFlatTire: "Changer un Pneu Crevé",
    replaceBattery: "Remplacer la Batterie",
    generatingRepairPlan: "Génération de Votre Plan de Réparation...",
    repairPlanFor: "Plan de Réparation Pour",
    difficulty: "Difficulté",
    estTime: "Temps Est.",
    toolsRequired: "Outils Requis",
    safetyFirst: "Sécurité d'Abord!",
    startRepair: "Commencer la Réparation",
    step: "Étape",
    of: "de",
    previous: "Précédent",
    next: "Suivant",
    finish: "Terminer",
    finalChecks: "Vérifications Finales",
    completeAllSteps: "Veuillez terminer toutes les étapes pour voir les vérifications finales.",
    done: "Terminé",
  },
  ar: {
    headerTitle: "الميكانيكي",
    headerSubtitle: "مساعدك الميكانيكي الذكي",
    scan: "فحص",
    scanDescription: "قم بتحميل صورة أو فيديو أو صوت لمشكلة سيارتك للحصول على تشخيص فوري بالذكاء الاصطناعي.",
    analyzing: "جاري التحليل...",
    analyzingDescription: "يقوم الذكاء الاصطناعي بفحص سيارتك. يرجى الانتظار لحظة.",
    diagnosisFailed: "فشل التشخيص",
    scanAgain: "افحص مجدداً",
    confidence: "ثقة",
    summary: "ملخص",
    possibleCauses: "الأسباب المحتملة",
    recommendedParts: "القطع الموصى بها",
    chatWithAI: "تحدث مع المساعد",
    wipTitle: "قريباً",
    wipDescription: "هذه الميزة قيد التطوير حاليًا.",
    tabHome: "الرئيسية",
    tabChat: "محادثة",
    tabCar: "سيارة 3D",
    tabGarages: "تعديل ذكي",
    tabRepair: "إصلاح",
    chatPlaceholder: "اكتب رسالتك هنا...",
    chatWelcome: "مرحباً! أنا الميكانيكي، مساعدك الذكي. كيف يمكنني مساعدتك بخصوص سيارتك اليوم؟",
    chatWelcomeWithReport: "مرحباً! أرى التشخيص لمشكلة \"${reportTitle}\". أنا هنا لمساعدتك في الخطوات التالية. اسألني أي شيء عن التقرير.",
    typing: "يكتب...",
    carScreenTitle: "تحليل تفاعلي للمركبة",
    resetView: "إعادة تعيين العرض",
    partInfo: "معلومات الجزء",
    status: "الحالة",
    healthy: "سليم",
    issueDetected: "تم كشف مشكلة",
    sensorData: "بيانات الاستشعار الحية",
    voltage: "الجهد",
    temperature: "الحرارة",
    pressure: "الضغط",
    viewTutorial: "شاهد الشرح",
    close: "إغلاق",
    tuningHubTitle: "مركز تعديل السيارات الذكي",
    tuningHubDescription: "أدخل بيانات سيارتك واحصل على حزم تعديل مخصصة وفورية.",
    vehicleBrand: "ماركة السيارة",
    brandPlaceholder: "مثال: BMW",
    modelAndYear: "الموديل والسنة",
    modelPlaceholder: "مثال: M3 2023",
    engineType: "نوع المحرك",
    drivingStyle: "أسلوب القيادة",
    mainGoal: "الهدف الرئيسي",
    enginePetrol: "بنزين",
    engineDiesel: "ديزل",
    engineHybrid: "هجين",
    engineElectric: "كهربائي",
    styleSporty: "رياضي",
    styleComfort: "مريح",
    styleOffroad: "طرق وعرة",
    styleDaily: "يومي",
    styleEco: "اقتصادي",
    goalPerformance: "الأداء",
    goalStyle: "الشكل",
    goalSound: "الصوت",
    goalSmartTech: "تقنية ذكية",
    goalFuelEfficiency: "كفاءة الوقود",
    generatePacks: "إنشاء حزم التعديل",
    generating: "جاري الإنشاء...",
    generatingSubtitle: "يقوم الذكاء الاصطناعي بإعداد حزم التعديل المخصصة لك...",
    aiAnalyzing: "جاري تحليل الحمض النووي لسيارتك...",
    aiOptimizing: "تحسين ديناميكيات التوربو...",
    aiGeneratingPack: "إنشاء حزمة الطاقة الكمومية الخاصة بك...",
    aiTransformationReady: "السيارة جاهزة لعملية التحويل.",
    tuningResultsTitle: "حزم التعديل التي تم إنشاؤها",
    performanceGain: "تحسين الأداء",
    upgradedComponents: "المكونات المطورة",
    requiredParts: "القطع المطلوبة",
    aiAdvice: "نصيحة الذكاء الاصطناعي",
    installationTime: "وقت التركيب",
    estimatedCost: "التكلفة التقديرية",
    tuneAnotherVehicle: "تعديل سيارة أخرى",
    repairAssistant: "مساعد الإصلاح الذكي",
    useLastDiagnosis: "استخدام آخر تشخيص",
    selectCommonIssue: "أو اختر مشكلة شائعة",
    changeFlatTire: "تغيير إطار مثقوب",
    replaceBattery: "استبدال البطارية",
    generatingRepairPlan: "جاري إنشاء خطة الإصلاح...",
    repairPlanFor: "خطة إصلاح لـ",
    difficulty: "الصعوبة",
    estTime: "الوقت المقدر",
    toolsRequired: "الأدوات المطلوبة",
    safetyFirst: "السلامة أولاً!",
    startRepair: "ابدأ الإصلاح",
    step: "خطوة",
    of: "من",
    previous: "السابق",
    next: "التالي",
    finish: "إنهاء",
    finalChecks: "الفحوصات النهائية",
    completeAllSteps: "يرجى إكمال جميع الخطوات لعرض الفحوصات النهائية.",
    done: "تم",
  },
  da: { // Darija
    headerTitle: "ElMekanic",
    headerSubtitle: "مساعدك الميكانيكي بالذكاء الاصطناعي",
    scan: "سكان",
    scanDescription: "حمل صورة، فيديو، أو تسجيل صوتي لمشكلتك باش تاخد تشخيص فوري بالذكاء الاصطناعي.",
    analyzing: "جاري التحليل...",
    analyzingDescription: "الذكاء الاصطناعي ديالنا كيفحص الطوموبيل ديالك. تسنى واحد الشوية.",
    diagnosisFailed: "فشل التشخيص",
    scanAgain: "عاود سكان",
    confidence: "الثقة",
    summary: "ملخص",
    possibleCauses: "الأسباب المحتملة",
    recommendedParts: "البياس اللي موصى به",
    chatWithAI: "هضر مع المساعد",
    wipTitle: "قريبا",
    wipDescription: "هاد الميزة مازال فالتطوير.",
    tabHome: "الرئيسية",
    tabChat: "دردشة",
    tabCar: "طوموبيل 3D",
    tabGarages: "Tuning AI",
    tabRepair: "إصلاح",
    chatPlaceholder: "كتب ميساجك هنا...",
    chatWelcome: "السلام عليكم! أنا الميكانيكي، مساعدك الذكي. كيفاش نقدر نعاونك اليوم؟",
    chatWelcomeWithReport: "السلام عليكم! شفت التشخيص ديال \"${reportTitle}\". أنا هنا باش نعاونك فالخطوات الجاية. سولني على أي حاجة بخصوص الريبور.",
    typing: "كيكتب...",
    carScreenTitle: "تحليل تفاعلي للطوموبيل",
    resetView: "إعادة ضبط",
    partInfo: "معلومات على البياسة",
    status: "الحالة",
    healthy: "مزيان",
    issueDetected: "كاين مشكل",
    sensorData: "معلومات مباشرة من الكابتور",
    voltage: "الفولطاج",
    temperature: "الحرارة",
    pressure: "الضغط",
    viewTutorial: "شوف الفيديو",
    close: "سد",
    tuningHubTitle: "مركز تعديل الطوموبيلات بالـ AI",
    tuningHubDescription: "دخل معلومات طوموبيلتك و خود پكات ديال التعديل مفصلين ليك.",
    vehicleBrand: "ماركة الطوموبيل",
    brandPlaceholder: "متلا: BMW",
    modelAndYear: "الموديل و العام",
    modelPlaceholder: "متلا: M3 2023",
    engineType: "نوع الموطور",
    drivingStyle: "نوع الصوگان",
    mainGoal: "الهدف الأساسي",
    enginePetrol: "إيسانص",
    engineDiesel: "مازوط",
    engineHybrid: "هيبريد",
    engineElectric: "ضو",
    styleSporty: "سبور",
    styleComfort: "كونفور",
    styleOffroad: "تيران",
    styleDaily: "ديال كل نهار",
    styleEco: "اقتصادي",
    goalPerformance: "الأداء",
    goalStyle: "المنظر",
    goalSound: "الصوت",
    goalSmartTech: "تكنولوجيا",
    goalFuelEfficiency: "الاقتصاد فليسانص",
    generatePacks: "صاوب الپكات",
    generating: "كيتصاوبو...",
    generatingSubtitle: "الـ AI كيوجد ليك پكات التعديل ديالك...",
    aiAnalyzing: "كنحللو الـ DNA ديال طوموبيلتك...",
    aiOptimizing: "كنقادو الديناميكيات ديال التوربو...",
    aiGeneratingPack: "كنصاوبو ليك باك 'Quantum Power'...",
    aiTransformationReady: "الطوموبيل واجدة للتحويل.",
    tuningResultsTitle: "الپكات اللي تصاوبو",
    performanceGain: "تحسين الأداء",
    upgradedComponents: "البياس اللي تبدل",
    requiredParts: "البياس اللي مطلوب",
    aiAdvice: "نصيحة الـ AI",
    installationTime: "الوقت ديال التركاب",
    estimatedCost: "الثمن التقريبي",
    tuneAnotherVehicle: "عدل طوموبيل خرى",
    repairAssistant: "مساعد الإصلاح بالـ AI",
    useLastDiagnosis: "خدم بآخر تشخيص",
    selectCommonIssue: "أو ختار مشكل معروف",
    changeFlatTire: "تبدال رويدة مفشوشة",
    replaceBattery: "تبدال الباتري",
    generatingRepairPlan: "كنصاوبو ليك خطة الإصلاح...",
    repairPlanFor: "خطة إصلاح لـ",
    difficulty: "الصعوبة",
    estTime: "الوقت التقريبي",
    toolsRequired: "الماتريال المطلوب",
    safetyFirst: "السلامة هي اللولة!",
    startRepair: "بدا الإصلاح",
    step: "خطوة",
    of: "من",
    previous: "القبل",
    next: "التالي",
    finish: "سالي",
    finalChecks: "الفحص الأخير",
    completeAllSteps: "كمل الخطوات كاملين باش تشوف الفحص الأخير.",
    done: "تم",
  }
};

type Language = 'en' | 'fr' | 'ar' | 'da';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ar');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = ['ar', 'da'].includes(language) ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: string): string => {
    const langDict = translations[language];
    return langDict[key as keyof typeof langDict] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};


// --- Components ---

const AppContent: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [diagnosticReport, setDiagnosticReport] = useState<DiagnosticReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chat-related state
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  const handleImageSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setDiagnosticReport(null);
    setMessages([]); // Reset chat history on new scan

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = (reader.result as string).split(',')[1];
      setUploadedImage(reader.result as string);
      try {
        const report = await diagnoseCarProblem(base64String);
        setDiagnosticReport(report);
      } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unknown error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetState = () => {
    setDiagnosticReport(null);
    setError(null);
    setIsLoading(false);
    setUploadedImage(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
  const handleScanAgainFromCar = () => {
    resetState();
    setActiveTab('home');
  };

  const handleChatNavigate = () => {
    setActiveTab('chat');
  };

  const renderContent = () => {
    if (activeTab === 'home') {
      return <HomeScreen 
        isLoading={isLoading}
        error={error}
        diagnosticReport={diagnosticReport}
        uploadedImage={uploadedImage}
        onImageSelect={handleImageSelect}
        onReset={resetState}
        onChatNavigate={handleChatNavigate}
      />;
    }
    if (activeTab === 'chat') {
        return <ChatScreen
            messages={messages}
            setMessages={setMessages}
            chatSession={chatSession}
            setChatSession={setChatSession}
            isChatLoading={isChatLoading}
            setIsChatLoading={setIsChatLoading}
            diagnosticReport={diagnosticReport}
        />
    }
    if (activeTab === 'car') {
        return <CarScreen report={diagnosticReport} onScanAgain={handleScanAgainFromCar} />;
    }
    if (activeTab === 'garages') {
        return <AITuningHubScreen />;
    }
     if (activeTab === 'repair') {
        return <RepairAssistantScreen diagnosticReport={diagnosticReport} />;
    }
    const tabNameMap: Record<Tab, string> = {
        home: t('tabHome'),
        chat: t('tabChat'),
        car: t('tabCar'),
        garages: t('tabGarages'),
        repair: t('tabRepair'),
    };
    return <WIPScreen featureName={tabNameMap[activeTab]} />;
  };

  return (
    <div className="bg-gray-900 text-gray-200 min-h-screen flex flex-col font-rajdhani">
      <Header />
      <main className="flex-grow w-full flex flex-col p-4 md:p-6 overflow-y-auto pb-24">
        <div className="w-full max-w-4xl mx-auto flex-grow flex flex-col">
          {renderContent()}
        </div>
      </main>
      <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

const Header: React.FC = () => {
    const { language, setLanguage, t } = useLanguage();
    const languages: { code: Language; name: string }[] = [
        { code: 'en', name: 'EN' },
        { code: 'fr', name: 'FR' },
        { code: 'ar', name: 'AR' },
        { code: 'da', name: 'DA' },
    ];
    return (
        <header className="flex flex-col items-center p-4 border-b border-sky-500/20 gap-3">
             <div className="text-center">
                <h1 className="text-3xl md:text-4xl font-orbitron font-bold glowing-text-blue whitespace-nowrap">{t('headerTitle')}</h1>
                <p className="text-sky-400 text-sm md:text-base whitespace-nowrap">{t('headerSubtitle')}</p>
            </div>
            <div className="flex gap-2">
                {languages.map(lang => (
                <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`px-2 py-1 text-xs font-orbitron rounded-md transition-colors ${
                    language === lang.code
                        ? 'bg-sky-500 text-white glowing-border'
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    }`}
                >
                    {lang.name}
                </button>
                ))}
            </div>
        </header>
    );
};

interface HomeScreenProps {
    isLoading: boolean;
    error: string | null;
    diagnosticReport: DiagnosticReport | null;
    uploadedImage: string | null;
    onImageSelect: () => void;
    onReset: () => void;
    onChatNavigate: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ isLoading, error, diagnosticReport, uploadedImage, onImageSelect, onReset, onChatNavigate }) => {
    if (isLoading) {
        return <LoadingState />;
    }

    if (error) {
        return <ErrorState message={error} onRetry={onReset} />;
    }

    if (diagnosticReport && uploadedImage) {
        return <DiagnosticReportComponent report={diagnosticReport} image={uploadedImage} onReset={onReset} onChatNavigate={onChatNavigate} />;
    }

    return <InitialState onImageSelect={onImageSelect} />;
};

interface ChatScreenProps {
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    chatSession: Chat | null;
    setChatSession: React.Dispatch<React.SetStateAction<Chat | null>>;
    isChatLoading: boolean;
    setIsChatLoading: React.Dispatch<React.SetStateAction<boolean>>;
    diagnosticReport: DiagnosticReport | null;
}

const ChatScreen: React.FC<ChatScreenProps> = ({ messages, setMessages, chatSession, setChatSession, isChatLoading, setIsChatLoading, diagnosticReport }) => {
    const { t } = useLanguage();
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages, isChatLoading]);

    useEffect(() => {
        if (!chatSession) {
            setChatSession(initiateChat());
        }

        if (messages.length === 0) {
            let welcomeMessage = "";
            if (diagnosticReport) {
                welcomeMessage = t('chatWelcomeWithReport').replace('${reportTitle}', diagnosticReport.problemTitle);
            } else {
                welcomeMessage = t('chatWelcome');
            }
            setMessages([{ id: 'welcome-msg', text: welcomeMessage, sender: 'ai' }]);
        }
    }, []);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() === '' || isChatLoading || !chatSession) return;

        const userMessage: Message = { id: Date.now().toString(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsChatLoading(true);

        try {
            const response = await chatSession.sendMessage({ message: input });
            const aiMessage: Message = { id: Date.now().toString() + 'ai', text: response.text, sender: 'ai' };
            setMessages(prev => [...prev, aiMessage]);
        } catch (err) {
            console.error("Chat error:", err);
            const errorMessage: Message = { id: Date.now().toString() + 'err', text: "Sorry, I encountered an error. Please try again.", sender: 'ai' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsChatLoading(false);
        }
    };
    
    return (
        <div className="flex flex-col h-full flex-grow">
            <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg ${msg.sender === 'user' ? 'bg-sky-700 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isChatLoading && (
                    <div className="flex justify-start">
                        <div className="max-w-xs p-3 rounded-lg bg-gray-700 text-gray-400 rounded-bl-none">
                            <p className="text-sm animate-pulse">{t('typing')}</p>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-2 border-t border-sky-500/20 pt-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t('chatPlaceholder')}
                    disabled={isChatLoading}
                    className="flex-grow bg-gray-800 border border-gray-600 rounded-lg py-2 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow"
                />
                <button type="submit" disabled={isChatLoading || input.trim() === ''} className="bg-sky-600 p-3 rounded-lg text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-sky-500 transition-colors glowing-border">
                    <SendIcon className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};

const CarScreen: React.FC<{ report: DiagnosticReport | null, onScanAgain: () => void }> = ({ report, onScanAgain }) => {
    const { t } = useLanguage();
    const [selectedPart, setSelectedPart] = useState<CarPart | null>(null);

    const problemArea = report?.problemArea;

    const handlePartClick = (part: CarPart) => {
        setSelectedPart(part);
    };

    const resetView = () => {
        setSelectedPart(null);
    };

    const partInfo: Record<CarPart, { name: string; sensorData: { label: string; value: string; unit: string }[] }> = {
        'engine': { name: 'Engine', sensorData: [{ label: t('temperature'), value: '95', unit: '°C' }] },
        'battery': { name: 'Battery', sensorData: [{ label: t('voltage'), value: '12.6', unit: 'V' }] },
        'front-left-tire': { name: 'Front Left Tire', sensorData: [{ label: t('pressure'), value: '32', unit: 'PSI' }] },
        'front-right-tire': { name: 'Front Right Tire', sensorData: [{ label: t('pressure'), value: '33', unit: 'PSI' }] },
        'rear-left-tire': { name: 'Rear Left Tire', sensorData: [{ label: t('pressure'), value: '35', unit: 'PSI' }] },
        'rear-right-tire': { name: 'Rear Right Tire', sensorData: [{ label: t('pressure'), value: '35', unit: 'PSI' }] },
        'body': { name: 'Body', sensorData: [] }
    };

    return (
        <div className="flex flex-col h-full flex-grow text-center">
            <h2 className="text-2xl font-orbitron glowing-text-blue mb-4">{t('carScreenTitle')}</h2>
            <div className="flex gap-4 mb-4 justify-center">
                <button onClick={resetView} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg border border-gray-500 transition-all text-center font-orbitron">{t('resetView')}</button>
                <button onClick={onScanAgain} className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg glowing-border transition-all text-center font-orbitron">{t('scanAgain')}</button>
            </div>
            <div className="relative w-full max-w-lg mx-auto aspect-[4/3] bg-gray-900/50 p-4 rounded-lg border-2 border-sky-900">
                {/* Car schematic representation */}
                <div className="absolute top-[10%] left-[50%] -translate-x-1/2 w-[40%] h-[50%]">
                    <CarPartComponent part="engine" label="Engine" problemArea={problemArea} onClick={handlePartClick} />
                </div>
                 <div className="absolute top-[5%] left-[5%] w-[20%] h-[15%]">
                    <CarPartComponent part="battery" label="Battery" problemArea={problemArea} onClick={handlePartClick} />
                </div>
                <div className="absolute top-[15%] left-[5%] w-[15%] h-[30%]">
                     <CarPartComponent part="front-left-tire" label="FL" problemArea={problemArea} onClick={handlePartClick} />
                </div>
                <div className="absolute top-[15%] right-[5%] w-[15%] h-[30%]">
                     <CarPartComponent part="front-right-tire" label="FR" problemArea={problemArea} onClick={handlePartClick} />
                </div>
                <div className="absolute bottom-[15%] left-[5%] w-[15%] h-[30%]">
                     <CarPartComponent part="rear-left-tire" label="RL" problemArea={problemArea} onClick={handlePartClick} />
                </div>
                <div className="absolute bottom-[15%] right-[5%] w-[15%] h-[30%]">
                     <CarPartComponent part="rear-right-tire" label="RR" problemArea={problemArea} onClick={handlePartClick} />
                </div>
            </div>
            {selectedPart && (
                <PartInfoModal
                    part={selectedPart}
                    partDetails={partInfo[selectedPart]}
                    report={selectedPart === problemArea ? report : null}
                    onClose={() => setSelectedPart(null)}
                />
            )}
        </div>
    );
};

const CarPartComponent: React.FC<{ part: CarPart, label: string, problemArea: CarPart | 'unknown' | undefined, onClick: (part: CarPart) => void }> = ({ part, label, problemArea, onClick }) => {
    const isProblem = problemArea === part;
    const baseStyle = "absolute inset-0 flex items-center justify-center text-xs font-orbitron rounded-md border-2 cursor-pointer transition-all duration-300";
    const healthyStyle = "border-sky-500/50 bg-sky-900/30 hover:bg-sky-900/60 text-sky-300";
    const problemStyle = "border-red-500/80 bg-red-900/50 hover:bg-red-900/80 text-red-300 pulse";
    const glowingStyle = isProblem ? "shadow-[0_0_15px_rgba(239,68,68,0.8)]" : "shadow-[0_0_10px_rgba(14,165,233,0.6)]";

    return (
        <div className="relative w-full h-full" onClick={() => onClick(part)}>
            <div className={`${baseStyle} ${isProblem ? problemStyle : healthyStyle} ${glowingStyle}`}>
                {label}
            </div>
        </div>
    );
};

const PartInfoModal: React.FC<{ part: CarPart, partDetails: any, report: DiagnosticReport | null, onClose: () => void }> = ({ part, partDetails, report, onClose }) => {
    const { t } = useLanguage();
    const isProblem = !!report;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={onClose}>
            <div className={`w-full max-w-md bg-gray-900 border-2 ${isProblem ? 'border-red-500' : 'border-sky-500'} rounded-xl shadow-2xl p-6 text-left glowing-border`} onClick={e => e.stopPropagation()}>
                <h3 className="text-2xl font-orbitron mb-4">{t('partInfo')}: <span className={isProblem ? 'text-red-400' : 'text-sky-400'}>{partDetails.name}</span></h3>
                
                <div className="mb-4 p-3 bg-gray-800/50 rounded-lg">
                    <p className="font-bold">{t('status')}: <span className={isProblem ? 'text-red-400' : 'text-green-400'}>{isProblem ? t('issueDetected') : t('healthy')}</span></p>
                </div>

                {report && (
                     <div className="mb-4 p-3 bg-gray-800/50 rounded-lg space-y-2">
                        <h4 className="font-bold text-lg text-sky-300">{report.problemTitle}</h4>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-red-400 font-bold">{report.confidence}% {t('confidence')}</span>
                            <div className="w-full bg-gray-700 rounded-full h-1.5"><div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${report.confidence}%` }}></div></div>
                        </div>
                        <p className="text-sm text-gray-300">{report.summary}</p>
                    </div>
                )}
                
                <div className="mb-6 p-3 bg-gray-800/50 rounded-lg">
                     <h4 className="font-bold mb-2 text-sky-300">{t('sensorData')}</h4>
                     <div className="flex justify-around text-center">
                        {partDetails.sensorData.map((data: any) => (
                             <div key={data.label}>
                                <p className="text-2xl font-orbitron text-white">{data.value}</p>
                                <p className="text-xs text-gray-400">{data.unit}</p>
                             </div>
                        ))}
                        {partDetails.sensorData.length === 0 && <p className="text-sm text-gray-400">No sensor data available.</p>}
                     </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <button className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg glowing-border transition-all font-orbitron">{t('viewTutorial')}</button>
                    <button onClick={onClose} className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg border border-gray-500 transition-all font-orbitron">{t('close')}</button>
                </div>
            </div>
        </div>
    );
};


const InitialState: React.FC<{ onImageSelect: () => void }> = ({ onImageSelect }) => {
    const { t } = useLanguage();
    return (
        <div className="flex flex-col items-center justify-center text-center h-full pt-10 md:pt-16">
            <div className="relative w-64 h-64 md:w-80 md:h-80 border-4 border-sky-500/50 rounded-full flex items-center justify-center glowing-border">
                <div className="absolute top-0 left-0 w-full h-full rounded-full overflow-hidden">
                    <div className="scanner-line"></div>
                </div>
                <button onClick={onImageSelect} className="z-10 flex flex-col items-center text-sky-300 hover:text-white transition-colors duration-300">
                    <CameraIcon className="w-20 h-20 md:w-24 md:h-24 mb-2"/>
                    <span className="font-orbitron text-xl md:text-2xl glowing-text-blue">{t('scan')}</span>
                </button>
            </div>
            <p className="mt-6 text-gray-400 max-w-sm md:max-w-md md:text-lg">{t('scanDescription')}</p>
        </div>
    );
};

const LoadingState: React.FC<{ text?: string }> = ({ text }) => {
    const { t } = useLanguage();
    return (
        <div className="flex flex-col items-center justify-center text-center h-full pt-10 md:pt-16">
            <WrenchIcon className="w-24 h-24 md:w-28 md:h-28 text-sky-400 animate-spin" style={{ animationDuration: '3s' }}/>
            <h2 className="text-2xl md:text-3xl font-orbitron mt-4 glowing-text-blue">{text || t('analyzing')}</h2>
            <p className="text-gray-400 mt-2 md:text-lg">{t('analyzingDescription')}</p>
        </div>
    );
};

const ErrorState: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => {
    const { t } = useLanguage();
    return (
        <div className="flex flex-col items-center justify-center text-center h-full bg-red-900/20 border border-red-500/50 rounded-lg p-6">
            <h2 className="text-2xl md:text-3xl font-orbitron text-red-400 glowing-text-red">{t('diagnosisFailed')}</h2>
            <p className="text-gray-300 mt-2 mb-6">{message}</p>
            <button onClick={onRetry} className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-bold py-2 px-4 rounded-lg glowing-border transition-all">
                <ArrowPathIcon className="w-5 h-5"/>
                {t('scanAgain')}
            </button>
        </div>
    );
};

const DiagnosticReportComponent: React.FC<{ report: DiagnosticReport, image: string, onReset: () => void, onChatNavigate: () => void }> = ({ report, image, onReset, onChatNavigate }) => {
    const { t } = useLanguage();
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8 gap-y-8">
            <div className="md:col-span-2 text-center p-4 bg-gray-800/50 border border-sky-500/20 rounded-lg">
                <h2 className="text-3xl font-orbitron glowing-text-blue">{report.problemTitle}</h2>
                <div className="flex items-center justify-center gap-4 mt-3">
                    <span className="text-red-400 font-bold whitespace-nowrap">{report.confidence}% {t('confidence')}</span>
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${report.confidence}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="md:col-span-1">
                <img src={image} alt="Uploaded car part" className="rounded-lg w-full max-w-md mx-auto border-2 border-sky-500/30 glowing-border" />
            </div>
            
            <div className="md:col-span-1 flex flex-col gap-6">
                <div className="bg-gray-800/50 p-4 rounded-lg">
                    <h3 className="text-xl font-orbitron text-sky-300 border-b border-sky-500/20 pb-2 mb-3">{t('summary')}</h3>
                    <p className="text-gray-300">{report.summary}</p>
                </div>

                <div className="bg-gray-800/50 p-4 rounded-lg">
                    <h3 className="text-xl font-orbitron text-sky-300 border-b border-sky-500/20 pb-2 mb-3">{t('possibleCauses')}</h3>
                    <ul className="list-disc list-inside space-y-2 text-gray-300 ltr:pl-4 rtl:pr-4">
                        {report.possibleCauses.map((cause, index) => <li key={index}>{cause}</li>)}
                    </ul>
                </div>
            </div>
            
            <div className="md:col-span-2 bg-gray-800/50 p-4 rounded-lg">
                <h3 className="text-xl font-orbitron text-sky-300 border-b border-sky-500/20 pb-2 mb-3">{t('recommendedParts')}</h3>
                <div className="space-y-4">
                    {report.recommendedParts.map((part, index) => (
                        <div key={index} className="bg-gray-900/70 p-3 rounded-md border border-gray-700">
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                    <h4 className="font-bold text-lg text-white">{part.partName}</h4>
                                </div>
                                <span className="text-green-400 font-orbitron whitespace-nowrap flex-shrink-0">{part.estimatedCost}</span>
                            </div>
                            <p className="text-sm text-gray-400 mt-1">{part.reason}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="md:col-span-2 flex flex-col sm:flex-row gap-4 mt-4">
                <button onClick={onChatNavigate} className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg glowing-border transition-all text-center font-orbitron">
                    {t('chatWithAI')}
                </button>
                <button onClick={onReset} className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg border border-gray-500 transition-all text-center font-orbitron">
                    {t('scanAgain')}
                </button>
            </div>
        </div>
    );
};

const FuturisticInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input
        {...props}
        className="w-full bg-gray-800/50 border-2 border-sky-500/30 rounded-lg py-2 px-4 text-white placeholder-sky-300/50 focus:outline-none focus:border-sky-500 focus:ring-0 glowing-border transition-all"
    />
);

const FuturisticSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }> = ({ children, ...props }) => (
    <select
        {...props}
        className="w-full bg-gray-800/50 border-2 border-sky-500/30 rounded-lg py-2 px-4 text-white focus:outline-none focus:border-sky-500 focus:ring-0 glowing-border transition-all appearance-none"
        style={{
            backgroundImage: `url('data:image/svg+xml;utf8,<svg fill="rgb(14 165 233)" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>')`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 0.7rem center',
            backgroundSize: '1.5em',
            paddingRight: '2.5rem',
        }}
    >
        {children}
    </select>
);

const AITuningHubScreen: React.FC = () => {
    const { t } = useLanguage();
    const [carInfo, setCarInfo] = useState({ brand: '', model: '', engine: 'enginePetrol', style: 'styleSporty', goal: 'goalPerformance' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tuningPacks, setTuningPacks] = useState<TuningPack[] | null>(null);
    const [loadingText, setLoadingText] = useState(t('aiAnalyzing'));
    
    useEffect(() => {
        // Fix for "Cannot find namespace 'NodeJS'". `setInterval` in browsers returns a number,
        // and using `ReturnType<typeof setInterval>` provides the correct, environment-agnostic type.
        let interval: ReturnType<typeof setInterval>;
        if (isLoading) {
            const messages = [t('aiAnalyzing'), t('aiOptimizing'), t('aiGeneratingPack'), t('aiTransformationReady')];
            let msgIndex = 0;
            interval = setInterval(() => {
                msgIndex = (msgIndex + 1) % messages.length;
                setLoadingText(messages[msgIndex]);
            }, 2500);
        }
        return () => clearInterval(interval);
    }, [isLoading, t]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setCarInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setTuningPacks(null);
        try {
            const packs = await generateTuningPacks(carInfo);
            setTuningPacks(packs);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setTuningPacks(null);
        setError(null);
        setCarInfo({ brand: '', model: '', engine: 'enginePetrol', style: 'styleSporty', goal: 'goalPerformance' });
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center text-center h-full holo-grid-bg holo-glow">
                <WrenchIcon className="w-24 h-24 md:w-28 md:h-28 text-sky-400 animate-spin" style={{ animationDuration: '2s' }}/>
                <h2 className="text-2xl md:text-3xl font-orbitron mt-4 glowing-text-blue">{t('generating')}</h2>
                <p className="text-gray-400 mt-2 md:text-lg">{t('generatingSubtitle')}</p>
                <p className="text-sky-300 mt-4 text-sm animate-pulse">{loadingText}</p>
            </div>
        );
    }

    if (error) {
         return <ErrorState message={error} onRetry={resetForm} />;
    }

    if (tuningPacks) {
        return (
            <div className="holo-grid-bg holo-glow p-4 rounded-lg flex-grow flex flex-col">
                <h2 className="text-2xl md:text-3xl font-orbitron text-center glowing-text-blue mb-2">{t('tuningResultsTitle')}</h2>
                <p className="text-center text-sky-300/80 mb-6">{`${carInfo.brand} ${carInfo.model}`}</p>
                
                <div className="flex-grow overflow-y-auto space-y-6">
                    {tuningPacks.map((pack, index) => (
                        <div key={index} className="bg-gray-900/70 border-2 border-sky-500/30 rounded-lg p-4 backdrop-blur-sm glowing-border">
                            <h3 className="text-xl font-orbitron glowing-text-blue mb-4">{pack.packName}</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-center">
                                <div className="bg-gray-800/50 p-2 rounded-md">
                                    <BoltIcon className="w-6 h-6 mx-auto text-yellow-400 mb-1"/>
                                    <p className="font-bold text-lg">{pack.performanceGain.hp}</p>
                                    <p className="text-xs text-gray-400">HP</p>
                                </div>
                                <div className="bg-gray-800/50 p-2 rounded-md">
                                    <ArrowTrendingUpIcon className="w-6 h-6 mx-auto text-green-400 mb-1"/>
                                    <p className="font-bold text-lg">{pack.performanceGain.torque}</p>
                                    <p className="text-xs text-gray-400">Torque</p>
                                </div>
                                <div className="bg-gray-800/50 p-2 rounded-md">
                                    <ClockIcon className="w-6 h-6 mx-auto text-cyan-400 mb-1"/>
                                    <p className="font-bold text-lg">{pack.installationTime}</p>
                                    <p className="text-xs text-gray-400">{t('installationTime')}</p>
                                </div>
                                <div className="bg-gray-800/50 p-2 rounded-md">
                                    <BanknotesIcon className="w-6 h-6 mx-auto text-lime-400 mb-1"/>
                                    <p className="font-bold text-lg">{pack.estimatedCost}</p>
                                    <p className="text-xs text-gray-400">{t('estimatedCost')}</p>
                                </div>
                            </div>
                            
                            <div className="space-y-4 text-sm">
                                <div>
                                    <h4 className="font-bold text-sky-300 font-orbitron mb-1">{t('upgradedComponents')}</h4>
                                    <p className="text-gray-300">{pack.upgradedComponents.join(', ')}</p>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sky-300 font-orbitron mb-1">{t('aiAdvice')}</h4>
                                    <p className="text-gray-300">{pack.aiAdvice}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                
                <button onClick={resetForm} className="mt-6 w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg glowing-border transition-all text-center font-orbitron">
                    {t('tuneAnotherVehicle')}
                </button>
            </div>
        );
    }
    

    return (
        <div className="flex flex-col h-full flex-grow holo-grid-bg holo-glow p-4 rounded-lg">
            <div className="text-center mb-6">
                <h2 className="text-2xl md:text-3xl font-orbitron glowing-text-blue">{t('tuningHubTitle')}</h2>
                <p className="text-sky-300/80 mt-2">{t('tuningHubDescription')}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sky-300 mb-1 font-bold">{t('vehicleBrand')}</label>
                    <FuturisticInput type="text" name="brand" value={carInfo.brand} onChange={handleInputChange} placeholder={t('brandPlaceholder')} required />
                </div>
                <div>
                    <label className="block text-sky-300 mb-1 font-bold">{t('modelAndYear')}</label>
                    <FuturisticInput type="text" name="model" value={carInfo.model} onChange={handleInputChange} placeholder={t('modelPlaceholder')} required />
                </div>
                <div>
                    <label className="block text-sky-300 mb-1 font-bold">{t('engineType')}</label>
                    <FuturisticSelect name="engine" value={carInfo.engine} onChange={handleInputChange}>
                        <option value="enginePetrol">{t('enginePetrol')}</option>
                        <option value="engineDiesel">{t('engineDiesel')}</option>
                        <option value="engineHybrid">{t('engineHybrid')}</option>
                        <option value="engineElectric">{t('engineElectric')}</option>
                    </FuturisticSelect>
                </div>
                <div>
                    <label className="block text-sky-300 mb-1 font-bold">{t('drivingStyle')}</label>
                    <FuturisticSelect name="style" value={carInfo.style} onChange={handleInputChange}>
                        <option value="styleSporty">{t('styleSporty')}</option>
                        <option value="styleComfort">{t('styleComfort')}</option>
                        <option value="styleOffroad">{t('styleOffroad')}</option>
                        <option value="styleDaily">{t('styleDaily')}</option>
                        <option value="styleEco">{t('styleEco')}</option>
                    </FuturisticSelect>
                </div>
                <div>
                    <label className="block text-sky-300 mb-1 font-bold">{t('mainGoal')}</label>
                    <FuturisticSelect name="goal" value={carInfo.goal} onChange={handleInputChange}>
                        <option value="goalPerformance">{t('goalPerformance')}</option>
                        <option value="goalStyle">{t('goalStyle')}</option>
                        <option value="goalSound">{t('goalSound')}</option>
                        <option value="goalSmartTech">{t('goalSmartTech')}</option>
                        <option value="goalFuelEfficiency">{t('goalFuelEfficiency')}</option>
                    </FuturisticSelect>
                </div>
                <button type="submit" className="w-full mt-6 bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg glowing-border transition-all text-center font-orbitron text-lg">
                    {t('generatePacks')}
                </button>
            </form>
        </div>
    );
};

const RepairAssistantScreen: React.FC<{ diagnosticReport: DiagnosticReport | null }> = ({ diagnosticReport }) => {
    const { t } = useLanguage();
    const [repairPlan, setRepairPlan] = useState<RepairPlan | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentStep, setCurrentStep] = useState(-1); // -1: initial, -2: summary, 0+: steps

    const handleStartRepair = async (problem: string) => {
        setIsLoading(true);
        setError(null);
        setRepairPlan(null);
        try {
            const plan = await generateRepairPlan(problem);
            setRepairPlan(plan);
            setCurrentStep(-2); // Move to summary view
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const resetRepair = () => {
        setRepairPlan(null);
        setError(null);
        setCurrentStep(-1);
    }
    
    if (isLoading) {
        return <LoadingState text={t('generatingRepairPlan')} />;
    }
    
    if (error) {
        return <ErrorState message={error} onRetry={resetRepair} />;
    }

    if (repairPlan && currentStep === -2) { // Summary View
        const difficultyColor = {
            Easy: 'text-green-400',
            Moderate: 'text-yellow-400',
            Hard: 'text-red-400',
        };
        return (
            <div className="holo-grid-bg holo-glow p-4 rounded-lg flex-grow flex flex-col text-left">
                <h2 className="text-2xl font-orbitron text-center glowing-text-blue mb-2">{t('repairPlanFor')}</h2>
                <p className="text-center text-sky-300/80 mb-6 text-lg">{repairPlan.problemTitle}</p>
                <div className="grid grid-cols-2 gap-4 mb-6 text-center">
                    <div className="bg-gray-800/50 p-3 rounded-lg">
                        <p className="font-orbitron text-lg font-bold">{t('difficulty')}</p>
                        <p className={difficultyColor[repairPlan.difficulty]}>{repairPlan.difficulty}</p>
                    </div>
                    <div className="bg-gray-800/50 p-3 rounded-lg">
                        <p className="font-orbitron text-lg font-bold">{t('estTime')}</p>
                        <p className="text-sky-300">{repairPlan.estimatedTime}</p>
                    </div>
                </div>
                <div className="bg-gray-800/50 p-4 rounded-lg mb-6 flex-grow overflow-y-auto">
                    <h3 className="font-orbitron text-lg font-bold text-sky-300 mb-2 flex items-center"><WrenchIcon className="w-5 h-5 mr-2 rtl:ml-2"/>{t('toolsRequired')}</h3>
                    <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm ltr:pl-2 rtl:pr-2">
                        {repairPlan.requiredTools.map(tool => <li key={tool}>{tool}</li>)}
                    </ul>
                </div>
                <div className="bg-red-900/30 border border-red-500/50 p-4 rounded-lg mb-6">
                    <h3 className="font-orbitron text-lg font-bold text-red-300 mb-2 flex items-center"><ExclamationTriangleIcon className="w-5 h-5 mr-2 rtl:ml-2"/>{t('safetyFirst')}</h3>
                     <ul className="list-disc list-inside space-y-1 text-red-200 text-sm ltr:pl-2 rtl:pr-2">
                        {repairPlan.safetyPrecautions.map(caution => <li key={caution}>{caution}</li>)}
                    </ul>
                </div>
                <button onClick={() => setCurrentStep(0)} className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg glowing-border transition-all text-center font-orbitron text-lg">
                    {t('startRepair')}
                </button>
            </div>
        );
    }
    
    if (repairPlan && currentStep >= 0) { // Step-by-step or Final Checks View
        const isFinalChecks = currentStep === repairPlan.steps.length;
        const currentStepData = isFinalChecks ? null : repairPlan.steps[currentStep];

        return (
            <div className="holo-grid-bg holo-glow p-4 rounded-lg flex-grow flex flex-col">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-orbitron glowing-text-blue">{isFinalChecks ? t('finalChecks') : currentStepData!.title}</h2>
                    <p className="text-sky-300/80">{repairPlan.problemTitle}</p>
                </div>
                 <div className="w-full bg-gray-700 rounded-full h-2.5 mb-4">
                    <div className="bg-sky-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${((currentStep + 1) / (repairPlan.steps.length + 1)) * 100}%` }}></div>
                </div>

                <div className="bg-gray-800/50 p-4 rounded-lg mb-4 flex-grow overflow-y-auto text-left">
                    {isFinalChecks ? (
                        <>
                         <h3 className="font-orbitron text-lg font-bold text-sky-300 mb-2 flex items-center"><CheckCircleIcon className="w-5 h-5 mr-2 rtl:ml-2"/>{t('finalChecks')}</h3>
                         <ul className="list-decimal list-inside space-y-2 text-gray-300 ltr:pl-4 rtl:pr-4">
                            {repairPlan.finalChecks.map(check => <li key={check}>{check}</li>)}
                         </ul>
                        </>
                    ) : (
                         <>
                         <p className="text-gray-300 whitespace-pre-wrap mb-4">{currentStepData!.description}</p>
                         <h3 className="font-orbitron text-lg font-bold text-sky-300 mb-2 flex items-center"><WrenchIcon className="w-5 h-5 mr-2 rtl:ml-2"/>{t('toolsRequired')}</h3>
                         <ul className="list-disc list-inside space-y-1 text-gray-300 text-sm ltr:pl-2 rtl:pr-2">
                            {currentStepData!.tools.map(tool => <li key={tool}>{tool}</li>)}
                         </ul>
                        </>
                    )}
                </div>

                <div className="flex justify-between items-center mt-auto">
                    <button 
                        onClick={() => setCurrentStep(s => s - 1)}
                        disabled={currentStep === 0}
                        className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-6 rounded-lg border border-gray-500 transition-all font-orbitron disabled:opacity-50 disabled:cursor-not-allowed">
                        {t('previous')}
                    </button>
                    <span className="font-orbitron text-sky-300">{`${t('step')} ${currentStep + 1} ${t('of')} ${repairPlan.steps.length + 1}`}</span>
                    <button 
                        onClick={() => isFinalChecks ? resetRepair() : setCurrentStep(s => s + 1)}
                        className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-6 rounded-lg glowing-border transition-all text-center font-orbitron">
                        {isFinalChecks ? t('done') : t('next')}
                    </button>
                </div>
            </div>
        )
    }

    return ( // Initial View
        <div className="flex flex-col h-full flex-grow holo-grid-bg holo-glow p-4 rounded-lg text-center">
            <h2 className="text-2xl md:text-3xl font-orbitron glowing-text-blue mb-6">{t('repairAssistant')}</h2>
            <div className="space-y-4">
                <button
                    onClick={() => handleStartRepair(diagnosticReport!.problemTitle)}
                    disabled={!diagnosticReport}
                    className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 px-4 rounded-lg glowing-border transition-all text-center font-orbitron text-lg disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed disabled:border-gray-600"
                >
                    {t('useLastDiagnosis')}
                </button>
                <div className="text-gray-500 font-orbitron">{t('selectCommonIssue')}</div>
                <button 
                    onClick={() => handleStartRepair("Change a Flat Tire")}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg border border-gray-500 transition-all text-center font-orbitron"
                >
                    {t('changeFlatTire')}
                </button>
                 <button 
                    onClick={() => handleStartRepair("Replace a 12V Car Battery")}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg border border-gray-500 transition-all text-center font-orbitron"
                >
                    {t('replaceBattery')}
                </button>
            </div>
        </div>
    );
};


const WIPScreen: React.FC<{ featureName: string }> = ({ featureName }) => {
    const { t } = useLanguage();
    return (
      <div className="flex flex-col items-center justify-center text-center h-full pt-10 md:pt-16">
        <WrenchIcon className="w-24 h-24 md:w-28 md:h-28 text-gray-600" />
        <h2 className="text-2xl md:text-3xl font-orbitron mt-4 text-gray-500">{featureName} {t('wipTitle')}</h2>
        <p className="text-gray-500 mt-2 md:text-lg">{t('wipDescription')}</p>
      </div>
    );
};


interface BottomNavBarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, setActiveTab }) => {
    const { t } = useLanguage();
    const navItems: { id: Tab; icon: React.FC<any>; labelKey: string }[] = [
        { id: 'home', icon: HomeIcon, labelKey: 'tabHome' },
        { id: 'chat', icon: ChatIcon, labelKey: 'tabChat' },
        { id: 'car', icon: CarIcon, labelKey: 'tabCar' },
        { id: 'garages', icon: GarageIcon, labelKey: 'tabGarages' },
        { id: 'repair', icon: WrenchIcon, labelKey: 'tabRepair' },
    ];

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-gray-900/80 backdrop-blur-sm border-t border-sky-500/20">
      <nav className="flex justify-around max-w-2xl mx-auto p-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center w-16 p-2 rounded-lg transition-colors duration-300 ${activeTab === item.id ? 'text-sky-400' : 'text-gray-500 hover:text-sky-400'}`}
            aria-label={item.id}
          >
            <item.icon className={`w-7 h-7 mb-1 ${activeTab === item.id ? 'glowing-text-blue' : ''}`} />
            <span className="text-xs">{t(item.labelKey)}</span>
          </button>
        ))}
      </nav>
    </footer>
  );
};

const App: React.FC = () => (
  <LanguageProvider>
    <AppContent />
  </LanguageProvider>
);

export default App;