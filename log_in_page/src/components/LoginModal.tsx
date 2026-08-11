import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Smartphone, QrCode, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { LoginPlatform } from '../types';

interface LoginModalProps {
  platform: LoginPlatform;
  onClose: () => void;
  onLoginSuccess: (platform: 'netease' | 'qq', nickname: string) => void;
}

export default function LoginModal({ platform, onClose, onLoginSuccess }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<'qr' | 'sms'>('qr');
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!platform) return null;

  const isNetease = platform === 'netease';
  const platformName = isNetease ? '网易云音乐' : 'QQ 音乐';
  const accentColor = isNetease ? '#ff5500' : '#1db954';

  const handleSendCode = () => {
    if (!phone) return;
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      alert('【Phantom FM】验证码已发送（模拟）：1208');
      setSmsCode('1208');
    }, 1000);
  };

  const handleSubmitSms = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
      setTimeout(() => {
        onLoginSuccess(platform, phone.startsWith('1') ? `用户_${phone.slice(-4)}` : 'PhantomListener');
      }, 1500);
    }, 1200);
  };

  const handleSimulateQrScan = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
      setTimeout(() => {
        onLoginSuccess(platform, isNetease ? '网易云高级会员' : 'QQ音乐听众');
      }, 1500);
    }, 1200);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
        {/* Modal container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full max-w-md bg-[#f5f4f0] text-[#2d2c2a] border-2 border-stone-400 rounded-lg shadow-xl overflow-hidden font-sans"
        >
          {/* Accent top bar */}
          <div 
            className="h-2 w-full transition-colors duration-500" 
            style={{ backgroundColor: accentColor }}
          />

          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-stone-300 bg-[#ebeae6]">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-stone-500 block">
                Model FM-801 Secure Link
              </span>
              <h3 className="font-serif text-lg font-bold">
                授权登录 {platformName}
              </h3>
            </div>
            <button 
              onClick={onClose}
              className="p-1 hover:bg-stone-300 rounded-full transition-colors"
              id="btn-close-modal"
            >
              <X size={18} className="text-stone-600" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-stone-200 bg-[#f0efe9]">
            <button
              onClick={() => setActiveTab('qr')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-all ${
                activeTab === 'qr' 
                  ? 'bg-[#f5f4f0] border-b-2 border-transparent font-bold text-stone-900 shadow-sm' 
                  : 'text-stone-500 hover:text-stone-800'
              }`}
              style={activeTab === 'qr' ? { borderBottomColor: accentColor } : {}}
              id="tab-qr"
            >
              <QrCode size={16} />
              扫码登录
            </button>
            <button
              onClick={() => setActiveTab('sms')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-all ${
                activeTab === 'sms' 
                  ? 'bg-[#f5f4f0] border-b-2 border-transparent font-bold text-stone-900 shadow-sm' 
                  : 'text-stone-500 hover:text-stone-800'
              }`}
              style={activeTab === 'sms' ? { borderBottomColor: accentColor } : {}}
              id="tab-sms"
            >
              <Smartphone size={16} />
              短信登录
            </button>
          </div>

          {/* Content Area */}
          <div className="p-6">
            {success ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
                  <CheckCircle2 size={36} className="text-emerald-500 animate-bounce" />
                </div>
                <h4 className="font-serif text-xl font-bold mb-1 text-stone-950">授权成功</h4>
                <p className="text-sm text-stone-500 font-mono">Connecting to Phantom FM broadcast channel...</p>
              </motion.div>
            ) : activeTab === 'qr' ? (
              <div className="flex flex-col items-center">
                {/* Vintage Styled Mock QR Code */}
                <div className="relative p-3 bg-white border border-stone-300 rounded-md shadow-inner mb-4 group overflow-hidden">
                  {/* Decorative corner accents */}
                  <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2" style={{ borderColor: accentColor }}></div>
                  <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2" style={{ borderColor: accentColor }}></div>
                  <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2" style={{ borderColor: accentColor }}></div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2" style={{ borderColor: accentColor }}></div>
                  
                  {/* QR Core Graphic */}
                  <div className="w-40 h-40 flex flex-wrap p-1 gap-1 items-center justify-center relative">
                    {/* Top-left locator block */}
                    <div className="absolute top-1 left-1 w-11 h-11 border-4 border-stone-900 bg-white p-1">
                      <div className="w-full h-full bg-stone-900" />
                    </div>
                    {/* Top-right locator block */}
                    <div className="absolute top-1 right-1 w-11 h-11 border-4 border-stone-900 bg-white p-1">
                      <div className="w-full h-full bg-stone-900" />
                    </div>
                    {/* Bottom-left locator block */}
                    <div className="absolute bottom-1 left-1 w-11 h-11 border-4 border-stone-900 bg-white p-1">
                      <div className="w-full h-full bg-stone-900" />
                    </div>
                    
                    {/* Center branding icon badge */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#f5f4f0] border border-stone-300 p-1.5 rounded-sm z-10">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-black" style={{ backgroundColor: accentColor }}>
                        📻
                      </div>
                    </div>

                    {/* Randomized QR pixel blocks using an grid */}
                    <div className="grid grid-cols-12 gap-0.5 w-full h-full opacity-80 mt-1">
                      {Array.from({ length: 144 }).map((_, i) => {
                        // Skip locator block regions
                        const row = Math.floor(i / 12);
                        const col = i % 12;
                        const isLocator = (row < 4 && col < 4) || (row < 4 && col >= 8) || (row >= 8 && col < 4);
                        if (isLocator) return <div key={i} className="w-full h-full bg-transparent" />;
                        
                        // Fake pixel distribution
                        const filled = (Math.sin(i * 13) + Math.cos(i * 37)) > 0;
                        return (
                          <div 
                            key={i} 
                            className={`w-full h-full rounded-2xs ${filled ? 'bg-stone-800' : 'bg-transparent'}`} 
                          />
                        );
                      })}
                    </div>

                    {/* Scanning Laser Sweep */}
                    <motion.div 
                      animate={{ top: ['0%', '100%', '0%'] }}
                      transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                      className="absolute left-0 right-0 h-[2px] opacity-75 pointer-events-none"
                      style={{ backgroundColor: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
                    />
                  </div>
                </div>

                <p className="text-center text-xs text-stone-500 mb-6 font-medium">
                  请使用 <span className="font-bold text-stone-700">{platformName} App</span> 扫一扫授权登录
                </p>

                {/* Simulate Success Action */}
                <button
                  type="button"
                  onClick={handleSimulateQrScan}
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded border-2 font-mono text-xs font-semibold bg-[#e6e5e0] hover:bg-[#dcdbd4] border-stone-400 active:bg-stone-300 transition-all text-stone-700 cursor-pointer"
                  id="btn-simulate-scan"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="animate-spin" size={14} />
                      正在对接 FM 信道...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={14} style={{ color: accentColor }} />
                      点击这里：模拟扫码成功登录
                    </>
                  )}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitSms} className="space-y-4 font-sans">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-stone-500 mb-1">
                    手机号码 / Mobile Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      placeholder="请输入 11 位手机号"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                      className="w-full bg-[#faf9f5] border border-stone-300 rounded px-3 py-2 text-sm text-stone-900 focus:outline-none focus:border-stone-500 font-mono tracking-wide"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-stone-500 mb-1">
                    短信验证码 / SMS Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="4位验证码"
                      maxLength={4}
                      value={smsCode}
                      onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 bg-[#faf9f5] border border-stone-300 rounded px-3 py-2 text-sm text-stone-900 focus:outline-none focus:border-stone-500 font-mono text-center tracking-widest text-lg"
                    />
                    <button
                      type="button"
                      onClick={handleSendCode}
                      disabled={isSending || phone.length < 11}
                      className="px-3 py-2 bg-stone-200 hover:bg-stone-300 disabled:opacity-50 disabled:hover:bg-stone-200 rounded border border-stone-400 font-mono text-xs font-bold text-stone-700 transition-colors cursor-pointer"
                    >
                      {isSending ? '发送中...' : '发送验证码'}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || phone.length < 11 || smsCode.length < 4}
                    className="w-full text-white font-medium py-3 px-4 rounded shadow-md hover:shadow-lg active:scale-[0.99] transition-all disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                    style={{ backgroundColor: accentColor }}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="animate-spin" size={16} />
                        认证中...
                      </>
                    ) : (
                      '确认授权并调频'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Dialog Info Footer */}
          <div className="px-6 py-3 border-t border-stone-200 bg-[#ebeae6] flex justify-between items-center text-[10px] text-stone-500 font-mono">
            <span className="flex items-center gap-1">
              <ShieldCheck size={12} className="text-stone-400" />
              128-bit Analog Token Encrypted
            </span>
            <span>PHANTOM SYNC v1.0</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
