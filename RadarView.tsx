import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, Smartphone, Laptop, Tablet, Network } from 'lucide-react';
import { User } from '../types.ts';
import { MOCK_USERS, NETWORK_NAME, USER_HANDLE } from '../constants.ts';

interface RadarViewProps {
  onUserSelect: (user: User) => void;
  scanning: boolean;
}

const RadarView: React.FC<RadarViewProps> = ({ onUserSelect, scanning }) => {
  const [visibleUsers, setVisibleUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!scanning) {
      setVisibleUsers([]);
      return;
    }

    // Simulate users appearing one by one
    const timeouts = MOCK_USERS.map((user, index) => {
      return setTimeout(() => {
        setVisibleUsers(prev => [...prev, user]);
      }, 500 + index * 1200);
    });

    return () => timeouts.forEach(clearTimeout);
  }, [scanning]);

  const getDeviceIcon = (device: string) => {
    if (device.toLowerCase().includes('mac') || device.toLowerCase().includes('laptop') || device.toLowerCase().includes('pc')) return <Laptop size={20} />;
    if (device.toLowerCase().includes('ipad') || device.toLowerCase().includes('tablet')) return <Tablet size={20} />;
    return <Smartphone size={20} />;
  };

  return (
    <div className="relative w-full h-[400px] md:h-[500px] flex items-center justify-center overflow-hidden bg-gray-900/50 rounded-3xl border border-white/10 backdrop-blur-sm">
      
      {/* Network Indicator Badge */}
      <div className="absolute top-4 right-4 z-30">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border backdrop-blur-md transition-colors duration-500 ${
            scanning 
            ? 'bg-green-900/40 border-green-500/50 text-green-400' 
            : 'bg-gray-800/40 border-gray-600/50 text-gray-500'
        }`}>
            <Network size={14} />
            <div className="flex flex-col leading-none">
                <span className="text-[10px] opacity-70">NETWORK</span>
                <span className="text-xs font-bold font-mono tracking-wide">{NETWORK_NAME}</span>
            </div>
            {scanning && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse ml-1"></span>}
        </div>
      </div>

      {/* Radar Rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={scanning ? { 
              opacity: [0, 0.3, 0],
              scale: [0.8, 2.5]
            } : { opacity: 0 }}
            transition={{
              repeat: Infinity,
              duration: 3,
              delay: i * 0.8,
              ease: "linear"
            }}
            className="absolute w-32 h-32 rounded-full border border-blue-500/30"
          />
        ))}
      </div>

      {/* Center - ME */}
      <div className="relative z-20 flex flex-col items-center">
        
        {/* Central Hub with Scanner */}
        <div className="relative">
            {scanning && (
                <div className="absolute -inset-3 rounded-full border-2 border-blue-500/20 border-t-blue-400 border-r-blue-400 animate-spin z-0" style={{ animationDuration: '1.5s' }} />
            )}
            
            <div className={`w-20 h-20 rounded-full bg-gradient-to-br flex items-center justify-center shadow-2xl z-10 transition-all duration-500 relative ${
                scanning ? 'from-blue-600 to-indigo-700 shadow-blue-500/50' : 'from-gray-700 to-gray-800'
            }`}>
              <Wifi size={32} className={`text-white ${scanning ? 'animate-pulse' : ''}`} />
            </div>
        </div>

        <div className="mt-3 flex flex-col items-center">
            <span className="px-3 py-1 bg-black/60 rounded-full text-xs font-medium text-blue-200 border border-white/10 backdrop-blur-md">
                You ({NETWORK_NAME})
            </span>
            <span className="text-[10px] text-gray-500 mt-1">{USER_HANDLE}</span>
        </div>
      </div>

      {/* Floating Users */}
      <AnimatePresence>
        {visibleUsers.map((user, index) => {
          // Calculate random but deterministic positions
          const angle = (index * (360 / MOCK_USERS.length)) * (Math.PI / 180);
          const radius = 120 + (index % 2) * 40; // Varying distances
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          return (
            <motion.button
              key={user.id}
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ opacity: 1, scale: 1, x, y }}
              exit={{ opacity: 0, scale: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onUserSelect(user)}
              className="absolute z-20 flex flex-col items-center group cursor-pointer"
              style={{ x: 0, y: 0 }} // Reset visual offset for transform
            >
              <div className="relative">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-600 group-hover:border-green-400 transition-colors bg-gray-800 shadow-lg">
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                </div>
                {user.status === 'receiving' && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
              <div className="mt-2 flex flex-col items-center text-center">
                <span className="text-sm font-medium text-gray-200 group-hover:text-white truncate max-w-[100px]">{user.name}</span>
                <span className="text-[10px] text-gray-400 flex items-center gap-1">
                  {getDeviceIcon(user.device)} {user.device}
                </span>
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>

      {!scanning && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 backdrop-blur-sm rounded-3xl">
          <div className="text-center">
            <Wifi size={40} className="mx-auto text-gray-600 mb-2" />
            <p className="text-gray-400 font-medium">Scanning Paused</p>
            <p className="text-gray-600 text-xs mt-1">Tap 'Discoverable' to scan {NETWORK_NAME}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RadarView;