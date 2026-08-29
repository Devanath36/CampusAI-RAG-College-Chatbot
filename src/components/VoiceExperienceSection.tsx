import React, { useState, useEffect } from 'react';
import { Mic, Volume2, Sparkles, AudioWaveform as Waveform, Radio, Check, Play, Square } from 'lucide-react';

export const VoiceExperienceSection: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    let timer: any;
    if (isListening) {
      // Step through the voice cycle
      setActiveStep(1); // Speech Recognition
      timer = setTimeout(() => {
        setActiveStep(2); // Question
        setTimeout(() => {
          setActiveStep(3); // AI Answer
          setTimeout(() => {
            setActiveStep(4); // Listen
            setIsPlayingAudio(true);
            setTimeout(() => {
              setIsPlayingAudio(false);
              setIsListening(false);
            }, 3500);
          }, 1200);
        }, 1200);
      }, 1500);
    } else {
      setActiveStep(0);
      setIsPlayingAudio(false);
    }

    return () => clearTimeout(timer);
  }, [isListening]);

  const toggleVoiceMode = () => {
    setIsListening(!isListening);
  };

  const steps = [
    { title: 'Speak', icon: '🎤', desc: 'Speak your question naturally in plain language' },
    { title: 'Speech Recognition', icon: '⚡', desc: 'Real-time noise filtering and phoneme parsing' },
    { title: 'Question', icon: '📝', desc: 'Intent classification & institutional retrieval' },
    { title: 'AI Answer', icon: '✨', desc: 'Source-grounded synthesis from official handbooks' },
    { title: 'Listen', icon: '🔊', desc: 'Natural speech audio response playback' },
  ];

  return (
    <section 
      id="voice-experience" 
      className="py-20 bg-[#FAFAF9] border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            06. MULTIMODAL AUDIO
          </div>
          <h2 
            id="voice-experience-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            Ask Naturally
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            Hands-free conversational access to campus knowledge. Speak your question and receive instant synthesized spoken answers grounded in institutional documents.
          </p>
        </div>

        {/* Big Interactive Microphone Hub Visual */}
        <div className="bg-white rounded-xs border border-stone-300 p-8 sm:p-12 shadow-xs relative overflow-hidden mb-12">
          
          <div className="flex flex-col items-center text-center space-y-8">
            
            {/* Center Pulsing Microphone Visual */}
            <div className="relative flex items-center justify-center">
              
              {/* Expanding Ripple Rings when listening */}
              {isListening && (
                <>
                  <div className="absolute w-40 h-40 rounded-full border border-stone-400/40 animate-ping opacity-60 pointer-events-none" />
                  <div className="absolute w-52 h-52 rounded-full border border-stone-300 animate-pulse pointer-events-none" />
                </>
              )}

              {/* Main Circular Button */}
              <button
                type="button"
                id="voice-mic-main-trigger"
                onClick={toggleVoiceMode}
                className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all duration-300 focus:outline-none shadow-xs border ${
                  isListening
                    ? 'bg-stone-900 text-white scale-105 border-stone-900'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-900 border-stone-300'
                }`}
                title={isListening ? "Click to stop listening" : "Click to simulate voice interaction"}
              >
                {isListening ? (
                  <>
                    <Square className="w-7 h-7 fill-white stroke-none mb-1 text-white" />
                    <span className="text-[10px] font-mono font-bold tracking-wider uppercase">LISTENING</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-8 h-8 mb-1 text-blue-700" />
                    <span className="text-[10px] font-mono font-bold tracking-wider text-stone-700">TAP TO SPEAK</span>
                  </>
                )}
              </button>
            </div>

            {/* Audio Waveform Simulator Bars */}
            <div className="flex items-center justify-center gap-1.5 h-12 w-full max-w-md">
              {Array.from({ length: 24 }).map((_, i) => {
                const isWaveActive = isListening || isPlayingAudio;
                const heights = [8, 14, 28, 18, 36, 22, 10, 32, 16, 26, 38, 20, 12, 30, 24, 16, 34, 18, 12, 28, 14, 22, 10, 6];
                const height = isWaveActive ? heights[i % heights.length] : 6;
                return (
                  <div
                    key={i}
                    style={{ height: `${height}px` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      isWaveActive
                        ? isPlayingAudio
                          ? 'bg-blue-700'
                          : 'bg-stone-900'
                        : 'bg-stone-300'
                    }`}
                  />
                );
              })}
            </div>

            {/* Live Interactive Transcription Prompt Banner */}
            <div className="w-full max-w-xl p-4 rounded-xs bg-[#FAFAF9] border border-stone-300 text-center">
              {activeStep === 0 && (
                <p className="text-xs sm:text-sm text-stone-600">
                  Try asking: <span className="text-stone-900 font-semibold font-mono">"What are the hostel night curfew timings and gate pass rules?"</span>
                </p>
              )}
              {activeStep === 1 && (
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-stone-900 font-semibold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-blue-700"></span>
                  Processing acoustic stream & speech-to-text...
                </div>
              )}
              {activeStep === 2 && (
                <div className="text-xs sm:text-sm text-stone-900 font-mono">
                  <span className="text-stone-500">Transcribed: </span>
                  "What are the hostel night curfew timings and gate pass rules?"
                </div>
              )}
              {activeStep === 3 && (
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-blue-700 font-bold">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  Retrieving Handbook § 4.12 & Synthesizing Grounded Answer...
                </div>
              )}
              {activeStep === 4 && (
                <div className="text-xs sm:text-sm text-stone-900 font-medium flex items-center justify-center gap-2">
                  <Volume2 className="w-4 h-4 text-blue-700" />
                  <span>Spoken Answer: "Resident students must enter by 21:00 hrs. Overnight passes require 24-hour advance digital portal approval."</span>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Continuous Voice Flow Visual Stepper: Speak -> Recognition -> Question -> AI Answer -> Listen */}
        <div className="space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-stone-500 font-semibold text-center">
            Multimodal Interaction Sequence
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {steps.map((s, index) => {
              const isCurrent = activeStep === index;
              return (
                <div
                  key={index}
                  className={`p-4 rounded-xs border text-center transition-all ${
                    isCurrent
                      ? 'bg-white border-stone-900 shadow-sm ring-1 ring-stone-900'
                      : 'bg-white border-stone-200 shadow-xs'
                  }`}
                >
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <h3 className={`text-xs font-serif font-bold ${isCurrent ? 'text-stone-900' : 'text-stone-800'}`}>
                    {s.title}
                  </h3>
                  <p className="text-[11px] text-stone-500 mt-1 leading-snug">
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};
