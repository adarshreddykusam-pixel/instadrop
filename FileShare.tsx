import React, { useRef, useState } from 'react';
import { Upload, X, File as FileIcon, Sparkles, Share2 } from 'lucide-react';
import { analyzeImageForCaption } from '../services/geminiService.ts';
import { GeminiAnalysis } from '../types.ts';
import { USER_INSTAGRAM_URL } from '../constants.ts';

interface FileShareProps {
  onFileSelect: (file: File | null) => void;
  onCaptionChange: (caption: string) => void;
}

const FileShare: React.FC<FileShareProps> = ({ onFileSelect, onCaptionChange }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      onFileSelect(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setPreview(base64);

        // Analyze with Gemini
        if (file.type.startsWith('image/')) {
          setAnalyzing(true);
          const base64Data = base64.split(',')[1];
          const result = await analyzeImageForCaption(base64Data, file.type);
          setAnalysis(result);
          onCaptionChange(result.caption);
          setAnalyzing(false);
        } else {
            const defaultCaption = `Sharing ${file.name} with you!`;
            setAnalysis({ caption: defaultCaption, hashtags: ['#fileshare'] });
            onCaptionChange(defaultCaption);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setAnalysis(null);
    onFileSelect(null);
    onCaptionChange('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleNativeShare = async () => {
    if (!selectedFile || !analysis) return;

    const shareData = {
        title: 'InstaDrop Share',
        text: `${analysis.caption} \n\nConnect with me: ${USER_INSTAGRAM_URL} \n\n${analysis.hashtags.join(' ')}`,
        files: [selectedFile],
        url: USER_INSTAGRAM_URL // Some browsers prioritize this
    };

    try {
        if (navigator.share && navigator.canShare(shareData)) {
            await navigator.share(shareData);
        } else {
            alert("Native sharing not supported on this browser/device combination. Try the simulation mode below!");
        }
    } catch (err) {
        console.error("Error sharing:", err);
    }
  };

  if (selectedFile) {
    return (
      <div className="w-full bg-gray-800/50 rounded-2xl p-4 border border-white/10">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Sparkles className="text-yellow-400" size={18} />
            Ready to Drop
          </h3>
          <button onClick={clearFile} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
            <div className="relative group w-32 h-32 md:w-40 md:h-40 flex-shrink-0 bg-gray-900 rounded-xl overflow-hidden border border-gray-700">
            {preview ? (
                fileInputRef.current?.files?.[0].type.startsWith('image/') ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                    <FileIcon size={32} />
                    <span className="text-xs mt-2 px-2 text-center truncate w-full">{selectedFile.name}</span>
                </div>
                )
            ) : null}
            </div>

            <div className="flex-1 space-y-4">
            {analyzing ? (
                <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                <div className="text-xs text-blue-300">Gemini is analyzing your file...</div>
                </div>
            ) : analysis ? (
                <div className="space-y-3">
                    <div className="bg-gray-700/50 p-3 rounded-lg border border-white/5">
                        <p className="text-gray-200 text-sm italic">"{analysis.caption}"</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {analysis.hashtags.map(tag => (
                                <span key={tag} className="text-xs text-blue-400">{tag}</span>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400 bg-black/20 p-2 rounded">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        Includes Profile: @adarshkusam
                    </div>
                    
                    <button 
                        onClick={handleNativeShare}
                        className="w-full py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                    >
                        <Share2 size={18} />
                        Share via System / AirDrop
                    </button>
                </div>
            ) : null}
            </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={() => fileInputRef.current?.click()}
      className="w-full h-32 border-2 border-dashed border-gray-600 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-500/5 transition-all group"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange}
        className="hidden" 
      />
      <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        <Upload className="text-blue-400" size={24} />
      </div>
      <p className="text-gray-400 font-medium group-hover:text-blue-300 transition-colors">Tap to select a file</p>
    </div>
  );
};

export default FileShare;