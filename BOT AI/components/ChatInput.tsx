
import React, { useState, useRef } from 'react';
import { Camera, Send, Image as ImageIcon, X } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string, image?: string) => void;
  disabled: boolean;
  isDarkMode: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled, isDarkMode }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if ((text.trim() || image) && !disabled) {
      onSend(text, image || undefined);
      setText('');
      setImage(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-xl'} border-2 p-4 sm:p-6 rounded-[2.5rem] relative transition-all duration-500`}>
      {image && (
        <div className="mb-4 relative inline-block">
          <img src={image} alt="Preview" className="h-28 w-auto rounded-2xl border-2 border-yellow-400 shadow-xl" />
          <button 
            onClick={() => setImage(null)}
            className="absolute -top-3 -right-3 bg-rose-500 text-white rounded-full p-2 shadow-xl hover:bg-rose-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      )}
      
      <div className="flex items-center gap-3">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className={`${isDarkMode ? 'text-zinc-500 hover:text-yellow-400 hover:bg-zinc-800' : 'text-slate-400 hover:text-yellow-500 hover:bg-slate-50'} p-4 rounded-2xl transition-all flex-shrink-0`}
        >
          <ImageIcon size={26} />
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
        
        <div className="relative flex-1">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Tulis PR atau konsep yang bikin bingung..."
            rows={1}
            disabled={disabled}
            className={`w-full py-4 bg-transparent border-none focus:ring-0 ${isDarkMode ? 'text-white' : 'text-slate-900'} font-bold placeholder-zinc-500 resize-none min-h-[56px] max-h-40 text-lg scrollbar-hide`}
          />
        </div>

        <button
          onClick={handleSend}
          disabled={(!text.trim() && !image) || disabled}
          className={`p-4 rounded-2xl transition-all duration-300 flex-shrink-0 ${
            (!text.trim() && !image) || disabled 
              ? `${isDarkMode ? 'bg-zinc-800 text-zinc-600' : 'bg-slate-100 text-slate-300'} cursor-not-allowed` 
              : 'bg-yellow-400 text-black hover:bg-yellow-300 shadow-[0_10px_30px_rgba(250,204,21,0.3)] active:scale-90'
          }`}
        >
          <Send size={26} />
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
