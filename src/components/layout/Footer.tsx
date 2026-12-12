import React, { useState } from 'react';
import { 
  Rocket, 
  Send, 
  Heart, 
  Github, 
  Twitter, 
  Linkedin, 
  Globe, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface FooterProps {
  onNavigateTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateTab }) => {
  const { language, t } = useLanguage();
  const [newsEmail, setNewsEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsEmail) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setNewsEmail('');
      }, 3000);
    }
  };

  return (
    <footer className="w-full mt-20 border-t border-cyan-500/20 bg-[#02050E]/90 backdrop-blur-xl relative overflow-hidden">
      
      {/* Top subtle glow line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Col 1 & 2: Brand Information */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-600 to-purple-600 p-[2px] shadow-glow-cyan">
                <div className="w-full h-full bg-[#030712] rounded-[10px] flex items-center justify-center">
                  <span className="text-xl font-black bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">
                    A
                  </span>
                </div>
              </div>
              <div>
                <span className="text-lg font-black text-white">Afjal Hub</span>
                <p className="text-[11px] text-slate-400">All in One Platform</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 max-w-sm leading-relaxed">
              Discover, access and launch the world's best websites, AI utilities and developer tools with zero friction.
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <p className="text-xs font-bold text-white mb-2">Subscribe for New Tools & Updates</p>
              {subscribed ? (
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Subscribed to Afjal Hub updates!</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex items-center max-w-sm">
                  <input
                    type="email"
                    required
                    value={newsEmail}
                    onChange={(e) => setNewsEmail(e.target.value)}
                    placeholder="Enter your email..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-l-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="btn-neon-primary px-4 py-2 rounded-r-xl text-xs font-bold flex items-center justify-center shadow-glow-cyan"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Col 3: Navigation */}
          <div>
            <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-3">Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button onClick={() => onNavigateTab('home')} className="hover:text-cyan-300 transition-colors">
                  {t('nav.home')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('directory')} className="hover:text-cyan-300 transition-colors">
                  {t('nav.services')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('categories')} className="hover:text-cyan-300 transition-colors">
                  {t('nav.categories')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('store')} className="hover:text-cyan-300 transition-colors">
                  Afjal Hub Store
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dashboard')} className="hover:text-cyan-300 transition-colors">
                  User Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Developer Tools */}
          <div>
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3">Developer Tools</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button onClick={() => onNavigateTab('dev-github-to-apk')} className="hover:text-purple-300 transition-colors">
                  GitHub Store (APKs)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dev-html-to-apk')} className="hover:text-purple-300 transition-colors">
                  HTML to APK Studio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dev-html-to-webapp')} className="hover:text-purple-300 transition-colors">
                  HTML to Web App (PWA)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dev-html-to-website')} className="hover:text-purple-300 transition-colors">
                  Responsive Web Studio
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dev-code-editor')} className="hover:text-purple-300 transition-colors">
                  Live Code Playground
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Legal & Help */}
          <div>
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">Company & Support</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button onClick={() => onNavigateTab('about')} className="hover:text-emerald-300 transition-colors">
                  {t('nav.about')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('contact')} className="hover:text-emerald-300 transition-colors">
                  {t('footer.contact')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('help')} className="hover:text-emerald-300 transition-colors">
                  {t('footer.help')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('privacy')} className="hover:text-emerald-300 transition-colors">
                  {t('footer.privacy')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('terms')} className="hover:text-emerald-300 transition-colors">
                  {t('footer.terms')}
                </button>
              </li>
              <li className="pt-1">
                <button 
                  onClick={() => onNavigateTab('admin')} 
                  className="text-cyan-400 hover:text-cyan-300 transition-colors font-mono font-semibold flex items-center gap-1"
                >
                  <span>Admin Console</span>
                  <span>→</span>
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits & Copyright */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 Afjal Hub. {t('footer.rights')}</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Built with precision for futuristic web performance</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
