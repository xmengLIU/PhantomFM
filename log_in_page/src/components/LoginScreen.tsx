import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Radio, ShieldAlert, Check, Play, Music, Volume2, HelpCircle, ChevronRight, X, Headphones } from 'lucide-react';
import { LoginState, LoginPlatform } from '../types';

interface LoginScreenProps {
  loginState: LoginState;
  onTriggerLogin: (platform: LoginPlatform) => void;
  onDirectEnter: () => void;
  onLogout: (platform: 'netease' | 'qq') => void;
}

export default function LoginScreen({ loginState, onTriggerLogin, onDirectEnter, onLogout }: LoginScreenProps) {
  const [showDrawer, setShowDrawer] = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F0] flex flex-col lg:flex-row relative overflow-hidden font-serif">
      
      {/* 1. Left Column: Big Brand Billboard */}
      <div className="lg:w-[62%] w-full flex flex-col justify-between p-8 md:p-12 lg:p-16 border-b lg:border-b-0 lg:border-r border-[rgba(255,255,255,0.08)] relative overflow-hidden min-h-[50vh] lg:min-h-screen">
        {/* Glow backgrounds */}
        <div className="absolute top-0 left-0 w-full h-full opacity-40 pointer-events-none editorial-glow-radial" />
        <div className="absolute inset-0 editorial-grid opacity-30 pointer-events-none" />

        {/* Lower branding showcase */}
        <div className="mt-auto z-10 pt-16 lg:pt-0">
          <div className="mb-8 max-w-[620px] font-cormorant text-white">
            <p className="text-xl md:text-2xl lg:text-3xl font-light italic mb-3 opacity-100 tracking-wide">
              Welcome to your personal sonic sanctuary.
            </p>
            <p className="text-sm md:text-base lg:text-base font-light italic leading-relaxed opacity-85">
              Every moment has a rhythm, and every mood deserves a home. Whether you're sinking into midnight jazz, finding focus in rainy echoes, chasing sunny breezes, or cruising through neon nights—press play, breathe, and let the music meet you right where you are.
            </p>
          </div>
          <h1 className="text-5xl md:text-[90px] lg:text-[110px] leading-[0.8] font-black tracking-tighter mb-6 font-serif">
            PHANTOM<br/>
            <span className="text-[#FF4D00]">RADIO FM</span>
          </h1>
        </div>
      </div>

      {/* 2. Right Column: Controls Panel */}
      <div className="lg:w-[38%] w-full flex flex-col justify-between p-8 md:p-12 lg:p-16 bg-[#111111] border-l border-[rgba(255,255,255,0.03)] z-10 relative">
        
        <div>
          {/* Panel Welcome Info */}
          <div className="mb-3">
            <p className="text-white text-xs font-light leading-relaxed tracking-wide max-w-[320px]">
              Access your personal digital receiver, stream high fidelity audio and sync VIP playlist rights.
            </p>
          </div>

          {/* Status Display Strip (Receiver VFD Pane) */}
          <div className="space-y-2.5 mb-8 bg-[#0A0A0A] p-4 rounded border border-[rgba(255,255,255,0.06)] shadow-inner">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] font-bold text-stone-500 uppercase tracking-wider">
              Receiver Status:
            </span>
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF4D00] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#FF4D00]"></span>
              </span>
              <span className="font-mono text-[8px] text-[#FF4D00] font-bold uppercase tracking-widest">
                CONNECTED
              </span>
            </div>
          </div>

          {/* NetEase Status Strip */}
          <div className="flex items-center justify-between text-xs bg-[#141414] px-3 py-2.5 rounded border border-[rgba(255,255,255,0.03)]">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${loginState.netease.loggedIn ? 'bg-[#FF4D00]' : 'bg-stone-700'}`} />
              <span className="text-[11px] text-stone-300">
                网易云音乐
              </span>
            </div>
            {loginState.netease.loggedIn ? (
              <button
                onClick={() => onLogout('netease')}
                className="font-mono text-[9px] font-bold text-rose-400 hover:underline cursor-pointer"
              >
                [EXIT]
              </button>
            ) : (
              <button
                onClick={() => onTriggerLogin('netease')}
                className="font-mono text-[9px] font-bold text-emerald-500 hover:underline cursor-pointer"
              >
                [ENTER]
              </button>
            )}
          </div>

          {/* QQ Music Status Strip */}
          <div className="flex items-center justify-between text-xs bg-[#141414] px-3 py-2.5 rounded border border-[rgba(255,255,255,0.03)]">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${loginState.qq.loggedIn ? 'bg-[#FF4D00]' : 'bg-stone-700'}`} />
              <span className="text-[11px] text-stone-300">
                QQ音乐
              </span>
            </div>
            {loginState.qq.loggedIn ? (
              <button
                onClick={() => onLogout('qq')}
                className="font-mono text-[9px] font-bold text-rose-400 hover:underline cursor-pointer"
              >
                [EXIT]
              </button>
            ) : (
              <button
                onClick={() => onTriggerLogin('qq')}
                className="font-mono text-[9px] font-bold text-[#FF4D00] hover:underline cursor-pointer"
              >
                [ENTER]
              </button>
            )}
          </div>
        </div>
      </div>

        {/* Connect Actions Container */}
        <div className="space-y-4">
          
          {/* NetEase Login Button */}
          <button
            onClick={() => onTriggerLogin('netease')}
            className="w-full bg-[#FF4D00] text-[#0A0A0A] py-3.5 px-6 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-[#F5F5F0] hover:text-[#0A0A0A] transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99]"
            id="btn-login-netease"
          >
            <Music size={14} />
            登录网易云音乐
          </button>

          {/* QQ Music Login Button */}
          <button
            onClick={() => onTriggerLogin('qq')}
            className="w-full border border-[rgba(255,255,255,0.12)] hover:border-[#FF4D00]/60 text-[#F5F5F0] py-3.5 px-6 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-[#ffffff05] transition-all cursor-pointer flex items-center justify-center gap-2.5 active:scale-[0.99]"
            id="btn-login-qq"
          >
            <Volume2 size={14} />
            登录 QQ 音乐
          </button>

          {/* Direct Open Button */}
          <button
            onClick={onDirectEnter}
            className="w-full p-4 rounded bg-[#161616] hover:bg-[#1c1c1c] border border-[rgba(255,255,255,0.05)] hover:border-[#FF4D00]/30 transition-all duration-300 cursor-pointer active:scale-[0.99] group flex items-center justify-center gap-2"
            id="btn-direct-enter"
          >
            <Headphones size={15} className="text-[#FF4D00] animate-pulse" />
            <span className="font-serif text-sm font-bold text-[#F5F5F0] group-hover:text-[#FF4D00] transition-colors tracking-wide">
              直接打开 Phantom FM
            </span>
          </button>
        </div>

        {/* Right Footer Terms */}
        <div className="mt-8 pt-6 border-t border-[rgba(255,255,255,0.05)] text-center lg:text-left">
          <p className="text-[10px] text-[#444] tracking-tight">
            Connecting indicates agreement to our <span className="text-[#666] underline cursor-pointer">Broadcast Terms</span> and <span className="text-[#666] underline cursor-pointer">Privacy Logic</span>.
          </p>
        </div>
      </div>

      {/* 3. Manual Side-Drawer */}
      <AnimatePresence>
        {showDrawer && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
            <div className="absolute inset-0" onClick={() => setShowDrawer(false)} />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md h-full bg-[#111111] border-l border-[rgba(255,255,255,0.08)] p-8 md:p-10 flex flex-col justify-between overflow-y-auto text-[#F5F5F0] font-serif z-50"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[rgba(255,255,255,0.08)] mb-6">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#888] font-bold block mb-1">
                      Equipment Manual
                    </span>
                    <h2 className="font-serif text-xl font-bold">关于 Phantom FM</h2>
                  </div>
                  <button 
                    onClick={() => setShowDrawer(false)}
                    className="p-1.5 hover:bg-white/5 rounded-full transition-colors cursor-pointer"
                    id="btn-close-drawer"
                  >
                    <X size={18} className="text-[#888] hover:text-white" />
                  </button>
                </div>

                <div className="space-y-6 text-sm leading-relaxed text-stone-400">
                  <div className="bg-[#181818] p-4 rounded border border-[rgba(255,255,255,0.05)] font-serif italic text-stone-300">
                    "这是您的 AI 私人广播站。通过经典收音机的复古物理调频面板，体验由 AI DJ 独家为您播送的个性化电台节目。"
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-[#F5F5F0] text-base mb-1.5 flex items-center gap-1.5">
                      <span className="text-[#FF4D00]">01.</span> AI 智能主持
                    </h3>
                    <p>
                      电台内置的 AI 主播 <strong>Claudio</strong> 会随时在话筒前迎接您。您可以自定义您的绰号、向 Claudio 投递留言，他将在音乐间歇用磁性、个性的语音当场呼唤您的名字、分享电台动态。
                    </p>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-[#F5F5F0] text-base mb-1.5 flex items-center gap-1.5">
                      <span className="text-[#FF4D00]">02.</span> 三方乐库登录
                    </h3>
                    <p>
                      通过登录您的<strong>网易云音乐</strong>或<strong>QQ 音乐</strong>账户，电台能够无缝调用您的 VIP 权益，播放高保真无损品质的原曲；未登录状态下，系统也将通过 YouTube 或公用降级流智能保障音乐连贯播放。
                    </p>
                  </div>

                  <div>
                    <h3 className="font-serif font-bold text-[#F5F5F0] text-base mb-1.5 flex items-center gap-1.5">
                      <span className="text-[#FF4D00]">03.</span> 物理调频面板 (Tuner)
                    </h3>
                    <p>
                      重新设计的 <strong>Model FM-801</strong> 控制台为您还原了老式金属旋钮、动态指针和晶体管刻度。随意拉动红色指针，即可在「Cozy Jazz Cafe」、「Sunset Lo-Fi」等四个主题频段间流转。
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[rgba(255,255,255,0.08)] mt-8 flex justify-center">
                <button
                  onClick={() => setShowDrawer(false)}
                  className="w-full py-3.5 bg-[#FF4D00] hover:bg-[#F5F5F0] hover:text-[#0A0A0A] text-[#0A0A0A] font-mono text-xs uppercase tracking-wider font-bold rounded-full transition-all cursor-pointer"
                >
                  Return To Faceplate
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

