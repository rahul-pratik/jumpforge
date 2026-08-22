import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Check, Trash2, AlertCircle } from 'lucide-react';
import { useSpeechToText, isSpeechRecognitionSupported } from '../utils/speech';

interface VoiceWorkoutNotesProps {
  initialNotes?: string;
  onSaveNotes: (notes: string) => void;
  placeholder?: string;
  label?: string;
  compact?: boolean;
}

export const VoiceWorkoutNotes: React.FC<VoiceWorkoutNotesProps> = ({
  initialNotes = '',
  onSaveNotes,
  placeholder = 'Record ground contact feel, fatigue, penultimate velocity, or shoes...',
  label = 'Daily Workout Notes',
  compact = false,
}) => {
  const [notes, setNotes] = useState(initialNotes);
  const [isSaved, setIsSaved] = useState(false);
  const [showSpeechTips, setShowSpeechTips] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    isListening,
    isSupported,
    interimText,
    error: speechError,
    startListening,
    stopListening,
  } = useSpeechToText({
    continuous: true,
    interimResults: true,
    onResult: (spokenText) => {
      // Append spoken text to current notes cleanly
      setNotes((prevNotes) => {
        const trimmed = prevNotes.trim();
        if (!trimmed) return spokenText;
        // Avoid duplicating exact phrase if appended
        if (trimmed.endsWith(spokenText) || trimmed.includes(spokenText)) {
          return prevNotes;
        }
        return `${trimmed} ${spokenText}`;
      });
      setIsSaved(false);
    },
  });

  // Re-sync with initialNotes prop if it updates externally
  useEffect(() => {
    setNotes(initialNotes);
  }, [initialNotes]);

  const handleToggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSave = () => {
    if (isListening) {
      stopListening();
    }
    onSaveNotes(notes);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleClear = () => {
    if (isListening) {
      stopListening();
    }
    setNotes('');
    setIsSaved(false);
  };

  const quickPromptPhrases = [
    'Hit 32in standing vert today feeling explosive',
    'Penultimate step plant velocity was fast',
    'Hamstrings felt slightly tight during 3rd set',
    'Clean rim touches with zero knee soreness',
  ];

  const handleInsertPrompt = (phrase: string) => {
    setNotes((prev) => (prev.trim() ? `${prev.trim()}. ${phrase}` : phrase));
    setIsSaved(false);
  };

  return (
    <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5 space-y-2.5 shadow-lg relative">
      {/* Header with Hands-Free Web Speech Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider font-display flex items-center gap-1.5">
            <span>{label}</span>
          </label>
          {isSupported && (
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-neutral-900 border border-neutral-800 text-neutral-400">
              Web Speech API
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {isSaved && (
            <span className="text-[10px] text-white font-mono font-bold flex items-center gap-1 animate-fadeIn">
              <Check className="w-3 h-3 stroke-[3]" />
              Saved
            </span>
          )}

          {/* Voice Dictation Toggle Button */}
          {isSupported ? (
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`text-xs font-mono px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse border border-red-400 shadow-red-900/50'
                  : 'bg-neutral-900 hover:bg-neutral-850 text-white border border-neutral-750 hover:border-neutral-600'
              }`}
              title={isListening ? 'Stop voice dictation' : 'Start speaking workout notes (Hands-Free)'}
            >
              {isListening ? (
                <>
                  <MicOff className="w-3.5 h-3.5 animate-spin" />
                  <span>Stop Dictating</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-neutral-300" />
                  <span>Voice Note</span>
                </>
              )}
            </button>
          ) : (
            <span className="text-[9px] font-mono text-neutral-500">
              Mic not supported
            </span>
          )}
        </div>
      </div>

      {/* Real-time Listening Waveform / Status Bar when recording */}
      {isListening && (
        <div className="bg-red-950/40 border border-red-800/60 rounded-xl p-2.5 flex items-center justify-between text-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5 h-3">
              <span className="w-1 bg-red-400 rounded-full h-3 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 bg-red-400 rounded-full h-2 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 bg-red-400 rounded-full h-4 animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="w-1 bg-red-400 rounded-full h-2 animate-bounce" style={{ animationDelay: '450ms' }} />
            </div>
            <span className="text-red-200 font-mono font-bold text-[11px]">
              Listening hands-free... Speak your notes clearly
            </span>
          </div>
          <button
            type="button"
            onClick={stopListening}
            className="text-[10px] font-mono bg-red-900/80 hover:bg-red-800 text-white px-2 py-0.5 rounded cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {/* Speech Error Banner */}
      {speechError && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-2 flex items-center gap-2 text-xs text-neutral-300 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-[11px] leading-tight">{speechError}</span>
        </div>
      )}

      {/* Interactive Textarea & Interim Speech Stream */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          rows={compact ? 2 : 3}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setIsSaved(false);
          }}
          placeholder={placeholder}
          className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white resize-none font-sans leading-relaxed"
        />

        {/* Live Interim Speech Preview Overlay */}
        {isListening && interimText && (
          <div className="mt-1 bg-neutral-900/90 border border-neutral-800 rounded-lg p-2 text-xs text-neutral-300 italic flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-neutral-400 shrink-0 animate-pulse" />
            <span className="truncate">"{interimText}"</span>
          </div>
        )}
      </div>

      {/* Quick Prompt Ideas & Actions */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowSpeechTips(!showSpeechTips)}
            className="text-[10px] font-mono text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3 h-3 text-neutral-400" />
            <span>{showSpeechTips ? 'Hide Voice Prompts' : 'Voice Ideas'}</span>
          </button>

          {notes.trim().length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="text-[10px] font-mono text-neutral-400 hover:text-white flex items-center gap-0.5 cursor-pointer ml-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="bg-white hover:bg-neutral-200 text-black text-xs font-bold px-3.5 py-1.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Save Notes</span>
        </button>
      </div>

      {/* Suggested Voice Dictation Prompts */}
      {showSpeechTips && (
        <div className="bg-black/60 border border-neutral-850 rounded-xl p-2.5 space-y-1.5 animate-fadeIn">
          <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block font-bold">
            Tap to insert or speak these post-workout cues:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {quickPromptPhrases.map((phrase, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleInsertPrompt(phrase)}
                className="text-[10px] bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 rounded-lg px-2 py-1 transition-colors text-left cursor-pointer"
              >
                + "{phrase}"
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
