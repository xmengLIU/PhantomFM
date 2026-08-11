import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Station, LoginState, LoginPlatform } from './types';
import LoginScreen from './components/LoginScreen';
import TunerDashboard from './components/TunerDashboard';
import LoginModal from './components/LoginModal';

// Station database presets based on Figure 2 concept
const STATIONS_PRESET: Station[] = [
  {
    frequency: 88.1,
    name: 'Cozy Jazz Cafe',
    genre: 'Jazz & Bossa Nova',
    description: 'Sipping coffee on a rainy evening, smooth strings and brass.',
    currentTrack: 'Fly Me to the Moon',
    currentArtist: 'Frank Sinatra',
    djIntro: `DJ Claudio: "You are listening to Phantom FM 88.1, Cozy Jazz Cafe. Up next on our premium tape reels, we have the legendary Frank Sinatra performing Fly Me to the Moon... This one is dedicated to our early morning listeners out there. Sit back and enjoy the vintage warmth..."`
  },
  {
    frequency: 92.5,
    name: 'Sunset Lo-Fi Beats',
    genre: 'Lo-Fi Hip-Hop & Relax',
    description: 'Perfect tape hiss background beats for programming or resting.',
    currentTrack: 'Midnight Coffee',
    currentArtist: 'Chilled Lofi Recs',
    djIntro: `DJ Claudio: "Welcome to Sunset Lo-Fi Beats on 92.5. Claudio here, pouring you another cup of late night coffee. Let these vinyl crackles and dusty drum breaks wash over you. We are spinning 'Midnight Coffee' now..."`
  },
  {
    frequency: 96.3,
    name: 'Future Synthwave',
    genre: 'Outrun & Retro Electro',
    description: 'Fast, immersive, neon driving beats from the digital eighties.',
    currentTrack: 'Neon Skyline Drive',
    currentArtist: 'Kavinsky',
    djIntro: `DJ Claudio: "Revving up the high-frequency engines! This is Future Synthwave on 96.3 MHz. DJ Claudio spinning Kavinsky’s classic 'Neon Skyline Drive'. Fasten your seatbelts, we are cruising through the grid!"`
  },
  {
    frequency: 105.8,
    name: 'Classical Chamber',
    genre: 'Baroque & Serene',
    description: 'Ethereal violins and cellos for serene meditation.',
    currentTrack: 'Air on the G String',
    currentArtist: 'J.S. Bach',
    djIntro: `DJ Claudio: "And now, a moment of pure acoustic peace here on 105.8 MHz. Let J.S. Bach’s timeless 'Air on the G String' echo through your speakers. Peaceful mind, peaceful soul..."`
  }
];

export default function App() {
  const [view, setView] = useState<'login' | 'tuner'>('login');
  const [activePlatform, setActivePlatform] = useState<LoginPlatform>(null);
  const [loginState, setLoginState] = useState<LoginState>({
    netease: {
      loggedIn: true, // Start pre-logged in as seen in Image 1 ("网易云已登录")
      nickname: '网易云高级会员',
      avatar: '',
      isVip: true,
    },
    qq: {
      loggedIn: false, // In Image 1 QQ music is Offline ("QQ 音乐未登录")
      nickname: '',
      avatar: '',
      isVip: false,
    }
  });

  const handleTriggerLogin = (platform: LoginPlatform) => {
    setActivePlatform(platform);
  };

  const handleLoginSuccess = (platform: 'netease' | 'qq', nickname: string) => {
    setLoginState((prev) => ({
      ...prev,
      [platform]: {
        loggedIn: true,
        nickname: nickname,
        avatar: '',
        isVip: true,
      }
    }));
    setActivePlatform(null);
  };

  const handleLogout = (platform: 'netease' | 'qq') => {
    setLoginState((prev) => ({
      ...prev,
      [platform]: {
        loggedIn: false,
        nickname: '',
        avatar: '',
        isVip: false,
      }
    }));
  };

  const handleDirectEnter = () => {
    setView('tuner');
  };

  return (
    <div className="bg-[#0A0A0A] min-h-screen">
      {/* View Switcher using elegant fade/slide motion */}
      <AnimatePresence mode="wait">
        {view === 'login' ? (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LoginScreen
              loginState={loginState}
              onTriggerLogin={handleTriggerLogin}
              onDirectEnter={handleDirectEnter}
              onLogout={handleLogout}
            />
          </motion.div>
        ) : (
          <motion.div
            key="tuner"
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.4 }}
          >
            <TunerDashboard
              loginState={loginState}
              onBackToLogin={() => setView('login')}
              stations={STATIONS_PRESET}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Link Modal overlay */}
      <LoginModal
        platform={activePlatform}
        onClose={() => setActivePlatform(null)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
