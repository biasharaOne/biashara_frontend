'use client';

import { motion } from 'framer-motion';

export const SplashScreen = () => {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-colors duration-500 overflow-hidden">
      {/* Background Blobs (Themed) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px] opacity-60" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neutral-500/5 rounded-full blur-[100px] opacity-60" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 1,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-10 flex flex-col items-center space-y-8"
      >
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-[1.5px] border-primary/10 border-t-primary animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="size-2 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
        
        <div className="flex flex-col items-center space-y-2">
          <h1 className="text-xl font-heading font-bold tracking-[0.2em] text-foreground uppercase">
            Biashara
          </h1>
          <div className="h-[1px] w-8 bg-primary/30" />
        </div>
      </motion.div>
    </div>
  );
};
