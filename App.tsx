import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { translations } from './translations';

// Helper component to scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

type Lang = 'lv' | 'en';
type View = 'home' | 'about' | 'gallery' | 'agency' | 'forwarding' | 'customs' | 'quality';

// Map component using Leaflet
const ContactMap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);

  useEffect(() => {
    if (mapRef.current && !leafletMap.current) {
      // @ts-ignore - Leaflet is loaded via script tag in index.html
      const L = window.L;
      if (!L) return;

      const position: [number, number] = [56.93636, 24.07238];

      leafletMap.current = L.map(mapRef.current, {
        center: position,
        zoom: 15,
        minZoom: 13,
        maxZoom: 18,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap'
      }).addTo(leafletMap.current);

      const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #f15a24; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      L.marker(position, { icon: customIcon }).addTo(leafletMap.current);
    }

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  return (
    <div className="w-full h-full relative group">
      <div ref={mapRef} className="w-full h-full grayscale hover:grayscale-0 transition-all duration-700" />
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm px-3 py-1 text-[9px] font-black uppercase tracking-widest border border-slate-200 shadow-sm pointer-events-none">
        Nometņu iela 40, Rīga
      </div>
    </div>
  );
};

const RunningNumber: React.FC<{ end: number, suffix?: string }> = ({ end, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef<HTMLSpanElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (countRef.current) observer.observe(countRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let start = 0;
    const duration = 2000;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, end]);

  return <span ref={countRef}>{count}{suffix}</span>;
};

const Lightbox: React.FC<{ imageUrl: string, onClose: () => void }> = ({ imageUrl, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-[100] bg-accent/95 flex items-center justify-center p-6 cursor-pointer"
      onClick={onClose}
    >
      <button
        className="absolute top-10 right-10 text-white text-4xl font-light hover:text-accent transition-colors"
        onClick={onClose}
      >
        ×
      </button>
      <img
        src={imageUrl}
        className="max-w-full max-h-full shadow-2xl animate-fadeIn scale-95 hover:scale-100 transition-transform duration-500"
        alt="Enlarged operation"
      />
    </div>
  );
};

const SubpageContactForm: React.FC<{ title: string, lang: Lang }> = ({ title, lang }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const t = translations[lang];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 8000);
    }, 1500);
  };

  return (
    <section className="py-24 bg-slate-50 border-t border-slate-200">
      <div className="max-w-[1000px] mx-auto px-6">
        <div className="bg-white p-12 md:p-16 border border-slate-100 shadow-xl">
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-widest text-slate-900 mb-12 text-center">{title}</h2>
          {isSubmitted ? (
            <div className="text-center py-16 animate-fadeIn">
              <h3 className="text-3xl font-black mb-4 uppercase text-slate-900">{lang === 'lv' ? 'Ziņojums Nosūtīts!' : 'Message Sent!'}</h3>
              <p className="text-slate-500 font-medium max-w-sm mx-auto">{lang === 'lv' ? 'Paldies par interesi. Mūsu loģistikas eksperti sazināsies ar Jums tuvākajā laikā.' : 'Thank you for your interest. Our logistics experts will contact you shortly.'}</p>
              <button onClick={() => setIsSubmitted(false)} className="mt-10 px-10 py-4 bg-accent text-white text-xs font-black uppercase tracking-widest hover:bg-accent transition-all">{lang === 'lv' ? 'SŪTĪT VĒLREIZ' : 'SEND AGAIN'}</button>
            </div>
          ) : (
            <form className="space-y-10" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-10">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.name}</label>
                  <input required type="text" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder={lang === 'lv' ? "Vārds, Uzvārds" : "Full Name"} />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.phone}</label>
                  <input required type="tel" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder="+371 ..." />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-10">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.email}</label>
                  <input required type="email" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder="e-pasts@uznemums.lv" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.company}</label>
                  <input required type="text" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder={lang === 'lv' ? "Uzņēmums" : "Company"} />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.message}</label>
                <textarea required rows={5} className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800 resize-none" placeholder={lang === 'lv' ? "Aprakstiet savas vajadzības..." : "Describe your needs..."}></textarea>
              </div>
              <div className="text-center">
                <button disabled={isSubmitting} className="px-16 py-6 bg-accent text-white text-[11px] font-black uppercase tracking-[0.4em] hover:bg-accent transition-all shadow-2xl shadow-accent/30 flex items-center justify-center gap-4 mx-auto disabled:opacity-50">
                  {isSubmitting ? (lang === 'lv' ? 'SŪTA...' : 'SENDING...') : t.contact.send}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

