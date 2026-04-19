import React, { useRef, useEffect, useState } from 'react';
import { X, Download, Share2, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  contestant: any;
  onClose: () => void;
}

export default function CertificateGenerator({ contestant, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  // You should replace this URL with your actual uploaded certificate image path
  const certificateUrl = 'https://iili.io/Bg6K1eI.png';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsImageLoaded(false);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = certificateUrl;

    img.onload = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Background Image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Name - Centered Sans-Serif
      // The template has a line around y=520
      // Adjusted from 510 to 505 (5px up)
      ctx.font = '700 85px "Inter", "Hind Siliguri", sans-serif'; 
      ctx.fillStyle = '#1e3a8a'; // Dark blue matches the template headers
      ctx.textAlign = 'center';
      ctx.fillText(contestant.name.toUpperCase(), canvas.width / 2, 505);

      // Footer - Score and Date
      ctx.font = '600 24px "Inter"';
      ctx.fillStyle = '#64748b';
      
      setIsImageLoaded(true);
    };
  }, [contestant]);

  const download = () => {
    if (!isImageLoaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `Certificate_${contestant.name}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vibrant-dark/90 backdrop-blur-md font-bengali">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-vibrant-bg rounded-[2.5rem] overflow-hidden max-w-4xl w-full relative shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border-4 border-dashed border-vibrant-yellow p-4 md:p-8"
      >
        {/* Decorative Certificate Elements */}
        <div className="absolute top-8 left-8 w-16 h-16 border-t-8 border-l-8 border-vibrant-red rounded-tl-3xl pointer-events-none"></div>
        <div className="absolute top-8 right-8 w-16 h-16 border-t-8 border-r-8 border-vibrant-red rounded-tr-3xl pointer-events-none"></div>
        <div className="absolute bottom-8 left-8 w-16 h-16 border-b-8 border-l-8 border-vibrant-red rounded-bl-3xl pointer-events-none"></div>
        <div className="absolute bottom-8 right-8 w-16 h-16 border-b-8 border-r-8 border-vibrant-red rounded-br-3xl pointer-events-none"></div>

        <div className="absolute top-8 right-8 z-10 flex gap-2">
          <button 
            onClick={onClose}
            className="p-3 bg-vibrant-dark text-white rounded-2xl hover:bg-vibrant-red shadow-xl transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-4 md:p-8 flex flex-col items-center">
          <div className="relative aspect-[1414/1000] w-full bg-white shadow-2xl rounded-xl overflow-hidden border-8 border-white">
            <canvas 
              ref={canvasRef} 
              width={1414} 
              height={1000} 
              className="w-full h-auto"
            />
          </div>
          
          <div className="mt-12 flex flex-col md:flex-row items-center justify-between gap-8 w-full max-w-2xl">
            <div className="text-center md:text-left">
              <h3 className="text-3xl font-black mb-2 text-vibrant-dark uppercase tracking-tighter">{contestant.name}</h3>
              <p className="text-vibrant-dark/50 font-medium">আপনার ডিজিটাল সনদটি সফলভাবে তৈরি হয়েছে।</p>
            </div>
            <button 
              onClick={download}
              disabled={!isImageLoaded}
              className={`w-full md:w-auto px-10 py-5 rounded-full font-black text-xl flex items-center justify-center gap-3 transition-all active:scale-95 uppercase tracking-widest ${
                isImageLoaded 
                ? 'bg-vibrant-red text-white hover:bg-vibrant-red/90 shadow-2xl shadow-vibrant-red/20' 
                : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
              }`}
            >
              {isImageLoaded ? (
                <>
                  <Download size={28} />
                  ডাউনলোড
                </>
              ) : (
                <>
                  <Loader2 size={28} className="animate-spin" />
                  লোডিং...
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
