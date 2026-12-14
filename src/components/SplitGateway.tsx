import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronUp, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import GatewayDesktop from './GatewayDesktop';
import { AcademyStage, DevStage } from './gatewayStages';
import { splitGatewayContent } from '../data/content';

// --- Main Gateway Component ---

export default function SplitGateway() {
  const [activeMobileZone, setActiveMobileZone] = useState<'academy' | 'dev' | null>(null);
  const navigate = useNavigate();
  
  const toggleMobileZone = (zone: 'academy' | 'dev', e: React.MouseEvent) => {
    // If user clicks directly on the actual active CTA navigation link, let it go through
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    setActiveMobileZone(prev => prev === zone ? null : zone);
  };

  return (
    <>
      {/* MOBILE GATEWAY LAYOUT (AWWWARDS-LEVEL TOUCH INTERFACE) */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="md:hidden relative w-full h-[100dvh] flex flex-col bg-[#000614] overflow-hidden select-none font-sans"
      >
        {/* CENTERPIECE */}
        <motion.div
          animate={{
            y: activeMobileZone === 'academy' ? "15vh" : activeMobileZone === 'dev' ? "-35vh" : "-50%",
            x: "-50%",
            opacity: activeMobileZone ? 0.15 : 1,
            scale: activeMobileZone ? 0.85 : 1,
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-[45%] left-1/2 z-50 text-center w-full px-6 pointer-events-none flex flex-col items-center"
        >
          <div className="flex items-center justify-center mb-2 mt-4">
            <Logo className="!h-24 sm:!h-32" />
          </div>
          <h1 className="font-['Space_Grotesk'] font-bold text-white text-[1.8rem] leading-[1.2] tracking-[-0.03em] whitespace-pre-line">
            {splitGatewayContent.mobile.titleLine1}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0291FA] to-[#253995] font-medium">{splitGatewayContent.mobile.titleHighlight}</span>
            {splitGatewayContent.mobile.titleLine2}
          </h1>
        </motion.div>

        {/* ACADEMY PANE */}
        <motion.div
          animate={{
            flex: activeMobileZone === 'academy' ? 1.8 : activeMobileZone === 'dev' ? 0.4 : 1,
            opacity: activeMobileZone === 'dev' ? 0.3 : 1
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => toggleMobileZone('academy', e)}
          className="relative w-full flex flex-col justify-center items-center z-10 overflow-hidden border-b border-white/5 cursor-pointer"
          style={{ background: 'linear-gradient(to bottom, rgba(2, 145, 250, 0.02), transparent)' }}
        >
          <motion.div 
            animate={{ opacity: activeMobileZone === 'academy' ? 1 : 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(circle at 50% 30%, rgba(2, 145, 250, 0.12), transparent 60%)' }}
          />
          <div className="absolute inset-0 pointer-events-none opacity-30">
             <AcademyStage active={activeMobileZone === 'academy'} />
          </div>
          
          <motion.div
            animate={{ y: activeMobileZone === 'academy' ? 0 : -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center z-10"
          >
            <motion.span 
              animate={{ 
                opacity: activeMobileZone === 'academy' ? 1 : 0.5,
                color: activeMobileZone === 'academy' ? '#0291FA' : '#FFFFFF'
              }}
              className="font-mono text-[0.6rem] tracking-[0.25em] uppercase mb-1.5"
            >
              {splitGatewayContent.mobile.academy.subtitle}
            </motion.span>
            
            <motion.h2 
              animate={{ 
                opacity: activeMobileZone === 'academy' ? 1 : 0.8,
                fontSize: activeMobileZone === 'academy' ? '2rem' : '1.6rem'
              }}
              className="font-['Space_Grotesk'] font-bold tracking-[-0.02em] text-white"
            >
              {splitGatewayContent.mobile.academy.title}
            </motion.h2>

            <motion.div
              animate={{ opacity: activeMobileZone === 'academy' ? 1 : 0.5 }}
              className="flex items-center gap-1.5 mt-1 font-mono text-[10px] text-white/40 tracking-wider uppercase"
            >
              <span className="w-1 h-1 rounded-full bg-[#0291FA]"></span> ACADEMY.SYS
            </motion.div>

            {/* TAP HINT — shown only when idle */}
            <motion.div
              animate={{
                opacity: activeMobileZone ? 0 : 1,
                y: activeMobileZone ? -8 : 0,
                pointerEvents: activeMobileZone ? 'none' : 'auto',
              }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center gap-1 mt-3"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronUp size={18} className="text-[#0291FA]/70" strokeWidth={2} />
              </motion.div>
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/30">Tap to enter</span>
            </motion.div>

            <motion.div
              animate={{
                height: activeMobileZone === 'academy' ? 'auto' : 0,
                opacity: activeMobileZone === 'academy' ? 1 : 0,
                scale: activeMobileZone === 'academy' ? 1 : 0.9,
                marginTop: activeMobileZone === 'academy' ? '1rem' : '0px'
              }}
              className="overflow-hidden flex items-center justify-center"
            >
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/academy');
                }}
                className="px-5 py-2.5 text-xs font-medium text-white bg-white/5 border border-white/10 rounded-full backdrop-blur-md flex items-center gap-2"
              >
                {splitGatewayContent.mobile.academy.cta} <span className="text-[#0291FA]">→</span>
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* DIVIDER WITH GLOW */}
        <motion.div
          animate={{ opacity: activeMobileZone ? 0 : 1 }}
          transition={{ duration: 0.4 }}
          className="relative w-full flex-shrink-0 h-[1px] z-20 pointer-events-none"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <motion.div
            animate={{ x: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-transparent via-[#0291FA]/50 to-transparent"
          />
        </motion.div>

        {/* DEVELOPMENT PANE */}
        <motion.div
          animate={{
            flex: activeMobileZone === 'dev' ? 1.8 : activeMobileZone === 'academy' ? 0.4 : 1,
            opacity: activeMobileZone === 'academy' ? 0.3 : 1
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => toggleMobileZone('dev', e)}
          className="relative w-full flex flex-col justify-center items-center z-10 overflow-hidden cursor-pointer"
          style={{ background: 'linear-gradient(to top, rgba(37, 57, 149, 0.02), transparent)' }}
        >
          <motion.div 
            animate={{ opacity: activeMobileZone === 'dev' ? 1 : 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(circle at 50% 70%, rgba(37, 57, 149, 0.12), transparent 60%)' }}
          />
          <div className="absolute inset-0 pointer-events-none opacity-50">
             <DevStage active={activeMobileZone === 'dev'} />
          </div>
          
          <motion.div
            animate={{ y: activeMobileZone === 'dev' ? 0 : 20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center z-10"
          >
            <motion.span 
              animate={{ 
                opacity: activeMobileZone === 'dev' ? 1 : 0.5,
                color: activeMobileZone === 'dev' ? '#253995' : '#FFFFFF'
              }}
              className="font-mono text-[0.6rem] tracking-[0.25em] uppercase mb-1.5"
            >
              {splitGatewayContent.mobile.dev.subtitle}
            </motion.span>
            
            <motion.h2 
              animate={{ 
                opacity: activeMobileZone === 'dev' ? 1 : 0.8,
                fontSize: activeMobileZone === 'dev' ? '2rem' : '1.6rem'
              }}
              className="font-['Space_Grotesk'] font-bold tracking-[-0.02em] text-white"
            >
              {splitGatewayContent.mobile.dev.title}
            </motion.h2>

            <motion.div
              animate={{ opacity: activeMobileZone === 'dev' ? 1 : 0.5 }}
              className="flex items-center gap-1.5 mt-1 font-mono text-[10px] text-white/40 tracking-wider uppercase"
            >
              <span className="w-1 h-1 rounded-full bg-[#253995]"></span> DEV_STUDIO.EXE
            </motion.div>

            {/* TAP HINT — shown only when idle */}
            <motion.div
              animate={{
                opacity: activeMobileZone ? 0 : 1,
                y: activeMobileZone ? 8 : 0,
                pointerEvents: activeMobileZone ? 'none' : 'auto',
              }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center gap-1 mt-3"
            >
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-white/30">Tap to enter</span>
              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronDown size={18} className="text-[#253995]/70" strokeWidth={2} />
              </motion.div>
            </motion.div>

            <motion.div
              animate={{
                height: activeMobileZone === 'dev' ? 'auto' : 0,
                opacity: activeMobileZone === 'dev' ? 1 : 0,
                scale: activeMobileZone === 'dev' ? 1 : 0.9,
                marginTop: activeMobileZone === 'dev' ? '1rem' : '0px'
              }}
              className="overflow-hidden flex items-center justify-center"
            >
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/studio');
                }}
                className="px-5 py-2.5 text-xs font-medium text-white bg-white/5 border border-white/10 rounded-full backdrop-blur-md flex items-center gap-2"
              >
                {splitGatewayContent.mobile.dev.cta} <span className="text-[#253995]">→</span>
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* DESKTOP GATEWAY LAYOUT (see GatewayDesktop.tsx) */}
      <GatewayDesktop />
    </>
  );
}
