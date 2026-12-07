import { Language, DryingStage } from '../types';

class VoiceGuideService {
  private enabled: boolean = true;
  private currentLanguage: Language = 'en';
  private lastSpokenStage: string = '';
  private voices: SpeechSynthesisVoice[] = [];
  private unlocked: boolean = false;

  constructor() {
    const savedVoice = localStorage.getItem('zenthra_voice_enabled');
    if (savedVoice !== null) {
      this.enabled = savedVoice === 'true';
    }

    this.initVoices();
    this.attachUnlockListener();
  }

  // Browser Autoplay Policy Unlocker: Unlocks Web Speech API audio context on first user click/touch
  private attachUnlockListener() {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.resume();
        this.unlocked = true;
      }
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });
  }

  private initVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.loadVoices();
      };
    }
  }

  private loadVoices() {
    if ('speechSynthesis' in window) {
      this.voices = window.speechSynthesis.getVoices();
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    localStorage.setItem('zenthra_voice_enabled', String(enabled));
    if (!enabled) {
      this.stop();
    } else {
      this.testVoice();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setLanguage(lang: Language) {
    this.currentLanguage = lang;
  }

  public speak(text: string) {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('Speech synthesis not available or disabled.');
      return;
    }

    try {
      // Ensure audio context is resumed
      window.speechSynthesis.resume();
      window.speechSynthesis.cancel(); // Cancel previous queued audio for instant crisp feedback

      const utterance = new SpeechSynthesisUtterance(text);

      const langCodeMap: Record<Language, string> = {
        en: 'en-IN',
        ta: 'ta-IN',
        hi: 'hi-IN',
      };

      const targetLang = langCodeMap[this.currentLanguage] || 'en-IN';
      utterance.lang = targetLang;
      utterance.rate = 0.90; // Slower rate for clear pronunciation
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // Make sure voices array is populated
      if (this.voices.length === 0) {
        this.loadVoices();
      }

      const langPrefix = targetLang.split('-')[0].toLowerCase();

      // Find best matched voice
      let matchedVoice = this.voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase());

      if (!matchedVoice) {
        matchedVoice = this.voices.find(v => v.lang.toLowerCase().startsWith(langPrefix));
      }

      if (!matchedVoice) {
        matchedVoice = this.voices.find(v => {
          const name = v.name.toLowerCase();
          if (langPrefix === 'ta') return name.includes('tamil') || name.includes('ta');
          if (langPrefix === 'hi') return name.includes('hindi') || name.includes('hi');
          return name.includes('english') || name.includes('india');
        });
      }

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      // Add fallback audio cue via Web Audio API oscillator tone if needed
      this.playAudioBeepCue();

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis exception:', e);
    }
  }

  private playAudioBeepCue() {
    try {
      if ('AudioContext' in window || 'webkitAudioContext' in window) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 pitch chime
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {
      // Ignore audio context autoplay restriction errors
    }
  }

  public testVoice() {
    const testMessages: Record<Language, string> = {
      en: 'ZENTHRA Voice Guide activated in English.',
      ta: 'செந்தரா தமிழ் குரல் வழிகாட்டி செயல்படுகிறது.',
      hi: 'जेन्थ्रा हिंदी वॉयस गाइड चालू हो गया है।',
    };
    this.speak(testMessages[this.currentLanguage] || testMessages.en);
  }

  public speakStageChange(stage: DryingStage) {
    if (this.lastSpokenStage === stage) return;
    this.lastSpokenStage = stage;

    const messages: Record<Language, Partial<Record<DryingStage, string>>> = {
      en: {
        PREHEAT: 'Preheating chamber initialized.',
        'ACTIVE DRYING': 'Active moisture evaporation in progress.',
        'FINAL DRYING': 'Final moisture stabilization stage.',
        COMPLETE: 'Drying complete. Batch ready for packaging.',
        PAUSED: 'Drying cycle paused.',
        STOPPED: 'Drying cycle stopped.',
      },
      ta: {
        PREHEAT: 'அறை முன் வெப்பமாக்கப்படுகிறது.',
        'ACTIVE DRYING': 'செயலில் உள்ள உலர்த்தும் செயல்முறை நடைபெறுகிறது.',
        'FINAL DRYING': 'இறுதி உலர்த்தும் நிலை.',
        COMPLETE: 'உலர்த்தல் முடிவடைந்தது. பேக்கிங்கிற்கு தயார்.',
        PAUSED: 'உலர்த்தல் இடைநிறுத்தப்பட்டது.',
        STOPPED: 'உலர்த்தல் நிறுத்தப்பட்டது.',
      },
      hi: {
        PREHEAT: 'चैंबर प्रीहीटिंग शुरू हो गई है।',
        'ACTIVE DRYING': 'सक्रिय सुखाने की प्रक्रिया चल रही है।',
        'FINAL DRYING': 'अंतिम सुखाने का चरण।',
        COMPLETE: 'सुखाना पूर्ण हुआ। पैकेजिंग के लिए तैयार।',
        PAUSED: 'सुखाना रोक दिया गया है।',
        STOPPED: 'सुखाने का चक्र बंद कर दिया गया है।',
      }
    };

    const text = messages[this.currentLanguage]?.[stage] || messages.en[stage];
    if (text) {
      this.speak(text);
    }
  }

  public speakCommand(command: string) {
    const cmdMessages: Record<Language, Record<string, string>> = {
      en: {
        START: 'Starting agarbatti drying batch.',
        PAUSE: 'Pausing drying cycle.',
        RESUME: 'Resuming drying cycle.',
        STOP: 'Stopping machine actuators.',
        RESET: 'Machine reset to initial state.',
        TRIGGER_HIGH_TEMP: 'Emergency warning! High temperature safety cutoff triggered.',
      },
      ta: {
        START: 'உலர்த்தும் தொகுதி தொடங்கப்பட்டது.',
        PAUSE: 'உலர்த்தல் இடைநிறுத்தப்பட்டது.',
        RESUME: 'உலர்த்தல் மீண்டும் தொடங்கப்பட்டது.',
        STOP: 'இயந்திரம் நிறுத்தப்பட்டது.',
        RESET: 'இயந்திரம் மீட்டமைக்கப்பட்டது.',
        TRIGGER_HIGH_TEMP: 'எச்சரிக்கை! அதிக வெப்பநிலை அவசர நிறுத்தம்!',
      },
      hi: {
        START: 'सुखाने की प्रक्रिया शुरू हो गई है।',
        PAUSE: 'सुखाना रोक दिया गया है।',
        RESUME: 'सुखाना पुनः शुरू किया गया।',
        STOP: 'मशीन बंद कर दी गई है।',
        RESET: 'मशीन रीसेट कर दी गई है।',
        TRIGGER_HIGH_TEMP: 'चेतावनी! उच्च तापमान आपातकालीन कटऑफ!',
      }
    };

    const text = cmdMessages[this.currentLanguage]?.[command] || cmdMessages.en[command];
    if (text) {
      this.speak(text);
    }
  }

  public speakTabChange(tabName: string) {
    const tabMessages: Record<Language, Record<string, string>> = {
      en: {
        dashboard: 'Dashboard overview',
        'live-drying': 'Live drying monitor',
        'new-batch': 'New batch setup',
        history: 'Batch history records',
        packaging: 'Packaging module',
        machine: 'My machine security',
        diagnostics: 'System hardware diagnostics',
        settings: 'System settings',
      },
      ta: {
        dashboard: 'டாஷ்போர்டு',
        'live-drying': 'நேரலை உலர்த்தல்',
        'new-batch': 'புதிய தொகுதி',
        history: 'தொகுதி வரலாறு',
        packaging: 'பேக்கேஜிங் தொகுதி',
        machine: 'எனது இயந்திரம்',
        diagnostics: 'கணினி கண்டறிதல்',
        settings: 'அமைப்புகள்',
      },
      hi: {
        dashboard: 'डैशबोर्ड',
        'live-drying': 'लाइव सुखाना',
        'new-batch': 'नया बैच',
        history: 'बैच इतिहास',
        packaging: 'पैकेजिंग मॉड्यूल',
        machine: 'मेरी मशीन',
        diagnostics: 'सिस्टम डायग्नोस्टिक्स',
        settings: 'सेटिंग्स',
      }
    };

    const text = tabMessages[this.currentLanguage]?.[tabName];
    if (text) {
      this.speak(text);
    }
  }

  public stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const voiceGuide = new VoiceGuideService();
