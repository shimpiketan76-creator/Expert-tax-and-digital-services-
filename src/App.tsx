/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Logo } from "./components/Logo";
import { AIChatbot } from "./components/AIChatbot";
import { Helmet } from "react-helmet-async";
import { submitLead, fetchLeads, fetchBlogPosts, Lead, BlogPost } from "./services/firebaseService";
import { auth, signInWithGoogle } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  FileText, 
  Utensils, 
  CreditCard, 
  UserPlus, 
  Shield, 
  DollarSign, 
  Building2,
  ExternalLink,
  ChevronRight,
  HandCoins,
  Globe,
  Car,
  Briefcase,
  Users,
  Fingerprint,
  Wallet,
  Menu,
  X as CloseIcon
} from "lucide-react";

const allServices = [
  { 
    name: { en: "PAN Card", mr: "पॅन कार्ड", hi: "पैन कार्ड", gu: "પાન કાર્ડ" }, 
    price: "350", 
    timeline: { en: "3 Days", mr: "३ दिवस", hi: "३ दिन", gu: "૩ દિવસ" }, 
    category: "Identity",
    image: "https://images.unsplash.com/photo-1633151209234-2e6b986cf33c?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Aadhaar Card Update", mr: "आधार कार्ड अपडेट", hi: "आधार कार्ड अपडेट", gu: "આધાર કાર્ડ અપડેટ" }, 
    price: "300", 
    timeline: { en: "Fast", mr: "जलद", hi: "तेजी से", gu: "ઝડપી" }, 
    category: "Identity",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Voter ID (New / Correction)", mr: "मतदार ओळखपत्र (नवीन / दुरुस्ती)", hi: "वोटर आईडी (नया / सुधार)", gu: "ચૂંટણી કાર્ડ (નવું / સુધારો)" }, 
    price: "1000", 
    timeline: { en: "Fast", mr: "जलद", hi: "तेजी से", gu: "ઝડપી" }, 
    category: "Identity",
    image: "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Passport Assistance", mr: "पासपोर्ट सहाय्य", hi: "पासपोर्ट सहायता", gu: "પાસપોર્ટ સહાય" }, 
    price: "3000", 
    timeline: { en: "10 Days", mr: "१० दिवस", hi: "१० दिन", gu: "૧૦ દિવસ" }, 
    category: "Identity",
    image: "https://images.unsplash.com/photo-1544333346-64e4fe18274b?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Udyam Registration (MSME)", mr: "उद्यम नोंदणी (MSME)", hi: "उद्यम पंजीकरण (MSME)", gu: "ઉદ્યમ નોંધણી (MSME)" }, 
    price: "500", 
    timeline: { en: "Same Day", mr: "त्याच दिवशी", hi: "उसी दिन", gu: "તે જ દિવસે" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1454165833767-027ffea9e77b?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Gumasta / Shop Act License", mr: "गुमास्ता / शॉप ॲक्ट", hi: "गुमास्ता / शॉप एक्ट", gu: "ગુમાસ્તા / શોપ એક્ટ" }, 
    price: "500", 
    timeline: { en: "Same Day", mr: "त्याच दिवशी", hi: "उસી दिन", gu: "તે જ દિવસે" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "GST Registration & Filing", mr: "GST नोंदणी आणि फाइलिंग", hi: "GST पंजीकरण और फाइलिंग", gu: "GST નોંધણી અને ફાઇલિંગ" }, 
    price: "1500", 
    timeline: { en: "Same Day", mr: "त्याच दिवशी", hi: "उसी दिन", gu: "તે જ દિવસે" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Food License (FSSAI)", mr: "अन्न परवाना (FSSAI)", hi: "फूड लाइसेंस (FSSAI)", gu: "ફૂડ લાયસન્સ (FSSAI)" }, 
    price: "1500", 
    timeline: { en: "Same Day", mr: "त्याच दिवशी", hi: "उसी दिन", gu: "તે જ દિવસે" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Import Export Code (IEC)", mr: "आयात निर्यात कोड (IEC)", hi: "आयात निर्यात कोड (IEC)", gu: "આયાત નિકાસ કોડ (IEC)" }, 
    price: "3000", 
    timeline: { en: "Same Day", mr: "त्याच दिवशी", hi: "उसी दिन", gu: "તે જ દિવસે" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1494412574743-0194856f61c1?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Income Certificate", mr: "उत्पन्नाचा दाखला", hi: "आय प्रमाण पत्र", gu: "આવકનું પ્રમાણપત્ર" }, 
    price: "1000", 
    timeline: { en: "15 Days", mr: "१५ दिवस", hi: "१५ दिन", gu: "૧૫ દિવસ" }, 
    category: "Identity",
    image: "https://images.unsplash.com/photo-1568249826330-8d594bcebe07?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Shop Act License", mr: "शॉप ॲक्ट परवाना", hi: "शॉप एक्ट लाइसेंस", gu: "શોપ એક્ટ લાયસન્સ" }, 
    price: "500", 
    timeline: { en: "2 Days", mr: "२ दिवस", hi: "२ दिन", gu: "૨ દિવસ" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Driving License", mr: "ड्रायव्हिंग लायसन्स", hi: "ड्राइविंग लाइसेंस", gu: "ડ્રાઇવિંગ લાયસન્સ" }, 
    price: "2000", 
    timeline: { en: "30 Days", mr: "३० दिवस", hi: "३० दिन", gu: "૩૦ દિવસ" }, 
    category: "Identity",
    image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Income Tax Return (ITR)", mr: "आयकर विवरणपत्र", hi: "आयकर रिटर्न", gu: "ઇન્કમ ટેક્સ રિટર્ન" }, 
    price: "1000", 
    timeline: { en: "Same Day", mr: "त्याच दिवशी", hi: "उसी दिन", gu: "તે જ દિવસે" }, 
    category: "Financial",
    image: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&q=80&w=400"
  },
  { 
    name: { en: "Company Registration", mr: "कंपनी नोंदणी", hi: "कंपनी पंजीकरण", gu: "કંપની નોંધણી" }, 
    price: "7000", 
    timeline: { en: "10 Days", mr: "१० दिवस", hi: "१० दिन", gu: "૧૦ દિવસ" }, 
    category: "Business",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400"
  }
];

const langContent = {
  en: {
    heroTitle: "EXPERT TAX AND DIGITAL SERVICES",
    tagline: "Fast | Trusted | Affordable Services",
    catalog: "Digital Product Catalog",
    searchPlaceholder: "Search services...",
    supportBtn: "Get Instant Support",
    contactUs: "Contact Us",
    enquiryForm: {
      title: "Quick Enquiry Form",
      name: "Your Full Name",
      phone: "Phone Number",
      service: "Select Service",
      message: "How can we help you?",
      submit: "Send to WhatsApp",
    },
    menu: { home: "Home", services: "Services", catalog: "Catalog", contact: "Contact" }
  },
  mr: {
    heroTitle: "एक्सपर्ट टॅक्स आणि डिजिटल सर्व्हिसेस",
    tagline: "वेगवान | विश्वसनीय | परवडणारी सेवा (Fast | Trusted | Affordable)",
    catalog: "डिजिटल उत्पादन कॅटलॉग",
    searchPlaceholder: "सेवा शोधा...",
    supportBtn: "त्वरीत मदत मिळवा",
    contactUs: "आमच्याशी संपर्क साधा",
    enquiryForm: {
      title: "त्वरीत चौकशी फॉर्म",
      name: "तुमचे पूर्ण नाव",
      phone: "फोन नंबर",
      service: "सेवा निवडा",
      message: "आम्ही तुम्हाला कशी मदत करू शकतो?",
      submit: "व्हॉट्सॲपवर पाठवा",
    },
    menu: { home: "होम", services: "सेवा", catalog: "कॅटलॉग", contact: "संपर्क" }
  },
  hi: {
    heroTitle: "एक्सपर्ट टैक्स और डिजिटल सर्विसेज",
    tagline: "फास्ट | विश्वसनीय | किफायती सेवाएं (Fast | Trusted | Affordable)",
    catalog: "डिजिटल उत्पाद कैटलॉग",
    searchPlaceholder: "सेवाएं खोजें...",
    supportBtn: "त्वरित सहायता प्राप्त करें",
    contactUs: "संपर्क करें",
    enquiryForm: {
      title: "त्वरित पूछताछ फॉर्म",
      name: "आपका पूरा नाम",
      phone: "फोन नंबर",
      service: "सेवा चुनें",
      message: "हम आपकी क्या सहायता कर सकते हैं?",
      submit: "व्हाट्सएप पर भेजें",
    },
    menu: { home: "होम", services: "सेवाएं", catalog: "कैटलॉग", contact: "संपर्क" }
  },
  gu: {
    heroTitle: "એક્સપર્ટ ટેક્સ અને ડિજિટલ સર્વિસીસ",
    tagline: "તમારી તમામ નાણાકીય અને કાનૂની જરૂરિયાતો માટે વન સ્ટોપ સોલ્યુશન",
    catalog: "ડિજિટલ પ્રોડક્ટ કેટલોગ",
    searchPlaceholder: "સેવાઓ શોધો...",
    supportBtn: "ત્વરિત સપોર્ટ મેળવો",
    contactUs: "સંપર્ક કરો",
    enquiryForm: {
      title: "ઝડપી પૂછપરછ ફોર્મ",
      name: "તમારું પૂરું નામ",
      phone: "ફોન નંબર",
      service: "સેવા પસંદ કરો",
      message: "અમે તમને કેવી રીતે મદદ કરી શકીએ?",
      submit: "વોટ્સએપ પર મોકલો",
    },
    menu: { home: "હોમ", services: "સેવાઓ", catalog: "કેટલોગ", contact: "સંપર્ક" }
  }
};

type Language = "en" | "mr" | "hi" | "gu";

const categories = ["All", "Identity", "Business", "Financial", "Other"];

const features = [
  "Fast Processing",
  "Affordable Pricing",
  "100% Trusted Service",
  "Expert Consultation",
  "Customer Satisfaction",
  "Complete Digital Support",
];

const benefits = [
  {
    title: "Quick Approval",
    description: "Get your registrations done in minimum time with our optimized workflows.",
    icon: <Clock className="w-6 h-6" />,
  },
  {
    title: "Lowest Charges",
    description: "Highly competitive pricing models for all our professional services.",
    icon: <DollarSign className="w-6 h-6" />,
  },
  {
    title: "Expert Support",
    description: "Professional guidance from seasoned consultants at every single step.",
    icon: <ShieldCheck className="w-6 h-6" />,
  },
  {
    title: "All in One Service",
    description: "Multiple tax and digital services managed efficiently under one roof.",
    icon: <Building2 className="w-6 h-6" />,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const WHATSAPP_BASE = "https://wa.me/917410129655";
const PHONE_NUMBER = "7410129655";
const EMAIL = "experttaxndigitalservices@gmail.com";

const getWhatsAppMsg = (service: string) => {
  return encodeURIComponent(`Hi, I'm interested in ${service}. Please provide more details.`);
};

interface ServiceProps {
  name: { [key: string]: string };
  price: string;
  timeline: { [key: string]: string };
  category?: string;
  image?: string;
}

const ServiceCard: React.FC<{ service: ServiceProps; lang: Language }> = ({ service, lang }) => (
  <a 
    href={`${WHATSAPP_BASE}?text=${getWhatsAppMsg(service.name[lang])}`}
    target="_blank"
    rel="noopener noreferrer"
    className="bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col h-full"
  >
    <div className="relative h-40 overflow-hidden">
      <img 
        src={service.image || "https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?auto=format&fit=crop&q=80&w=400"} 
        alt={service.name[lang]} 
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      <div className="absolute top-3 left-3 flex gap-2">
        <span className="text-[9px] bg-white/90 backdrop-blur-md text-brand-900 px-2 py-1 rounded-lg font-black uppercase tracking-widest shadow-sm">₹{service.price}</span>
      </div>
    </div>
    
    <div className="p-6 flex flex-col flex-grow">
      <p className="text-lg font-extrabold text-brand-900 leading-tight mb-3 group-hover:text-accent transition-colors min-h-[48px]">{service.name[lang]}</p>
      
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-4 h-4 text-slate-400" />
        <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{service.timeline[lang]}</span>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
        <span className="text-xs font-black text-brand-900/40 uppercase tracking-widest group-hover:text-brand-900 transition-colors">Apply Now</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-900/5 group-hover:bg-brand-900 group-hover:text-white transition-all transform group-hover:translate-x-1">
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  </a>
);

const faqData = [
  {
    q: "How long does GST registration take in Boisar?",
    a: "With our expert team, the initial application is done the same day. The government approval usually takes 3-7 working days."
  },
  {
    q: "Do you provide FSSAI food licenses for restaurants in Palghar?",
    a: "Yes, we handle end-to-end FSSAI registration and licensing for restaurants, retailers, and home kitchens in the Palghar region."
  },
  {
    q: "What documents are needed for MSME registration?",
    a: "Generally, you need your Aadhaar card linked with a mobile number and basic business details. We can process it the same day."
  }
];

const blogData = [
  {
    title: "GST Benefits for Small Businesses in Boisar",
    excerpt: "Learn how getting a GST number can help your business grow and reach more customers...",
    category: "GST & Tax",
    date: "May 5, 2026"
  },
  {
    title: "FSSAI Compliance for Home Kitchens & Restaurants",
    excerpt: "Starting a food business? Here's why FSSAI is mandatory and how to get it easily...",
    category: "Licenses",
    date: "April 28, 2026"
  },
  {
    title: "Top Loan Schemes for MSMEs in 2026",
    excerpt: "Explore local and government schemes available for businesses in the Palghar industrial belt...",
    category: "Loans",
    date: "April 15, 2026"
  }
];

export default function App() {
  const WHATSAPP_LINK = WHATSAPP_BASE;
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [language, setLanguage] = React.useState<Language>("en");
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u?.email === "experttaxndigitalservices@gmail.com") {
        fetchLeads().then(data => setLeads(data || []));
      }
    });

    const getBlogPosts = async () => {
      const posts = await fetchBlogPosts();
      if (posts && posts.length > 0) {
        setBlogPosts(posts);
      } else {
        // Fallback to static data if Firestore is empty for now
        setBlogPosts(blogData);
      }
    };
    getBlogPosts();

    return () => unsubscribe();
  }, []);

  const t = langContent[language];

  const filteredServices = allServices.filter(service => {
    const matchesSearch = service.name[language].toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col p-4 md:p-8 max-w-[1240px] mx-auto selection:bg-brand-900 selection:text-white">
      <Helmet>
        <title>{selectedPost ? `${selectedPost.title} | Expert Tax & Digital Services` : "Expert Tax & Digital Services | GST Registration in Boisar & Palghar"}</title>
        <meta 
          name="description" 
          content={selectedPost ? selectedPost.excerpt : "Expert Tax & Digital Services: Your trusted Tax Consultant in Boisar. GST Registration, FSSAI License in Palghar, MSME Registration, Income Tax Filing, and Loan services."} 
        />
        {selectedPost && (
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              "headline": selectedPost.title,
              "description": selectedPost.excerpt,
              "author": {
                "@type": "Person",
                "name": selectedPost.author || "Expert Tax Team"
              },
              "datePublished": selectedPost.createdAt?.toDate ? selectedPost.createdAt.toDate().toISOString() : new Date().toISOString(),
              "image": selectedPost.image || `https://picsum.photos/seed/${selectedPost.title}/600/400`
            })}
          </script>
        )}
      </Helmet>
      {/* Floating WhatsApp */}
      <motion.a 
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float group bg-emerald-500 text-white shadow-emerald-500/30"
        aria-label="Chat on WhatsApp"
        animate={{ 
          y: [0, -5, 0],
          boxShadow: [
            "0 10px 15px -3px rgba(16, 185, 129, 0.2)",
            "0 20px 25px -5px rgba(16, 185, 129, 0.4)",
            "0 10px 15px -3px rgba(16, 185, 129, 0.2)"
          ]
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative">
          <Phone className="w-5 h-5 fill-current" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping" />
        </div>
        <div className="flex flex-col items-start leading-none">
          <span className="text-[8px] font-black uppercase tracking-[0.2em] opacity-80">Online Assist</span>
          <span className="text-sm font-black uppercase tracking-wider">Get Expert Advice</span>
        </div>
      </motion.a>

      {/* Bento Header */}
      <header className="mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-50">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg shadow-brand-900/5 group overflow-hidden border border-slate-100 p-2">
            <Logo className="w-full h-full" />
          </div>
          <div>
            <h1 className="font-display text-2xl md:text-3xl lg:text-4xl font-black tracking-tight text-brand-900 uppercase leading-none">
              EXPERT TAX <br/><span className="text-emerald-600 text-lg md:text-xl lg:text-2xl">AND DIGITAL SERVICES</span>
            </h1>
            <p className="text-xs md:text-sm font-bold uppercase tracking-widest text-slate-500 mt-2 max-w-[250px]">{t.tagline}</p>
          </div>
        </div>
        
        {/* Navigation & Language Switcher */}
        <div className="flex flex-row items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          {/* Menu for Desktop */}
          <nav className="hidden lg:flex items-center gap-8 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            <a href="#" className="hover:text-brand-900 transition-colors">{t.menu.home}</a>
            <a href="#services" className="hover:text-brand-900 transition-colors">{t.menu.services}</a>
            <a href="#catalog" className="hover:text-brand-900 transition-colors">{t.menu.catalog}</a>
            <a href="#contact" className="hover:text-brand-900 transition-colors">{t.menu.contact}</a>
          </nav>

          <div className="flex items-center gap-3">
            {/* Language Dropdown */}
            <div className="hidden sm:flex bg-white border border-slate-200 rounded-2xl p-1 shadow-sm">
              {(["en", "mr", "hi", "gu"] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all ${
                    language === l ? "bg-brand-900 text-white shadow-md" : "text-slate-400 hover:text-brand-900"
                  }`}
                >
                  {l === "en" ? "EN" : l === "mr" ? "मराठी" : l === "hi" ? "हिंदी" : "ગુજરાતી"}
                </button>
              ))}
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="lg:hidden p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              <Menu className="h-5 w-5 text-brand-900" />
            </button>
          </div>

          <a 
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-[10px] font-bold text-white transition-all hover:bg-emerald-600 shadow-md shadow-whatsapp/20 w-full md:w-auto justify-center uppercase tracking-widest"
          >
            <ExternalLink className="h-4 w-4" />
            {t.supportBtn}
          </a>
        </div>
      </header>

      {/* Main Bento Grid */}
      <main className="grid flex-grow grid-cols-1 md:grid-cols-4 md:grid-rows-3 gap-6">
        
        {/* Large Feature Card: GST & Business Compliance */}
        <motion.a 
          href={`${WHATSAPP_LINK}&text=${getWhatsAppMsg("GST & Business Services")}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bento-card md:col-span-2 md:row-span-2 p-8 flex flex-col justify-between group"
        >
          <div>
            <div className="h-14 w-14 rounded-2xl bg-orange-50 flex items-center justify-center text-accent mb-8 group-hover:scale-110 transition-transform">
              <Building2 className="h-7 w-7" />
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-900 mb-6">GST & Business</h2>
            <p className="text-slate-600 leading-relaxed text-lg md:text-xl">
              GST Registration, Filing, ITR, Company & MSME Udyam Registration. We manage your end-to-end legal and tax compliance.
            </p>
            
            <div className="mt-10 grid grid-cols-2 gap-6">
              <div className="flex items-center gap-3 text-base md:text-lg font-semibold text-emerald-600">
                <CheckCircle2 className="h-6 w-6" /> GST ₹1500
              </div>
              <div className="flex items-center gap-3 text-base md:text-lg font-semibold text-emerald-600">
                <CheckCircle2 className="h-6 w-6" /> ITR Filing
              </div>
              <div className="flex items-center gap-3 text-base md:text-lg font-semibold text-emerald-600">
                <CheckCircle2 className="h-6 w-6" /> Company Reg.
              </div>
              <div className="flex items-center gap-3 text-base md:text-lg font-semibold text-emerald-600">
                <CheckCircle2 className="h-6 w-6" /> Udyam ₹500
              </div>
            </div>
          </div>
          <div className="mt-10 w-full rounded-2xl bg-brand-900 py-6 font-bold text-lg text-white text-center group-hover:bg-brand-800 transition-colors shadow-lg shadow-brand-900/10 uppercase tracking-widest">
            Start Business Setup
          </div>
        </motion.a>

        {/* Medium Card: Food License (FSSAI) */}
        <motion.a 
          href={`${WHATSAPP_LINK}&text=${getWhatsAppMsg("Food License (FSSAI)")}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bento-card bg-brand-900 p-8 text-white flex flex-col justify-between group overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Utensils className="w-20 h-20 rotate-12" />
          </div>
          <div className="relative z-10">
            <h3 className="font-display text-3xl font-bold mb-4">FSSAI License</h3>
            <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-60 mb-6">Food & Safety Registration</p>
            <p className="text-base md:text-lg opacity-80 leading-relaxed mb-6">
              Mandatory license for restaurants, retailers, and cloud kitchens. Approval: ₹1500
            </p>
            <span className="inline-block bg-accent px-4 py-2 rounded-full text-xs font-black uppercase shadow-lg">Same Day Delivery</span>
          </div>
          <div className="mt-6 relative z-10">
            <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
              <div className="h-full w-4/5 bg-accent rounded-full" />
            </div>
            <p className="mt-2 text-[10px] font-bold opacity-60 uppercase">100% Guaranteed Approval</p>
          </div>
        </motion.a>

        {/* Compact Card: PAN & Aadhaar */}
        <motion.a 
          href={`${WHATSAPP_LINK}&text=${getWhatsAppMsg("PAN & Aadhaar Services")}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bento-card p-8 flex flex-col justify-between hover:bg-slate-50 transition-colors group"
        >
          <div>
            <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-100 transition-colors">
              <Fingerprint className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl font-bold text-brand-900">Identity Docs</h3>
            <p className="mt-4 text-base md:text-lg text-slate-500 leading-relaxed">
              PAN (₹350 / 3 Days), Aadhaar Update (₹300) & Voter ID assistance.
            </p>
          </div>
          <div className="mt-4 flex items-center text-xs font-bold text-brand-900 cursor-pointer">
            Update Documents <ChevronRight className="ml-1 w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </div>
        </motion.a>

        {/* Wide Card: Loans & Insurance */}
        <motion.a 
          href={`${WHATSAPP_LINK}&text=${getWhatsAppMsg("Loans & Insurance Consultation")}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bento-card md:col-span-2 bg-orange-50/50 p-8 flex flex-col md:flex-row items-center justify-between group cursor-pointer hover:bg-orange-50 transition-colors"
        >
          <div className="flex gap-6 items-center">
            <div className="h-20 w-20 bg-white rounded-3xl items-center justify-center flex text-accent shadow-sm border border-orange-100 shrink-0 group-hover:shadow-md transition-shadow">
              <HandCoins className="h-10 w-10" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-brand-900">Loans & Insurance</h3>
              <p className="text-slate-600 text-sm mt-1 max-w-xs">
                Business & Home Loans at best rates. Life & Health Insurance with expert planning.
              </p>
            </div>
          </div>
          <button className="hidden md:flex h-14 w-14 rounded-full border-2 border-orange-200 items-center justify-center text-accent group-hover:bg-accent group-hover:text-white group-hover:border-accent transition-all duration-300">
            <ChevronRight className="h-6 w-6" />
          </button>
        </motion.a>

        {/* Small Card: Travel & DL */}
        <motion.a 
          href={`${WHATSAPP_LINK}&text=${getWhatsAppMsg("Passport & DL Services")}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bento-card p-8 flex flex-col items-center justify-center text-center text-brand-900 gap-2 group hover:bg-slate-50 transition-colors"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Travel</span>
          <div className="text-4xl group-hover:scale-110 transition-transform text-slate-700">
            <Globe className="w-8 h-8" />
          </div>
          <h3 className="font-display text-xl font-bold">Passport & DL</h3>
          <p className="text-xs font-black bg-brand-900/5 px-3 py-1 rounded-full mt-2">₹3000 | 10 Days</p>
        </motion.a>

        {/* More Services Section */}
        <motion.a 
          href={`${WHATSAPP_LINK}&text=${getWhatsAppMsg("Documentation Support Services")}`}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bento-card p-8 bg-slate-900 text-white flex flex-col justify-center group"
        >
          <h3 className="font-display text-lg font-bold mb-4">Documentation Support</h3>
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-xs opacity-70">
              <CheckCircle2 className="w-3 h-3 text-accent" /> Senior Citizen Card
            </div>
            <div className="flex items-center gap-2 text-xs opacity-70">
              <CheckCircle2 className="w-3 h-3 text-accent" /> Income Certificate
            </div>
            <div className="flex items-center gap-2 text-xs opacity-70">
              <CheckCircle2 className="w-3 h-3 text-accent" /> PCC Support
            </div>
          </div>
          <p className="text-[10px] font-bold text-accent uppercase tracking-widest group-hover:underline">View All & Chat Now</p>
        </motion.a>

      </main>

      {/* Product Digital Catalog Section */}
      <section className="mt-16 mb-20" id="catalog">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="max-w-xl">
            <h2 className="font-display text-4xl text-brand-900 mb-4 tracking-tight uppercase">{t.catalog}</h2>
            <p className="text-slate-500 font-medium leading-relaxed">
              Explore our full range of financial and legal documentation services. Instant processing, transparent pricing, and expert support.
            </p>
          </div>
          
          <div className="relative group min-w-[320px]">
            <input 
              type="text" 
              placeholder={t.searchPlaceholder} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-3xl py-5 px-12 text-lg focus:outline-none focus:border-brand-900 transition-colors shadow-sm"
            />
            <FileText className="absolute left-4.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-900 transition-colors" />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-3 mb-10 items-center bg-slate-100/50 p-2 rounded-2xl w-fit">
          {categories.map((cat) => (
            <motion.button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`relative px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 uppercase tracking-widest ${
                selectedCategory === cat 
                ? "text-white" 
                : "text-slate-500 hover:text-brand-900"
              }`}
            >
              {selectedCategory === cat && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-brand-900 rounded-xl shadow-md"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10">{cat}</span>
            </motion.button>
          ))}
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <ServiceCard key={service.name[language]} service={service} lang={language} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
              <p className="text-slate-500 font-bold">No services found matching your search.</p>
            </div>
          )}
        </div>
      </section>

      {/* Quick Enquiry Form Section */}
      <section className="bg-brand-900 rounded-[3rem] p-8 md:p-16 mb-20 text-white relative overflow-hidden" id="contact">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-white opacity-5 skew-x-12 translate-x-1/2" />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
          <div>
            <h2 className="font-display text-4xl font-bold mb-6">{t.enquiryForm.title}</h2>
            <p className="text-slate-300 mb-8 max-w-md leading-relaxed">
              Have questions about tax filings or company registrations? Fill out this direct enquiry form and start a chat with our expert team immediately.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-black tracking-widest opacity-40">Call Us</p>
                  <p className="font-bold">+91 {PHONE_NUMBER}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-black tracking-widest opacity-40">Email Us</p>
                  <p className="font-bold">{EMAIL}</p>
                </div>
              </div>
            </div>
          </div>

          <form 
            onSubmit={async (e) => {
              e.preventDefault();
              setIsSubmitting(true);
              const formData = new FormData(e.currentTarget);
              const name = formData.get("name") as string;
              const mobile = formData.get("mobile") as string;
              const service = formData.get("service") as string;
              const message = formData.get("message") as string;

              try {
                // Save to Firebase
                await submitLead({ name, mobile, service, message });
                
                // Also open WhatsApp as requested for direct engagement
                const wpMsg = encodeURIComponent(`Hello! My name is ${name}.\nInterest: ${service}\nMessage: ${message}`);
                window.open(`${WHATSAPP_BASE}?text=${wpMsg}`, "_blank");
                
                alert("Enquiry sent successfully!");
                (e.target as HTMLFormElement).reset();
              } catch (error) {
                console.error("Submission failed", error);
                alert("Failed to send enquiry. Please try again.");
              } finally {
                setIsSubmitting(false);
              }
            }}
            className="bg-white/5 backdrop-blur-sm p-8 rounded-3xl border border-white/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-3">{t.enquiryForm.name}</label>
                <input required name="name" type="text" className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-lg placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-3">{t.enquiryForm.phone}</label>
                <input required name="mobile" type="tel" className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-lg placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-3">{t.enquiryForm.service}</label>
                <select name="service" className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:border-accent transition-colors appearance-none">
                  {allServices.map(s => <option key={s.name.en} value={s.name[language]} className="text-brand-900">{s.name[language]}</option>)}
                </select>
              </div>
            </div>
            <div className="mb-10">
              <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-3">{t.enquiryForm.message}</label>
              <textarea name="message" rows={4} className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-lg placeholder:text-white/20 focus:outline-none focus:border-accent transition-colors"></textarea>
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-accent hover:bg-orange-600 text-brand-900 font-extrabold py-5 rounded-2xl transition-all shadow-xl hover:shadow-orange-500/20 uppercase tracking-widest text-sm disabled:opacity-50"
            >
              {isSubmitting ? "Processing..." : t.enquiryForm.submit}
            </button>
          </form>
        </div>
      </section>

      {/* Blog Section */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="font-display text-4xl text-brand-900 mb-4 tracking-tight uppercase">Latest Insights • नवीन घडामोडी</h2>
            <p className="text-slate-500 font-medium">Expert advice on GST, Tax, and Business compliance in Boisar & Palghar.</p>
          </div>
          <button className="hidden md:block text-brand-900 font-black uppercase tracking-widest text-[10px] hover:underline">View All Articles</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogPosts.map((post) => (
            <div 
              key={post.title} 
              onClick={() => setSelectedPost(post)}
              className="bento-card p-2 group cursor-pointer hover:border-brand-900/20 transition-all"
            >
              <div className="h-48 rounded-2xl bg-slate-100 overflow-hidden mb-4">
                <img 
                  src={post.image || `https://picsum.photos/seed/${post.title}/600/400`} 
                  alt={post.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{post.category}</span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString() : post.date || 'May 2026'}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-brand-900 mb-3 group-hover:text-emerald-600 transition-colors leading-tight">{post.title}</h3>
                <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">{post.excerpt}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mb-20 bg-slate-50 rounded-[3rem] p-8 md:p-16 border border-slate-200">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl text-brand-900 mb-4 tracking-tight uppercase">Frequently Asked Questions • सामान्य प्रश्न</h2>
            <p className="text-slate-500 font-medium">Everything you need to know about our services in Boisar & Palghar.</p>
          </div>
          <div className="space-y-4">
            {faqData.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h4 className="font-bold text-brand-900 mb-3 flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  {faq.q}
                </h4>
                <p className="text-slate-600 leading-relaxed text-sm md:text-base pl-5 border-l-2 border-slate-100 italic">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us & Benefits (Secondary Bento Row) */}
      <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="md:col-span-2 bento-card p-10 flex flex-col lg:flex-row gap-8 items-center bg-white border-brand-900/5">
          <div className="lg:w-1/2">
            <h2 className="text-3xl font-display text-brand-900 mb-6">Why Hundreds Choose Us</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-base text-slate-700 font-medium group">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    whileHover={{ scale: 1.3, rotate: 10 }}
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </motion.div>
                  {feature}
                </div>
              ))}
            </div>
          </div>
          <div className="lg:w-1/2 rounded-2xl overflow-hidden shadow-inner bg-slate-50 border border-slate-100">
             <img 
                src="https://picsum.photos/seed/taxpro/600/400" 
                alt="Expert Support" 
                className="w-full h-auto mix-blend-multiply opacity-80"
                referrerPolicy="no-referrer"
             />
          </div>
        </div>

        <div className="bento-card p-8 bg-brand-800 text-white flex flex-col justify-center">
          <h3 className="text-xl font-display mb-6">Partner Perks</h3>
          <ul className="space-y-4">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="flex items-start gap-3 group">
                <motion.div 
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-1 transition-transform group-hover:scale-125"
                >
                  {benefit.icon}
                </motion.div>
                <div>
                  <p className="font-bold text-sm">{benefit.title}</p>
                  <p className="text-xs opacity-60">{benefit.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto pt-8 pb-4 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center text-[10px] font-extrabold uppercase tracking-[0.3em] text-slate-400 gap-6">
        <div className="text-center md:text-left">
          <p>© 2026 EXPERT TAX AND DIGITAL SERVICES — BOISAR REGION</p>
          <button 
            onClick={async () => {
              if (user) {
                setIsAdminView(!isAdminView);
              } else {
                await signInWithGoogle();
              }
            }}
            className="mt-2 hover:text-brand-900 transition-colors"
          >
            {user ? (isAdminView ? "Exit Admin Dashboard" : "Admin Dashboard") : "Admin Login"}
          </button>
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> ISO CERTIFIED</span>
          <span className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> TRUSTED CONSULTANT</span>
          <span className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> 100% SECURE</span>
        </div>
      </footer>

      {/* Right Side Slide Menu (Drawer) */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-brand-900/40 backdrop-blur-sm z-[2000]"
            />
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[300px] bg-white z-[2001] shadow-2xl p-8 flex flex-col"
            >
              <div className="flex items-center justify-between mb-12">
                <Logo className="w-10 h-10" />
                <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                  <CloseIcon className="w-6 h-6 text-brand-900" />
                </button>
              </div>

              <div className="flex flex-col gap-8 text-sm font-black uppercase tracking-[0.2em] text-brand-900">
                <a href="#" onClick={() => setIsMenuOpen(false)} className="hover:text-emerald-600 transition-colors">{t.menu.home}</a>
                <a href="#services" onClick={() => setIsMenuOpen(false)} className="hover:text-emerald-600 transition-colors">{t.menu.services}</a>
                <a href="#catalog" onClick={() => setIsMenuOpen(false)} className="hover:text-emerald-600 transition-colors">{t.menu.catalog}</a>
                <a href="#contact" onClick={() => setIsMenuOpen(false)} className="hover:text-emerald-600 transition-colors">{t.menu.contact}</a>
              </div>

              <div className="mt-auto space-y-6">
                <div className="flex flex-col gap-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Select Language</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["en", "mr", "hi", "gu"] as Language[]).map((l) => (
                      <button
                        key={l}
                        onClick={() => {
                          setLanguage(l);
                          setIsMenuOpen(false);
                        }}
                        className={`px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                          language === l ? "bg-brand-900 text-white" : "bg-slate-50 text-slate-900"
                        }`}
                      >
                        {l === "en" ? "English" : l === "mr" ? "मराठी" : l === "hi" ? "हिंदी" : "ગુજરાતી"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AIChatbot />

      {/* Blog Post Detail View */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[4000] bg-brand-900/40 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedPost(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-64 md:h-80 shrink-0">
                <img 
                  src={selectedPost.image || `https://picsum.photos/seed/${selectedPost.title}/1200/600`}
                  alt={selectedPost.title}
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => setSelectedPost(null)}
                  className="absolute top-6 right-6 h-12 w-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-brand-900 transition-all shadow-lg"
                >
                  <CloseIcon className="w-6 h-6" />
                </button>
              </div>
              <div className="p-8 md:p-12 overflow-y-auto">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">{selectedPost.category}</span>
                  <span className="text-xs font-bold text-slate-400">
                    {selectedPost.createdAt?.toDate ? selectedPost.createdAt.toDate().toLocaleDateString() : selectedPost.date || 'May 2026'}
                  </span>
                </div>
                <h2 className="font-display text-3xl md:text-5xl text-brand-900 mb-8 tracking-tight">{selectedPost.title}</h2>
                <div className="prose prose-slate max-w-none prose-lg">
                  <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">
                    {selectedPost.content || selectedPost.excerpt + "\n\nThis is a detailed insight into our services. For more personalized consultation, please visit our Boisar office or contact us via WhatsApp."}
                  </p>
                </div>
                <div className="mt-12 pt-8 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-brand-900">ET</div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-brand-900">Expert Tax Team</p>
                      <p className="text-[10px] font-bold text-slate-400">Professional Consultant</p>
                    </div>
                  </div>
                  <a 
                    href={`${WHATSAPP_LINK}&text=${encodeURIComponent(`I read your article "${selectedPost.title}" and wanted to enquire more.`)}`}
                    className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-emerald-600 transition-all"
                  >
                    Consult Expert
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Leads View Modal */}
      <AnimatePresence>
        {isAdminView && user?.email === "experttaxndigitalservices@gmail.com" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-[3000] bg-white flex flex-col p-8 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-12 max-w-[1240px] mx-auto w-full">
              <div>
                <h1 className="text-3xl font-display text-brand-900 uppercase">Leads Dashboard</h1>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Manage current enquiries</p>
              </div>
              <button 
                onClick={() => setIsAdminView(false)}
                className="bg-brand-900 text-white px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px]"
              >
                Close Dashboard
              </button>
            </div>

            <div className="max-w-[1240px] mx-auto w-full">
              <div className="bg-slate-50 rounded-[2rem] border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Date</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Name</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Contact</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Service</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead, i) => (
                      <tr key={i} className="border-b border-slate-100 hover:bg-white transition-colors">
                        <td className="px-6 py-4 text-xs font-medium text-slate-500">
                          {lead.createdAt?.toDate ? lead.createdAt.toDate().toLocaleDateString() : 'Just now'}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-brand-900">{lead.name}</td>
                        <td className="px-6 py-4 text-sm font-bold text-emerald-600">{lead.mobile}</td>
                        <td className="px-6 py-4 text-sm font-bold text-brand-900">
                          <span className="bg-brand-900/5 px-3 py-1 rounded-full">{lead.service}</span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">{lead.message}</td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-bold">No leads found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
