import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, Machine, MachineState, Language, AppSettings, MachineCommand } from '../types';
import { authService, RegisterUserPayload } from '../services/authService';
import { machineSecurityService } from '../services/machineSecurityService';
import { machineDataService } from '../services/machineDataService';
import { voiceGuide } from '../services/voiceService';
import { getTranslation } from '../services/i18n';

interface AppContextType {
  user: User | null;
  machine: Machine | null;
  machineState: MachineState;
  language: Language;
  voiceEnabled: boolean;
  demoMode: boolean;
  settings: AppSettings;
  activeTab: string;

  // Actions
  signIn: (email: string, pass: string) => void;
  demoSignIn: () => void;
  createAccount: (payload: RegisterUserPayload) => void;
  registerMachine: (machineNumber: string, machineName: string) => void;
  signOut: () => void;
  setLanguage: (lang: Language) => void;
  setVoiceEnabled: (enabled: boolean) => void;
  setDemoMode: (enabled: boolean) => void;
  sendCommand: (cmd: MachineCommand) => void;
  dismissAlert: (alertId: string) => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  setActiveTab: (tab: string) => void;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_SETTINGS: AppSettings = {
  targetTemperature: 38.0,
  maxSafeTemperature: 45.0,
  targetHumidity: 25.0,
  maxTrayDifference: 2.0,
  maxDryingTimeMinutes: 180,
  fanMode: 'AUTO',
  language: 'en',
  voiceGuideEnabled: true,
  demoModeEnabled: true,
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());
  const [machine, setMachine] = useState<Machine | null>(() => {
    const u = authService.getCurrentUser();
    return u ? machineSecurityService.getActiveMachine(u.id) : null;
  });

  const [machineState, setMachineState] = useState<MachineState>(() => machineDataService.getMachineState());
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('zenthra_lang') as Language;
    return saved || 'en';
  });
  const [voiceEnabled, setVoiceEnabledState] = useState<boolean>(() => voiceGuide.isEnabled());
  const [demoMode, setDemoModeState] = useState<boolean>(true);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTabState] = useState<string>('dashboard');

  const prevStageRef = useRef<string>(machineState.dryingStage);

  // Subscribe to real-time machine state updates
  useEffect(() => {
    const unsubscribe = machineDataService.subscribeToMachineData((newState) => {
      setMachineState(newState);

      // Check if stage changed
      if (newState.dryingStage !== prevStageRef.current) {
        prevStageRef.current = newState.dryingStage;
        voiceGuide.speakStageChange(newState.dryingStage);
      }

      // Check for unread critical alerts
      if (newState.alerts.length > 0) {
        const topAlert = newState.alerts[0];
        if (!topAlert.dismissed && topAlert.severity === 'CRITICAL') {
          voiceGuide.speak(
            language === 'ta'
              ? `அவசர எச்சரிக்கை: ${topAlert.title}`
              : language === 'hi'
              ? `आपातकालीन चेतावनी: ${topAlert.title}`
              : `Emergency Warning: ${topAlert.title}`
          );
        }
      }
    });
    return () => unsubscribe();
  }, [language]);

  const t = (key: string): string => getTranslation(language, key);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('zenthra_lang', lang);
    voiceGuide.setLanguage(lang);
    voiceGuide.speak(
      lang === 'ta'
        ? 'தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது'
        : lang === 'hi'
        ? 'हिंदी भाषा चुनी गई'
        : 'English language selected'
    );
  };

  const setVoiceEnabled = (enabled: boolean) => {
    setVoiceEnabledState(enabled);
    voiceGuide.setEnabled(enabled);
  };

  const setDemoMode = (enabled: boolean) => {
    setDemoModeState(enabled);
  };

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    voiceGuide.speakTabChange(tab);
  };

  const handleSignIn = (email: string, pass: string) => {
    const u = authService.signIn(email, pass);
    setUser(u);
    const m = machineSecurityService.getActiveMachine(u.id);
    setMachine(m);
    if (!m) {
      setActiveTab('machine-registration');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleDemoSignIn = () => {
    const u = authService.demoSignIn();
    setUser(u);
    const m = machineSecurityService.getActiveMachine(u.id);
    setMachine(m);
    setActiveTab('dashboard');
  };

  const handleCreateAccount = (payload: RegisterUserPayload) => {
    const u = authService.createAccount(payload);
    setUser(u);
    const m = machineSecurityService.getActiveMachine(u.id);
    setMachine(m);
    setActiveTab('machine-registration');
  };

  const handleRegisterMachine = (machineNumber: string, machineName: string) => {
    if (!user) throw new Error('Must be signed in to register a machine.');
    const newM = machineSecurityService.registerMachine(user.id, machineNumber, machineName);
    setMachine(newM);
    setActiveTab('dashboard');
  };

  const handleSignOut = () => {
    authService.signOut();
    setUser(null);
    setMachine(null);
    setActiveTab('sign-in');
  };

  const handleSendCommand = (cmd: MachineCommand) => {
    voiceGuide.speakCommand(cmd.command);
    machineDataService.sendMachineCommand(cmd);
  };

  const handleDismissAlert = (alertId: string) => {
    machineDataService.dismissAlert(alertId);
  };

  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.maxSafeTemperature) {
        machineDataService.setMaxSafeTemperature(newSettings.maxSafeTemperature);
      }
      return updated;
    });
    voiceGuide.speak(
      language === 'ta'
        ? 'அமைப்புகள் புதுப்பிக்கப்பட்டன'
        : language === 'hi'
        ? 'सेटिंग्स अपडेट कर दी गईं'
        : 'Settings updated successfully'
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        machine,
        machineState,
        language,
        voiceEnabled,
        demoMode,
        settings,
        activeTab,

        signIn: handleSignIn,
        demoSignIn: handleDemoSignIn,
        createAccount: handleCreateAccount,
        registerMachine: handleRegisterMachine,
        signOut: handleSignOut,
        setLanguage,
        setVoiceEnabled,
        setDemoMode,
        sendCommand: handleSendCommand,
        dismissAlert: handleDismissAlert,
        updateSettings: handleUpdateSettings,
        setActiveTab,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
