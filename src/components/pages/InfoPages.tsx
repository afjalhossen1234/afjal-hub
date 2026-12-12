import React, { useState } from 'react';
import { 
  Users, 
  Mail, 
  Send, 
  ShieldCheck, 
  FileText, 
  HelpCircle, 
  ChevronDown, 
  CheckCircle2, 
  Sparkles,
  Phone,
  MapPin,
  Globe,
  Layers,
  Rocket,
  ExternalLink,
  GraduationCap,
  Award
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const AboutPage: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="w-full py-8 space-y-8 max-w-4xl mx-auto">
      {/* Hero Banner */}
      <div className="p-8 rounded-3xl glass-panel border border-cyan-500/30 text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 p-[2px] shadow-glow-cyan mx-auto mb-4">
          <div className="w-full h-full bg-[#030712] rounded-[14px] flex items-center justify-center">
            <span className="text-3xl font-black bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">
              A
            </span>
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">About Afjal Hub</h1>
        <p className="text-sm text-cyan-300 font-semibold mt-1">All in One Platform for Websites, Tools, AI Services & Developers</p>
        <p className="text-xs sm:text-sm text-slate-300 mt-4 max-w-2xl mx-auto leading-relaxed">
          Afjal Hub is designed to unify the scattered world wide web into a single, cohesive, high-speed launchpad. Whether you are an everyday explorer looking for curated utilities or a developer compiling Android APK binaries in seconds, Afjal Hub is your ultimate online headquarters.
        </p>
      </div>

      {/* Founder & Zentrix IT Institute Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Founder Card */}
        <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-center gap-5">
          <div className="relative flex-shrink-0">
            <img
              src="/images/founder.jpg"
              alt="Founder of Afjal Hub & Zentrix IT Institute"
              className="w-36 h-40 sm:w-40 sm:h-44 rounded-2xl object-cover object-top border-2 border-cyan-400/50 shadow-glow-cyan"
            />
            <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-black uppercase tracking-wider whitespace-nowrap shadow">
              Founder
            </span>
          </div>

          <div className="text-center sm:text-left space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>Founder & Developer</span>
            </div>
            <h2 className="text-xl font-black text-white">Afjal</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Creator of Afjal Hub &amp; Founder of <strong className="text-emerald-400">Zentrix IT Institute</strong> — empowering learners and developers with practical web, cybersecurity, and software skills.
            </p>
            <a
              href="https://zentrix-it.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors pt-1"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>zentrix-it.vercel.app</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Zentrix IT Institute Card */}
        <div className="p-6 rounded-3xl glass-panel border border-emerald-500/30 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Official IT Institute</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">Learn • Practice • Grow</span>
            </div>

            <a
              href="https://zentrix-it.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-white rounded-2xl p-4 border border-slate-200 hover:border-emerald-400 transition-all shadow-lg group"
            >
              <img
                src="/images/zentrix-logo.png"
                alt="Zentrix IT Institute Logo"
                className="w-full max-h-24 object-contain mx-auto group-hover:scale-[1.02] transition-transform"
              />
            </a>

            <p className="text-xs text-slate-300 leading-relaxed">
              Visit <strong className="text-white">Zentrix IT Institute</strong> for hands-on IT training, modern web development, and real-world tech mentorship.
            </p>
          </div>

          <a
            href="https://zentrix-it.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <span>Visit Zentrix IT Institute</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl glass-card text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mx-auto mb-2">
            <Globe className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">All-in-One Directory</h3>
          <p className="text-xs text-slate-400">Over 40+ premier websites categorized with instant bookmarks and security-tested access.</p>
        </div>

        <div className="p-5 rounded-2xl glass-card text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-2">
            <Rocket className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Developer Suite</h3>
          <p className="text-xs text-slate-400">Zero-config GitHub to APK conversion, PWA manifest builder, and multi-device previewers.</p>
        </div>

        <div className="p-5 rounded-2xl glass-card text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto mb-2">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Privacy & Safety First</h3>
          <p className="text-xs text-slate-400">Full CSP compliance, sandboxed frame safety, zero ad tracking, and client-side storage encryption.</p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 3000);
  };

  return (
    <div className="w-full py-8 space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-black text-white">Get in Touch</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">Have feedback, partnership inquiries, or tool suggestions? We'd love to hear from you.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Contact Info */}
        <div className="md:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl glass-card space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contact Details</h3>
            
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <Mail className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>support@afjalhub.com</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <Globe className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>https://afjalhub.com</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              <MapPin className="w-4 h-4 text-purple-400 flex-shrink-0" />
              <span>Dhaka, Bangladesh</span>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-7">
          <div className="p-6 rounded-2xl glass-card">
            {submitted ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">Message Delivered!</h3>
                <p className="text-xs text-slate-400">Thank you for reaching out. The Afjal Hub team will respond shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Your Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Subject</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full btn-neon-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  return (
    <div className="w-full py-8 max-w-4xl mx-auto space-y-6">
      <div className="p-6 rounded-2xl glass-card space-y-4">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-cyan-400" />
          <span>Privacy Policy</span>
        </h1>
        <p className="text-xs text-slate-400">Last Revised: November 2026</p>

        <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
          <p>
            At Afjal Hub, we hold privacy and transparency as fundamental principles. This document outlines our data practices across our directory, store, and developer utilities.
          </p>

          <h3 className="text-sm font-bold text-white pt-2">1. Information We Store</h3>
          <p>
            All bookmarking records, recent site visit timestamps, and live code sandbox projects are persisted client-side in your personal browser's LocalStorage. We do not sell or monetize personal browsing logs.
          </p>

          <h3 className="text-sm font-bold text-white pt-2">2. External Website Links & Frame Policies</h3>
          <p>
            When you visit third-party websites or services listed in our directory, their respective privacy policies apply. In compliance with security headers (CSP & X-Frame-Options), embedded previews are isolated in sandboxed iframes without access to your credentials.
          </p>

          <h3 className="text-sm font-bold text-white pt-2">3. Developer Code & APK Packages</h3>
          <p>
            Uploaded HTML files and source codes processed in the Developer Studio are compiled locally or in memory. No proprietary code is stored permanently without your explicit authorization.
          </p>
        </div>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <div className="w-full py-8 max-w-4xl mx-auto space-y-6">
      <div className="p-6 rounded-2xl glass-card space-y-4">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-cyan-400" />
          <span>Terms & Conditions</span>
        </h1>
        <p className="text-xs text-slate-400">Effective Date: November 2026</p>

        <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
          <p>
            By accessing or using the Afjal Hub web platform, developer tools, or app store, you agree to comply with the terms set forth herein.
          </p>

          <h3 className="text-sm font-bold text-white pt-2">1. Permitted Use</h3>
          <p>
            You agree to use our directory, APK compilers, and sandbox editors for lawful purposes only. You must not compile or distribute malicious payloads, phishing kits, or spyware through the APK generator.
          </p>

          <h3 className="text-sm font-bold text-white pt-2">2. Intellectual Property</h3>
          <p>
            The Afjal Hub logo, stylized branding marks, and visual design systems are intellectual property of Afjal Hub. Third-party brand logos (e.g. Google, YouTube, ChatGPT, GitHub) remain trademarks of their respective owners.
          </p>
        </div>
      </div>
    </div>
  );
};

export const HelpCenterPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What is Afjal Hub?',
      a: 'Afjal Hub is an all-in-one platform bringing together verified websites, online utilities, AI services, developer compilation studios (GitHub to APK, HTML to APK), and an app store into one unified futuristic dark dashboard.'
    },
    {
      q: 'How does the GitHub to APK Builder work?',
      a: 'The builder takes any web-based GitHub repository (HTML/JS/React/Vue), injects an Android wrapper (Capacitor/Cordova runtime), builds the Gradle artifacts, signs the APK with release keys, and gives you a downloadable .apk file.'
    },
    {
      q: 'Why do some websites open in external browser instead of in-app?',
      a: 'Major platforms like Google, YouTube, and ChatGPT implement strict X-Frame-Options and Content Security Policies (CSP) to prevent clickjacking. To maintain absolute security, Afjal Hub respects these headers and opens them safely in external windows.'
    },
    {
      q: 'Are my bookmarked websites and code projects saved online?',
      a: 'Your favorites and sandbox code are saved safely in your local browser storage, and if you are logged in with your Afjal Hub account, your profile preferences are synced.'
    },
    {
      q: 'How do I toggle the language between English and Bengali?',
      a: 'Click the "BN / EN" language toggle in the top navigation bar or mobile drawer at any time to switch instantly between English and Bengali (বাংলা).'
    }
  ];

  return (
    <div className="w-full py-8 max-w-4xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black text-white">Help Center & FAQ</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">Frequently asked questions and guides for using Afjal Hub</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={idx} className="rounded-2xl glass-card overflow-hidden transition-all">
              <button
                onClick={() => setOpenFaq(isOpen ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between gap-3 text-sm font-bold text-white hover:text-cyan-300 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-cyan-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