const AppContent: React.FC = () => {
  const [lang, setLang] = useState<Lang>('lv');
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const t = translations[lang];

  useEffect(() => {
    // Scroll handling for background styling
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle hash scrolling if navigating to homepage with hash
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 0);
      }
    }
  }, [location]);

  const toggleLang = () => {
    setLang(prev => prev === 'lv' ? 'en' : 'lv');
  };

  const navItems = [
    { label: t.nav.home, href: '/' },
    { label: t.nav.about, href: '/par-mums' },
    { label: t.nav.services, href: '/#services' },
    { label: t.nav.faq, href: '/#faq' },
    { label: t.nav.contact, href: '/#contact' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 8000);
    }, 1500);
  };

  const HomeView = () => (
    <>
      <section className="relative h-screen flex items-center justify-center bg-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero.jpg"
            className="w-full h-full object-cover grayscale animate-kenburns opacity-40"
            alt="Timber Logistics"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-white/95 via-white/70 to-slate-100/40" />
        </div>

        <div className="max-w-[1400px] mx-auto px-6 w-full relative z-10 text-center flex flex-col items-center pt-24">
          <div className="mb-10 px-8 py-2 border border-slate-200 text-slate-400 text-[11px] font-black uppercase tracking-[0.4em]">
            {t.hero.badge}
          </div>

          <div className="flex flex-col items-center mb-10 overflow-hidden">
            <h1 className="text-6xl md:text-[120px] font-black text-slate-900 leading-[0.8] uppercase tracking-tighter animate-typing1 whitespace-nowrap overflow-hidden pr-2">
              {lang === 'lv' ? 'LATVIJAS KOKU' : 'LATVIAN TIMBER'}
            </h1>
            <h1 className="text-6xl md:text-[120px] font-black text-slate-900 leading-[0.8] uppercase tracking-tighter animate-typing2 whitespace-nowrap overflow-hidden pr-2">
              {lang === 'lv' ? 'EKSPORTS' : 'EXPORT'}
            </h1>
          </div>

          <p className="text-slate-600 text-base md:text-xl font-medium max-w-3xl mb-16 leading-relaxed px-4 opacity-0 animate-fadeInUp delay-1000">
            {t.hero.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 opacity-0 animate-fadeInUp delay-1000">
            <a href="#services" className="px-16 py-6 bg-accent text-white text-[11px] font-black uppercase tracking-[0.4em] hover:bg-accenttransition-all shadow-xl shadow-accent/20">
              {lang === 'lv' ? 'PAKALPOJUMI' : 'SERVICES'}
            </a>
            <a href="#contact" className="px-16 py-6 border border-slate-200 text-slate-900 text-[11px] font-black uppercase tracking-[0.4em] hover:bg-slate-900 hover:text-white transition-all">
              {lang === 'lv' ? 'KONTAKTI' : 'CONTACT'}
            </a>
          </div>
        </div>
      </section>

      <section className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 shadow-xl">
            {t.stats.map((stat, idx) => (
              <div key={idx} className="bg-white p-12 flex flex-col items-center text-center group hover:bg-accent transition-all duration-500">
                <div className="h-24 flex items-center justify-center mb-4">
                  <h3 className="text-2xl font-black text-slate-900 group-hover:text-white transition-colors uppercase tracking-tighter">{stat.label}</h3>
                </div>
                <div className="h-16 flex items-start justify-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-white/70 transition-colors">{stat.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-32 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 select-none pointer-events-none">
          <span className="text-[25rem] font-black text-slate-50 leading-none">1995</span>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-32 items-stretch">
            <div className="lg:w-1/2 relative">
              <div className="relative h-[400px] md:h-[600px] overflow-hidden shadow-2xl">
                <img
                  src="/images/aboutus.jpg"
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000 transform hover:scale-105"
                  alt="Company Expertise"
                />
                <div className="absolute inset-0 bg-accent/10" />
              </div>
              <div className="absolute -bottom-10 -right-6 md:-right-12 bg-accent p-8 md:p-12 text-white shadow-2xl max-w-[300px] hidden md:block">
                <span className="text-4xl font-black leading-none block mb-2">30+</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{lang === 'lv' ? 'Gadi tirgū ar nevainojamu reputāciju' : 'Years on the market with an impeccable reputation'}</span>
              </div>
            </div>

            <div className="lg:w-1/2 flex flex-col justify-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-1 bg-accent" />
                  <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{lang === 'lv' ? 'Mūsu Stāsts' : 'Our Story'}</span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-slate-900 mb-10 leading-[0.9]">
                  {t.about.title}
                </h2>
                <p className="text-slate-600 text-lg md:text-xl leading-relaxed font-medium mb-12">
                  {t.about.text}
                </p>

                <div className="grid sm:grid-cols-2 gap-10 border-t border-slate-100 pt-12">
                  <div className="space-y-4">
                    <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">{lang === 'lv' ? 'Mūsu Misija' : 'Our Mission'}</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">{lang === 'lv' ? 'Nodrošināt caurspīdīgu un precīzu loģistikas ķēdi, kurā katrs koksnes kubikmetrs ir uzskaitīts un drošībā.' : 'To provide a transparent and accurate logistics chain where every cubic meter of timber is accounted for and safe.'}</p>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">{lang === 'lv' ? 'Vīzija' : 'Vision'}</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">{lang === 'lv' ? 'Kļūt par pirmo izvēli koksnes eksportētājiem Baltijā, pateicoties digitalizācijai un kvalitātes standartiem.' : 'To become the first choice for timber exporters in the Baltics through digitalization and quality standards.'}</p>
                  </div>
                </div>

                <div className="mt-16">
                  <Link to="/par-mums" className="group flex items-center gap-2">
                    <span className="text-slate-900 font-black uppercase tracking-widest text-xs border-b border-transparent group-hover:border-accent group-hover:text-accent transition-all">
                      {lang === 'lv' ? 'UZZINĀT VAIRĀK' : 'DISCOVER MORE'}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl font-black uppercase tracking-widest text-slate-900">MŪSU <span className="text-accent">PAKALPOJUMI</span></h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-4" />
          </div>
          <div className="grid lg:grid-cols-2 gap-10">
            {t.services.items.map((service, idx) => (
              <div key={idx} className="flex flex-col md:flex-row bg-white border border-slate-100 shadow-sm overflow-hidden group hover:shadow-2xl hover:border-accent/20 transition-all duration-500">
                <div className="md:w-1/3 relative h-48 md:h-auto overflow-hidden shrink-0">
                  <img src={service.id === 'agency' ? '/images/fraktesana.jpg' : (service.id === 'quality' ? '/images/Uzmerisana@0.5x.jpg' : `https://images.unsplash.com/photo-${service.id === 'forwarding' ? '1586528116311-ad8dd3c8310d' : (service.id === 'customs' ? '1578575437130-527eed3abbec' : (service.id === 'quality' ? '1582213782179-e0d53f98f2ca' : '1586528116311-ad8dd3c8310d'))}?auto=format&fit=crop&q=80&w=500`)} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt={service.title} />
                  <div className="absolute inset-0 bg-accent/10 mix-blend-multiply opacity-30 group-hover:opacity-0 transition-opacity" />
                </div>
                <div className="p-10 flex flex-col justify-center">
                  <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 group-hover:text-accent transition-colors leading-tight mb-4">{service.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium">{service.desc}</p>
                  <button onClick={() => {
                    if (service.id === 'agency') navigate('/agentesana');
                    else if (service.id === 'forwarding') navigate('/ekspedicija');
                    else if (service.id === 'customs') navigate('/muita');
                    else if (service.id === 'quality') navigate('/kvalitate');
                  }} className="text-[11px] font-black uppercase tracking-[0.2em] text-accent border-b-2 border-accent pb-1 w-fit transition-all cursor-pointer hover:text-accent-dark hover:border-accent-dark">Skatīt vairāk</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-24 bg-accent text-white overflow-hidden border-t-4 border-accent">
        <div className="max-w-[1400px] mx-auto px-6 relative z-10 text-center">
          <h2 className="text-2xl font-black uppercase tracking-[0.4em] mb-16 text-white">MUMS <span className="text-white border-b-2 border-accent pb-1 px-2">UZTICAS!</span></h2>
          <div className="grid md:grid-cols-3 gap-16">
            <div className="flex flex-col items-center group">
              <span className="text-7xl font-black mb-4 tracking-tighter text-white"><RunningNumber end={250} /></span>
              <p className="text-white text-[11px] font-black uppercase tracking-[0.4em]">Globālie Partneri</p>
            </div>
            <div className="flex flex-col items-center group">
              <span className="text-7xl font-black mb-4 tracking-tighter text-white"><RunningNumber end={1000} suffix="+" /></span>
              <p className="text-white text-[11px] font-black uppercase tracking-[0.4em]">Apkalpoti reisi</p>
            </div>
            <div className="flex flex-col items-center group">
              <span className="text-7xl font-black mb-4 tracking-tighter text-white"><RunningNumber end={30} suffix="+" /></span>
              <p className="text-white text-[11px] font-black uppercase tracking-[0.4em]">Gadi Nozarē</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section - Currently Disabled */}
      {false && (
        <section className="py-32 bg-white relative overflow-hidden border-b border-slate-100">
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/4 select-none pointer-events-none opacity-[0.03]">
            <span className="text-[18rem] font-black text-slate-900 leading-none uppercase tracking-tighter">TRUST</span>
          </div>

          <div className="max-w-[1400px] mx-auto px-6 relative z-10">
            <div className="mb-20">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-1 bg-accent" />
                <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{lang === 'lv' ? 'Klientu Pieredze' : 'Client Experience'}</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900">{t.testimonials.title}</h2>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 bg-accent text-white p-12 md:p-20 relative overflow-hidden flex flex-col justify-between group shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 rounded-full translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform duration-1000" />
                <div className="relative z-10">
                  <span className="text-accent text-8xl font-black leading-none opacity-40 block mb-6">“</span>
                  <p className="text-2xl md:text-3xl font-light italic leading-relaxed mb-12">
                    {t.testimonials.items[0].text}
                  </p>
                </div>
                <div className="relative z-10 border-l-2 border-accent pl-8">
                  <h4 className="text-xl font-black uppercase tracking-tighter">{t.testimonials.items[0].author}</h4>
                  <p className="text-accent font-bold uppercase text-xs tracking-widest mt-1">{t.testimonials.items[0].company}</p>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-8">
                <div className="bg-slate-50 border-l-4 border-slate-200 p-10 hover:border-accent transition-all duration-500 shadow-lg">
                  <p className="text-slate-600 font-medium italic mb-8 leading-relaxed">
                    "{t.testimonials.items[1].text}"
                  </p>
                  <div className="flex flex-col leading-tight">
                    <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">{t.testimonials.items[1].author}</h4>
                    <p className="text-slate-400 font-bold uppercase text-[9px] tracking-widest mt-1">{t.testimonials.items[1].company}</p>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 p-10 lg:ml-12 relative shadow-xl hover:shadow-2xl transition-all duration-500">
                  <div className="absolute -top-4 -right-4 w-12 h-12 bg-accent flex items-center justify-center text-white font-black text-2xl">”</div>
                  <p className="text-slate-600 font-medium italic mb-8 leading-relaxed">
                    "{t.testimonials.items[2].text}"
                  </p>
                  <div className="flex flex-col leading-tight">
                    <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">{t.testimonials.items[2].author}</h4>
                    <p className="text-accent font-bold uppercase text-[9px] tracking-widest mt-1">{t.testimonials.items[2].company}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black uppercase tracking-widest text-slate-900">{t.gallery.title}</h2>
            <p className="text-slate-500 font-medium uppercase text-xs tracking-[0.3em] mt-2">{t.gallery.subtitle}</p>
            <div className="w-24 h-1 bg-accent mx-auto mt-6" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "/images/hero.jpg",
              "/images/aboutus.jpg",
              "/images/fraktesana.jpg",
              "/images/Uzmerisana@0.5x.jpg",
              "/images/Gemini_Generated_Image_58c7gc58c7gc58c7@0.5x.jpg",
              "/images/agentesana.jpg",
              "/images/agentesana1.jpg",
              "/images/ekspedicija.jpg"
            ].map((img, i) => (
              <div
                key={i}
                className="h-64 overflow-hidden group cursor-zoom-in relative bg-slate-100"
                onClick={() => setSelectedImage(img)}
              >
                <img
                  src={img}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 transform group-hover:scale-110"
                  alt={`Operation ${i + 1}`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-[900px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black uppercase tracking-widest text-slate-900">{t.faq.title}</h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-4" />
          </div>
          <div className="space-y-4 mb-10">
            {t.faq.items.map((item, idx) => (
              <div key={idx} className={`bg-white border transition-all duration-300 ${activeFaq === idx ? 'border-accent shadow-md' : 'border-slate-200 hover:border-slate-300'}`}>
                <button onClick={() => setActiveFaq(activeFaq === idx ? null : idx)} className="w-full px-8 py-5 text-left flex justify-between items-center group">
                  <span className={`text-[13px] font-black uppercase tracking-widest transition-colors ${activeFaq === idx ? 'text-accent' : 'text-slate-700'}`}>{item.q}</span>
                  <span className={`text-xs font-black transition-all ${activeFaq === idx ? 'text-accent rotate-45' : 'text-slate-300'}`}>+</span>
                </button>
                <div className={`transition-all duration-500 overflow-hidden ${activeFaq === idx ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="px-8 pb-6 text-slate-500 text-sm leading-relaxed font-medium"><div className="pt-4 border-t border-slate-50">{item.a}</div></div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-8 py-10 px-10 bg-accent text-white rounded-sm shadow-xl mt-12 text-center sm:text-left">
            <div className="flex flex-col gap-2 flex-1">
              <div className="flex items-center gap-3 justify-center sm:justify-start">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
              </div>
              <h3 className="text-sm md:text-base font-bold text-white leading-relaxed">{t.faq.cta}</h3>
            </div>
            <a href="#contact" className="shrink-0 px-10 py-4 bg-white text-accent text-[10px] font-black uppercase tracking-[0.3em] hover:bg-slate-200 transition-all shadow-lg">
              {t.faq.cta_button}
            </a>
          </div>
        </div>
      </section>

      <section id="contact" className="py-24 bg-white border-t border-slate-100">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black uppercase tracking-widest text-slate-900"><span className="text-accent">SAZINIETIES</span> AR MUMS</h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-4" />
          </div>
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-7">
              <div className="bg-slate-50 p-12 md:p-16 border border-slate-100 shadow-xl relative overflow-hidden">
                {isSubmitted ? (
                  <div className="text-center py-16 animate-fadeIn">
                    <h3 className="text-3xl font-black mb-4 uppercase text-slate-900">{lang === 'lv' ? 'Ziņojums Nosūtīts!' : 'Message Sent!'}</h3>
                    <p className="text-slate-500 font-medium max-w-sm mx-auto">{lang === 'lv' ? 'Paldies par interesi. Mūsu loģistikas eksperti sazināsies ar Jums tuvākajā laikā.' : 'Thank you for your interest. Our logistics experts will contact you shortly.'}</p>
                    <button onClick={() => setIsSubmitted(false)} className="mt-10 px-10 py-4 bg-accent text-white text-xs font-black uppercase tracking-widest hover:bg-accent transition-all">{lang === 'lv' ? 'SŪTĪT VĒLREIZ' : 'SEND AGAIN'}</button>
                  </div>
                ) : (
                  <form className="space-y-10 relative z-10" onSubmit={handleSubmit}>
                    <div className="grid md:grid-cols-2 gap-10">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.name}</label>
                        <input required type="text" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder={lang === 'lv' ? "Vārds, Uzvārds" : "Full Name"} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.phone}</label>
                        <input required type="tel" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder="+371 ..." />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-10">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.email}</label>
                        <input required type="email" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder="e-pasts@uznemums.lv" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.company}</label>
                        <input required type="text" className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800" placeholder={lang === 'lv' ? "Uzņēmums" : "Company"} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{t.contact.message}</label>
                      <textarea required rows={5} className="w-full px-0 py-4 bg-transparent border-b-2 border-slate-200 focus:border-accent outline-none transition-all font-bold text-slate-800 resize-none" placeholder={lang === 'lv' ? "Aprakstiet savas vajadzības..." : "Describe your needs..."}></textarea>
                    </div>
                    <button disabled={isSubmitting} className="px-16 py-6 bg-accent text-white text-[11px] font-black uppercase tracking-[0.4em] hover:bg-accent transition-all shadow-2xl shadow-accent/30 flex items-center justify-center gap-4 disabled:opacity-50">{isSubmitting ? (lang === 'lv' ? 'SŪTA DATUS...' : 'SENDING DATA...') : t.contact.send}</button>
                  </form>
                )}
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-12">
              <div className="grid sm:grid-cols-2 gap-12">
                <div className="flex flex-col gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Adrese</span>
                  <p className="font-bold text-slate-800 text-sm leading-relaxed uppercase">Nometņu iela 40, Rīga<br />Latvija, LV-1012</p>
                </div>
                <div className="flex flex-col gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Telefons</span>
                  <p className="font-bold text-slate-800 text-sm leading-relaxed">+371 67619105<br />+371 20877737</p>
                </div>
              </div>
              <div className="flex-grow h-80 lg:h-auto border border-slate-200 rounded-sm relative overflow-hidden shadow-lg group bg-slate-100">
                <ContactMap />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );

  const AboutSubpage = () => (
    <div className="animate-fadeIn">
      <section className="relative h-[60vh] flex items-center bg-slate-50 overflow-hidden pt-24">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=1600" className="w-full h-full object-cover opacity-20 grayscale" alt="About Us" />
          <div className="absolute inset-0 bg-white/40" />
        </div>
        <div className="max-w-[1400px] mx-auto px-6 w-full relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-accent text-[11px] font-black uppercase tracking-widest mb-10 hover:text-accent transition-colors">← {t.nav.back}</Link>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight uppercase tracking-tighter mb-8">{t.aboutSubpage.hero.title}</h1>
          <p className="text-slate-600 text-lg md:text-2xl font-light max-w-4xl mx-auto border-l-2 border-slate-200 pl-6 text-left inline-block">{t.aboutSubpage.hero.subtitle}</p>
        </div>
      </section>

      <section className="py-32 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 select-none pointer-events-none opacity-[0.03]">
          <span className="text-[20rem] font-black text-slate-900 leading-none uppercase tracking-tighter">1995</span>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-32 items-stretch">
            <div className="lg:w-1/2 relative">
              <div className="relative h-[400px] md:h-[600px] overflow-hidden shadow-2xl">
                <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover grayscale" alt="Company Operations" />
                <div className="absolute inset-0 bg-accent/10" />
              </div>
              <div className="absolute -bottom-10 -right-6 md:-right-12 bg-accent p-8 md:p-12 text-white shadow-2xl max-w-[300px]">
                <span className="text-4xl font-black leading-none block mb-2">30+</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{lang === 'lv' ? 'Pieredzes gadi' : 'Years of Experience'}</span>
              </div>
            </div>

            <div className="lg:w-1/2 flex flex-col justify-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-1 bg-accent" />
                  <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{t.aboutSubpage.story.title}</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 mb-8 leading-tight">
                  {lang === 'lv' ? 'Latvijas Koku Eksports' : 'Latvian Timber Export'}
                </h2>
                <p className="text-slate-600 text-lg leading-relaxed font-medium mb-6">
                  {t.aboutSubpage.story.text1}
                </p>
                <p className="text-slate-600 text-lg leading-relaxed font-medium mb-12">
                  {t.aboutSubpage.story.text2}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-widest text-slate-900">{t.aboutSubpage.mission.title}</h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-6" />
          </div>
          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            <div className="bg-white p-12 shadow-xl border-t-8 border-accent">
              <h3 className="text-xl font-black uppercase tracking-widest text-accent mb-6">{t.aboutSubpage.mission.missionTitle}</h3>
              <p className="text-slate-600 leading-relaxed font-medium">{t.aboutSubpage.mission.missionText}</p>
            </div>
            <div className="bg-white p-12 shadow-xl border-t-8 border-accent">
              <h3 className="text-xl font-black uppercase tracking-widest text-accent mb-6">{t.aboutSubpage.mission.visionTitle}</h3>
              <p className="text-slate-600 leading-relaxed font-medium">{t.aboutSubpage.mission.visionText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-20">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="w-12 h-1 bg-accent" />
              <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{lang === 'lv' ? 'Vērtības' : 'Values'}</span>
              <div className="w-12 h-1 bg-accent" />
            </div>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-slate-900">{t.aboutSubpage.values.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {t.aboutSubpage.values.items.map((val: any, idx: number) => (
              <div key={idx} className="bg-slate-50 p-12 border border-slate-100 hover:border-accent transition-all group">
                <span className="text-accent font-black text-xs pt-1 block mb-6">0{idx + 1} //</span>
                <h4 className="text-xl font-black text-slate-900 uppercase tracking-widest mb-4 group-hover:text-accent transition-colors">{val.title}</h4>
                <p className="text-slate-500 font-medium leading-relaxed">{val.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-32 bg-slate-50 relative border-t border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/2">
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 mb-8">{t.aboutSubpage.team.title}</h2>
              <p className="text-slate-500 text-lg leading-relaxed font-medium">
                {t.aboutSubpage.team.text}
              </p>
            </div>
            <div className="lg:w-1/2 relative h-[400px] w-full">
              <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover grayscale opacity-50" alt="Team Work" />
              <div className="absolute inset-0 border-8 border-accent/20 m-6" />
            </div>
          </div>
        </div>
      </section>

      <SubpageContactForm title={lang === 'lv' ? "Sazināties ar mūsu komandu" : "Get in touch with our team"} lang={lang} />
    </div>
  );


  const AgencySubpage = () => (
    <div className="animate-fadeIn">
      <section className="relative h-[60vh] flex items-center bg-slate-50 overflow-hidden pt-24">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img src="/images/agentesana1.jpg" className="w-full h-full object-cover opacity-20 grayscale" alt="Agency" />
          <div className="absolute inset-0 bg-white/40" />
        </div>
        <div className="max-w-[1400px] mx-auto px-6 w-full relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-accent text-[11px] font-black uppercase tracking-widest mb-10 hover:text-accent transition-colors">← {t.nav.back}</Link>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight uppercase tracking-tighter mb-8">{t.agencySubpage.hero.title}</h1>
          <p className="text-slate-600 text-lg md:text-2xl font-light max-w-4xl mx-auto border-l-2 border-slate-200 pl-6 text-left inline-block">{t.agencySubpage.hero.subtitle}</p>
        </div>
      </section>

      <section className="py-32 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 select-none pointer-events-none opacity-[0.03]">
          <span className="text-[20rem] font-black text-slate-900 leading-none uppercase tracking-tighter">SHIPPING</span>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-32 items-stretch">
            <div className="lg:w-1/2 relative">
              <div className="relative h-[400px] md:h-[600px] overflow-hidden shadow-2xl">
                <img src="/images/agentesana.jpg" className="w-full h-full object-cover grayscale" alt="Ship Agency Operations" />
                <div className="absolute inset-0 bg-accent/10" />
              </div>
              <div className="absolute -bottom-10 -right-6 md:-right-12 bg-accent p-8 md:p-12 text-white shadow-2xl max-w-[300px]">
                <span className="text-4xl font-black leading-none block mb-2">24/7</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">{lang === 'lv' ? 'Operatīvais atbalsts kuģiem' : 'Vessel Attendance Support'}</span>
              </div>
            </div>

            <div className="lg:w-1/2 flex flex-col justify-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-1 bg-accent" />
                  <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{lang === 'lv' ? 'Mūsu Ekspertīze' : 'Our Expertise'}</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 mb-8 leading-tight">
                  {t.agencySubpage.agency.title}
                </h2>
                <p className="text-slate-600 text-lg leading-relaxed font-medium mb-12">
                  {t.agencySubpage.agency.desc}
                </p>

                <div className="space-y-6">
                  {t.agencySubpage.agency.list.map((item, idx) => (
                    <div key={idx} className="flex gap-6 group">
                      <span className="text-accent font-black text-xs pt-1">0{idx + 1}</span>
                      <div>
                        <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-1 group-hover:text-accent transition-colors">{item.title}</h4>
                        <p className="text-slate-500 text-sm">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 bg-slate-50 border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16 items-start">
            {/* Left: Why Us Card */}
            <div className="lg:col-span-5">
              <div className="bg-white p-10 md:p-16 border border-slate-200 shadow-sm relative">
                <div className="absolute top-0 left-0 w-2 h-full bg-accent" />
                <h3 className="text-2xl font-black uppercase tracking-tighter mb-12 text-slate-900 leading-tight">{t.agencySubpage.whyUs.title}</h3>
                <div className="space-y-12">
                  {t.agencySubpage.whyUs.items.map((item, idx) => (
                    <div key={idx} className="flex flex-col gap-3">
                      <span className="text-accent font-black uppercase text-[10px] tracking-widest">0{idx + 1} // {item.title}</span>
                      <p className="text-slate-500 text-sm leading-relaxed font-medium">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Routes & Description */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-1 bg-accent" />
                <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{lang === 'lv' ? 'Mūsu Maršruti' : 'Our Routes'}</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 mb-8 leading-tight">{t.agencySubpage.chartering.title}</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-12 font-medium">{t.agencySubpage.chartering.desc}</p>

              <div className="bg-white border border-slate-200 p-8 md:p-12 shadow-sm rounded-sm mb-12">
                <h3 className="text-accent text-xs font-black uppercase tracking-widest mb-10">{t.agencySubpage.chartering.routesTitle}</h3>
                <div className="grid gap-12">
                  {t.agencySubpage.chartering.routes.map((route, idx) => (
                    <div key={idx} className="flex flex-col border-b border-slate-100 pb-8 last:border-0 last:pb-0">
                      <span className="text-slate-900 font-black uppercase tracking-tighter text-2xl mb-2">{route.name}</span>
                      <span className="text-slate-500 text-sm font-medium leading-relaxed">{route.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>


      <SubpageContactForm title={lang === 'lv' ? "Pieprasīt aģentēšanas vai frakta piedāvājumu" : "Request Agency or Chartering Quote"} lang={lang} />
    </div>
  );

  const ForwardingSubpage = () => (
    <div className="animate-fadeIn">
      <section className="relative h-[60vh] flex items-center bg-slate-50 overflow-hidden pt-24">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1600" className="w-full h-full object-cover opacity-20 grayscale" alt="Forwarding" />
          <div className="absolute inset-0 bg-white/40" />
        </div>
        <div className="max-w-[1400px] mx-auto px-6 w-full relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-accent text-[11px] font-black uppercase tracking-widest mb-10 hover:text-accent transition-colors">← {t.nav.back}</Link>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight uppercase tracking-tighter mb-8">{t.forwardingSubpage.hero.title}</h1>
          <p className="text-slate-600 text-lg md:text-2xl font-light max-w-4xl mx-auto border-l-2 border-slate-200 pl-6 text-left inline-block">{t.forwardingSubpage.hero.subtitle}</p>
        </div>
      </section>

      <section className="py-32 bg-white relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/4 select-none pointer-events-none opacity-[0.03]">
          <span className="text-[20rem] font-black text-slate-900 leading-none uppercase tracking-tighter">LOGISTICS</span>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row-reverse gap-16 lg:gap-32 items-center">
            <div className="lg:w-1/2 relative">
              <div className="relative h-[400px] md:h-[500px] overflow-hidden shadow-2xl">
                <img src="/images/ekspedicija.jpg" className="w-full h-full object-cover grayscale" alt="Strategic Planning" />
                <div className="absolute inset-0 bg-accent/5" />
              </div>
              <div className="absolute -bottom-10 -left-6 md:-left-12 bg-white p-8 md:p-12 text-slate-900 shadow-2xl max-w-[300px] border border-slate-100">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent">{lang === 'lv' ? 'Mūsu prioritāte' : 'Our Priority'}</span>
                <span className="text-xl md:text-2xl font-black uppercase tracking-tighter mt-2 block">{lang === 'lv' ? 'Efektivitāte un precizitāte' : 'Efficiency and Precision'}</span>
              </div>
            </div>

            <div className="lg:w-1/2">
              <div className="max-w-xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-1 bg-accent" />
                  <span className="text-accent font-black uppercase tracking-[0.3em] text-[10px]">{lang === 'lv' ? 'Pakalpojuma būtība' : 'Core Service'}</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 mb-8 leading-tight">
                  {t.forwardingSubpage.core.title}
                </h2>
                <p className="text-slate-600 text-lg leading-relaxed font-medium mb-12">
                  {t.forwardingSubpage.core.desc}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {t.forwardingSubpage.core.competencies.map((comp, idx) => (
                    <div key={idx} className="flex flex-col gap-2">
                      <span className="text-accent font-black text-sm uppercase tracking-widest">0{idx + 1} //</span>
                      <h4 className="font-black text-slate-900 uppercase tracking-tighter">{comp.title}</h4>
                      <p className="text-slate-500 text-sm">{comp.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-slate-50 text-slate-900 relative border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter mb-10 border-l-4 border-accent pl-6 text-slate-900">{t.forwardingSubpage.specialization.title}</h2>
              <p className="text-slate-600 mb-10 font-medium text-lg">{t.forwardingSubpage.specialization.desc}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {t.forwardingSubpage.specialization.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 bg-white p-4 border border-slate-200 hover:border-accent transition-all group shadow-sm">
                    <span className="text-accent font-black">+</span>
                    <span className="font-bold text-sm uppercase tracking-wide text-slate-700 group-hover:text-slate-900">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter mb-10 border-l-4 border-accent pl-6 text-slate-900">{t.forwardingSubpage.value.title}</h2>
              <div className="space-y-6">
                {t.forwardingSubpage.value.list.map((item, idx) => (
                  <div key={idx} className="flex flex-col border-b border-slate-200 pb-6 group">
                    <span className="text-accent font-black uppercase tracking-[0.2em] text-[10px] mb-2">{item.title}</span>
                    <p className="text-slate-500 group-hover:text-slate-900 transition-colors font-medium">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-32 bg-white relative">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">{t.forwardingSubpage.workflow.title}</h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-6" />
          </div>

          <div className="grid md:grid-cols-4 gap-12">
            {t.forwardingSubpage.workflow.steps.map((step, idx) => (
              <div key={idx} className="relative group">
                <div className="text-[6rem] font-black text-slate-50 absolute -top-16 -left-4 group-hover:text-accent/10 transition-colors">0{idx + 1}</div>
                <div className="relative z-10 pt-12">
                  <h4 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4">{step.title}</h4>
                  <p className="text-slate-500 font-medium leading-relaxed">{step.text}</p>
                </div>
                {idx < 3 && <div className="hidden lg:block absolute top-1/2 -right-6 w-12 h-px bg-slate-200" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      <SubpageContactForm title={lang === 'lv' ? "Pieprasīt ekspedīcijas risinājumu" : "Request Forwarding Solution"} lang={lang} />
    </div>
  );

  const CustomsSubpage = () => (
    <div className="animate-fadeIn">
      <section className="relative h-[60vh] flex items-center bg-slate-50 overflow-hidden pt-24">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1600" className="w-full h-full object-cover opacity-20 grayscale" alt="Customs" />
          <div className="absolute inset-0 bg-white/40" />
        </div>
        <div className="max-w-[1400px] mx-auto px-6 w-full relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-accent text-[11px] font-black uppercase tracking-widest mb-10 hover:text-accent transition-colors">← {t.nav.back}</Link>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight uppercase tracking-tighter mb-8">{t.customsSubpage.hero.title}</h1>
          <p className="text-slate-600 text-lg md:text-2xl font-light max-w-4xl mx-auto border-l-2 border-slate-200 pl-6 text-left inline-block">{t.customsSubpage.hero.subtitle}</p>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-start">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-8 border-l-4 border-accent pl-6">{t.customsSubpage.brokerage.title}</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-12 font-medium">{t.customsSubpage.brokerage.desc}</p>
              <div className="grid sm:grid-cols-2 gap-8">
                {t.customsSubpage.brokerage.list.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-3">
                    <span className="text-accent font-black uppercase text-[10px] tracking-widest">0{idx + 1} //</span>
                    <h3 className="font-black uppercase text-sm text-slate-900">{item.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-slate-50 p-12 border border-slate-100 rounded-sm shadow-xl">
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-8 border-l-4 border-accent pl-6">{t.customsSubpage.port.title}</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-10 font-medium">{t.customsSubpage.port.desc}</p>
              <div className="space-y-6">
                {t.customsSubpage.port.list.map((item, idx) => (
                  <div key={idx} className="flex flex-col border-b border-slate-200 pb-4 group hover:border-accent transition-colors">
                    <span className="text-slate-900 font-black uppercase tracking-tighter text-xl group-hover:text-accent transition-colors">{item.title}</span>
                    <span className="text-slate-500 text-sm font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-slate-50 relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{t.customsSubpage.advantages.title}</h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-6" />
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {t.customsSubpage.advantages.list.map((item, idx) => (
              <div key={idx} className="flex flex-col p-10 bg-white border border-slate-100 group transition-all duration-500 shadow-sm hover:shadow-xl hover:-translate-y-1">
                <span className="text-accent font-black uppercase text-[10px] tracking-widest mb-4">0{idx + 1} //</span>
                <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4">{item.title}</h3>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      <SubpageContactForm title={lang === 'lv' ? "Pieprasīt muitas vai ostas risinājumu" : "Request Customs or Port Solution"} lang={lang} />
    </div>
  );

  const QualitySubpage = () => (
    <div className="animate-fadeIn">
      <section className="relative h-[60vh] flex items-center bg-slate-50 overflow-hidden pt-24">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img src="/images/Gemini_Generated_Image_58c7gc58c7gc58c7@0.5x.jpg" className="w-full h-full object-cover opacity-20 grayscale" alt="Quality" />
          <div className="absolute inset-0 bg-white/40" />
        </div>
        <div className="max-w-[1400px] mx-auto px-6 w-full relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-accent text-[11px] font-black uppercase tracking-widest mb-10 hover:text-accent transition-colors">← {t.nav.back}</Link>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight uppercase tracking-tighter mb-8">{t.qualitySubpage.hero.title}</h1>
          <p className="text-slate-600 text-lg md:text-2xl font-light max-w-4xl mx-auto border-l-2 border-slate-200 pl-6 text-left inline-block">{t.qualitySubpage.hero.subtitle}</p>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-20 items-start">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-8 border-l-4 border-accent pl-6">{t.qualitySubpage.grading.title}</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-12 font-medium">{t.qualitySubpage.grading.desc}</p>
              <div className="grid sm:grid-cols-2 gap-8">
                {t.qualitySubpage.grading.list.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-3">
                    <span className="text-accent font-black uppercase text-[10px] tracking-widest">0{idx + 1} //</span>
                    <h3 className="font-black uppercase text-sm text-slate-900">{item.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative h-96 lg:h-[600px] bg-slate-100 overflow-hidden shadow-2xl">
              <img src="/images/Uzmerisana@0.5x.jpg" className="w-full h-full object-cover grayscale" alt="Quality Check" />
              <div className="absolute inset-0 bg-accent/20 mix-blend-multiply" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-slate-50 text-slate-900 overflow-hidden relative border-y border-slate-200">
        <div className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-6 text-slate-900">{t.qualitySubpage.measurement.title}</h2>
            <p className="text-slate-500 text-lg max-w-3xl mx-auto font-medium">{t.qualitySubpage.measurement.desc}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {t.qualitySubpage.measurement.list.map((item, idx) => (
              <div key={idx} className="bg-white p-10 border border-slate-200 hover:border-accent transition-all duration-500 group shadow-sm hover:shadow-xl hover:-translate-y-1">
                <div className="w-12 h-12 bg-accent flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <span className="text-white font-black">0{idx + 1}</span>
                </div>
                <h3 className="text-xl font-black uppercase tracking-tighter mb-4 text-slate-900">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{t.qualitySubpage.benefits.title}</h2>
            <div className="w-24 h-1 bg-accent mx-auto mt-6" />
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {t.qualitySubpage.benefits.list.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center p-8 border-b-2 border-slate-50 hover:border-accent transition-colors">
                <div className="text-accent text-3xl font-black mb-6">+</div>
                <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4 leading-tight">{item.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SubpageContactForm title={lang === 'lv' ? "Pieprasīt kvalitātes kontroli" : "Request Quality Control"} lang={lang} />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col selection:bg-accent/20 bg-white antialiased font-sans">
      <header className="fixed w-full z-50 transition-all duration-300">
        <nav className={`transition-all duration-300 ${scrolled ? 'bg-white shadow-md py-3' : 'bg-transparent py-4'}`}>
          <div className="max-w-[1400px] mx-auto px-6">
            <div className="flex justify-between items-center">
              <Link to="/" className="relative z-[70] flex items-center group">
                <img
                  src="/images/Logo.png"
                  alt="LKE"
                  className={`${scrolled ? 'h-14 md:h-16' : 'h-20 md:h-28'} w-auto transition-all duration-300 drop-shadow-md group-hover:scale-105`}
                />
              </Link>

              <div className="hidden lg:flex items-center gap-10">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className={`text-[13px] font-black uppercase tracking-[0.2em] transition-all ${scrolled ? 'text-slate-800' : 'text-accent'} hover:text-white`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-6">
                <div className="hidden sm:flex items-center gap-4">
                  <button onClick={toggleLang} className={`text-[10px] font-black uppercase tracking-widest transition-all ${scrolled ? 'text-slate-500' : 'text-slate-400'} hover:text-white ${lang === 'lv' ? 'text-white' : ''}`}>LV</button>
                  <button onClick={toggleLang} className={`text-[10px] font-black uppercase tracking-widest transition-all ${scrolled ? 'text-slate-500' : 'text-slate-400'} hover:text-white ${lang === 'en' ? 'text-white' : ''}`}>EN</button>
                </div>
                <Link to="/#contact" className={`hidden sm:block px-6 py-3 rounded-sm text-[10px] font-black uppercase tracking-[0.3em] transition-all shadow-lg ${scrolled ? 'bg-accent text-white' : 'bg-white text-slate-900 hover:bg-accent hover:text-white'}`}>{t.nav.quote}</Link>
                <button className={`lg:hidden font-black ${scrolled ? 'text-slate-900' : 'text-accent'}`} onClick={() => setIsMenuOpen(true)}>MENU</button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <div className={`fixed inset-0 bg-accent z-[60] transition-all duration-500 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full opacity-0 pointer-events-none'}`}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex justify-between items-center mb-16">
            <div className="flex flex-col gap-1">
              <span className="text-white text-2xl font-black uppercase tracking-tighter">LATVIJAS KOKU</span>
              <span className="text-white/50 text-2xl font-black uppercase tracking-tighter -mt-2">EKSPORTS</span>
            </div>
            <button className="text-white font-black text-xl" onClick={() => setIsMenuOpen(false)}>CLOSE</button>
          </div>
          <div className="flex flex-col gap-8 text-center">
            {navItems.map((item) => (
              <Link key={item.label} to={item.href} className="text-white text-3xl font-light" onClick={() => setIsMenuOpen(false)}>{item.label}</Link>
            ))}
            <button onClick={() => { toggleLang(); setIsMenuOpen(false); }} className="text-white text-xl flex items-center justify-center gap-3">{lang === 'lv' ? 'EN' : 'LV'}</button>
          </div>
        </div>
      </div>

      <main className="flex-grow">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={HomeView()} />
          <Route path="/par-mums" element={AboutSubpage()} />
          <Route path="/agentesana" element={AgencySubpage()} />
          <Route path="/ekspedicija" element={ForwardingSubpage()} />
          <Route path="/muita" element={CustomsSubpage()} />
          <Route path="/kvalitate" element={QualitySubpage()} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {selectedImage && <Lightbox imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />}

      <footer className="bg-accent py-20 text-white border-t border-white/5">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex items-center">
              <div className="flex flex-col">
                <span className="text-white text-4xl md:text-5xl font-black uppercase tracking-tighter leading-[0.8]">LATVIJAS KOKU</span>
                <span className="text-white/30 text-4xl md:text-5xl font-black uppercase tracking-tighter">EKSPORTS</span>
                <div className="w-24 h-1 bg-white/20 mt-4" />
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-10 text-[11px] font-black uppercase tracking-[0.2em] text-slate-100">
              <Link to="/" className="hover:text-white transition-colors">{t.nav.home}</Link>
              <Link to="/par-mums" className="hover:text-white transition-colors">{t.nav.about}</Link>
              <Link to="/#services" className="hover:text-white transition-colors">{t.nav.services}</Link>
              <Link to="/#faq" className="hover:text-white transition-colors">{t.nav.faq}</Link>
              <Link to="/#contact" className="hover:text-white transition-colors">{t.nav.contact}</Link>
            </div>
          </div>
          <div className="mt-16 pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8 text-[11px] font-black uppercase tracking-[0.1em] text-slate-300">
            <div className="flex flex-col gap-3 text-center md:text-left">
              <span className="text-white">© 1995 - 2026 | SIA "LATVIJAS KOKU EKSPORTS" | {t.footer.rights}</span>
              <span className="text-slate-400">{t.footer.reg} • VAT LV40003264274</span>
            </div>
            <div className="flex gap-12">
              <a href="#" className="hover:text-white transition-colors border-b border-transparent hover:border-white">Privātuma politika</a>
              <a href="#" className="hover:text-white transition-colors border-b border-transparent hover:border-white">Noteikumi</a>
            </div>
          </div>
        </div>
      </footer>


      <style>{`
        body { background-color: #ffffff; }
        .font-black { font-weight: 900; }
        ::-webkit-scrollbar { width: 10px; }
        ::-webkit-scrollbar-track { background: #f8fafc; }
        ::-webkit-scrollbar-thumb { background: #0f172a; }
        ::-webkit-scrollbar-thumb:hover { background: #1e293b; }
        
        @keyframes kenburns {
          0% { transform: scale(1.0); }
          100% { transform: scale(1.15); }
        }
        .animate-kenburns {
          animation: kenburns 30s ease-out infinite alternate;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @keyframes typing {
          from { width: 0 }
          to { width: 100% }
        }
        .animate-typing1 {
          animation: typing 2s steps(20, end) forwards;
        }
        .animate-typing2 {
          animation: typing 1.5s steps(15, end) 1.8s forwards;
          width: 0;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 1s ease-out forwards;
        }
        .delay-1000 { animation-delay: 3s; }

        .custom-div-icon {
          background: none;
          border: none;
        }
      `}</style>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
