import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { downloadAndroidApk } from '../utils/usePWAInstall';

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    // 1. Check if app is already installed (standalone mode)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return; 
    }

    // 2. BLOCK iOS: If the user is on an iPhone/iPad, do nothing.
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    if (isIosDevice) {
      return;
    }

    const isAndroidDevice = /Android/i.test(navigator.userAgent);
    setIsAndroid(isAndroidDevice);
    if (isAndroidDevice) {
      const timer = window.setTimeout(() => setShowBanner(true), 2000);
      return () => window.clearTimeout(timer);
    }

    // 3. Listen for the Android/Chrome/Edge install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show banner only when the native install prompt is ready
      setTimeout(() => setShowBanner(true), 2000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (isAndroid) {
      downloadAndroidApk();
      return;
    }
    if (!deferredPrompt) return;

    // Trigger the native Android install prompt
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowBanner(false);
    }
  };

  if (!showBanner || (!isAndroid && !deferredPrompt)) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-md bg-charcoal text-ivory p-4 rounded-2xl shadow-2xl border border-gold/30 z-[100] flex items-center justify-between gap-3 animate-slide-up">
      <div className="flex items-center gap-3 min-w-0">
        <div className="bg-gold p-2.5 rounded-xl text-black shrink-0">
          <Download size={20} />
        </div>
        <div>
          <p className="font-bold text-sm">{isAndroid ? 'Download Jump PropTech' : 'Install Jump PropTech'}</p>
          <p className="text-[10px] text-gray-400">{isAndroid ? 'Download the Android app APK' : 'Add to home screen for the app experience'}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button 
          type="button"
          onClick={handleInstallClick} 
          className="inline-flex min-h-10 items-center justify-center bg-gold text-black px-4 rounded-lg text-xs font-bold shadow-gold hover:opacity-90 transition-opacity"
        >
          {isAndroid ? 'Download APK' : 'Install'}
        </button>
        <button
          type="button"
          aria-label="Dismiss install prompt"
          onClick={() => setShowBanner(false)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-400 hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}