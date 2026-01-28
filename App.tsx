import React, { useState } from 'react';
import { Share2, Send, CheckCircle2 } from 'lucide-react';
import RadarView from './components/RadarView.tsx';
import FileShare from './components/FileShare.tsx';
import { User } from './types.ts';
import { motion, AnimatePresence } from 'framer-motion';

const App: React.FC = () => {
  const [scanning, setScanning] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [caption, setCaption] = useState<string>('');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  const handleUserSelect = (user: User) => {
    if (!selectedFile) {
      setNotification({ message: 'Select a file first!', type: 'info' });
      return;
    }
    
    // Simulate sending
    setNotification({ message: `Sending to ${user.name}...`, type: 'info' });
    
    setTimeout(() => {
        setNotification({ message: `Sent to ${user.name}!`, type: 'success' });
    }, 2000);
  };

  const clearNotification = () => setNotification(null);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center relative overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-2xl px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Share2 size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">InstaDrop</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl px-4 pb-12 flex flex-col gap-6 z-10">
        
        {/* Intro Text */}
        <div className="text-center py-4">
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                Share with Style
            </h2>
            <p className="text-gray-400 mt-2 text-sm max-w-md mx-auto">
                Drop files to nearby devices. AI generates the caption. Your Instagram is automatically attached.
            </p>
        </div>

        {/* File Selection Area */}
        <FileShare 
            onFileSelect={setSelectedFile}
            onCaptionChange={setCaption}
        />

        {/* Radar / Visibility Toggle */}
        <div className="space-y-4">
            <div className="flex justify-between items-center px-2">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Nearby Devices</h3>
                <button 
                    onClick={() => setScanning(!scanning)}
                    className={`text-xs px-3 py-1 rounded-full transition-all ${
                        scanning 
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50' 
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                >
                    {scanning ? 'Discoverable: ON' : 'Tap to Scan'}
                </button>
            </div>
            
            <RadarView 
                scanning={scanning} 
                onUserSelect={handleUserSelect}
            />
            
            {scanning && (
                <p className="text-center text-xs text-gray-500 mt-2">
                    Tap a user above to simulate a drop, or use the "Share via System" button in the file card for real AirDrop.
                </p>
            )}
        </div>

      </main>

      {/* Notification Toast */}
      <AnimatePresence>
        {notification && (
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
            >
                <div className={`px-6 py-3 rounded-full shadow-2xl backdrop-blur-md border border-white/10 flex items-center gap-3 ${
                    notification.type === 'success' ? 'bg-green-500/90 text-white' : 'bg-gray-800/90 text-white'
                }`}>
                    {notification.type === 'success' ? <CheckCircle2 size={18} /> : <Send size={18} />}
                    <span className="font-medium">{notification.message}</span>
                    <button onClick={clearNotification} className="ml-2 opacity-50 hover:opacity-100">
                        <span className="sr-only">Close</span>
                        &times;
                    </button>
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;