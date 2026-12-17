"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import {
  Bot,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
  Trash2,
  Sparkles,
  Loader2,
  Square,
} from "lucide-react";

const STARTER_PROMPTS = [
  "Explain this topic simply",
  "Create a quick 3-question quiz",
  "How do I download PDF notes?",
];

function cleanTextForSpeech(text = "") {
  return String(text)
    .replace(/```[\s\S]*?```/g, "code snippet omitted")
    .replace(/[*_`#>]/g, "")
    .replace(/\n+/g, ". ")
    .trim();
}

export default function VoiceAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm your LearnCraft Voice Assistant. Tap the mic to speak or type a question anytime.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      setSpeechSupported(!!SpeechRecognition);
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      stopSpeaking();
      const cleaned = cleanTextForSpeech(text);
      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.rate = 1.02;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [stopSpeaking]
  );

  const sendMessage = useCallback(
    async (textToSend) => {
      const trimmed = (textToSend ?? input).trim();
      if (!trimmed || loading) return;

      setVoiceError("");
      const nextMessages = [...messages, { role: "user", content: trimmed }];
      setMessages(nextMessages);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextMessages,
            context: `Page: ${pathname || "/"}`,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Assistant request failed");

        const reply = data.reply || "Sorry, I couldn't process that.";
        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);

        if (autoSpeak) {
          speakText(reply);
        }
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `I ran into an error: ${err.message}`,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, loading, messages, pathname, autoSpeak, speakText]
  );

  const toggleListening = () => {
    if (!speechSupported) {
      setVoiceError("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setVoiceError("");

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = "";

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          interim += transcript;
        }
      }
      setInput((finalTranscript + interim).trim());
    };

    recognition.onerror = (event) => {
      setVoiceError(
        event.error === "not-allowed"
          ? "Microphone permission denied. Please allow mic access."
          : `Voice error: ${event.error}`
      );
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      const spoken = finalTranscript.trim();
      if (spoken) {
        sendMessage(spoken);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[110] flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-96 h-[470px] max-h-[75vh] rounded-3xl border border-white/20 bg-[#0b0b1a]/95 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 bg-gradient-to-r from-purple-600/25 via-indigo-600/20 to-pink-600/25 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1">
                  LearnCraft Voice AI <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                </h3>
                <p className="text-[11px] text-gray-300">Ask anything by voice or text</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {isSpeaking && (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  title="Stop speaking"
                  className="p-1.5 rounded-lg bg-pink-500/20 text-pink-300 hover:bg-pink-500/30"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setAutoSpeak((v) => !v);
                }}
                title={autoSpeak ? "Mute auto-voice" : "Enable auto-voice"}
                className="p-1.5 rounded-lg text-gray-300 hover:bg-white/10"
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      role: "assistant",
                      content: "Chat cleared! How can I help you learn today?",
                    },
                  ])
                }
                title="Clear chat"
                className="p-1.5 rounded-lg text-gray-300 hover:bg-white/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-gray-300 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-sm shadow-md"
                        : "bg-white/10 text-gray-100 border border-white/10 rounded-bl-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => speakText(msg.content)}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-purple-300 hover:text-pink-300 transition-colors"
                      >
                        <Volume2 className="w-3 h-3" /> Listen
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-purple-500/20 border border-white/10 text-gray-300 hover:text-white transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/10 border border-white/10 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm text-gray-300 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {voiceError && (
            <div className="px-4 py-1.5 bg-red-500/15 border-t border-red-500/30 text-xs text-red-300">
              {voiceError}
            </div>
          )}

          {/* Input & Mic Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-white/10 bg-black/30 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleListening}
              title={
                speechSupported
                  ? isListening
                    ? "Stop listening"
                    : "Speak to assistant"
                  : "Voice input not supported in this browser"
              }
              className={`p-2.5 rounded-2xl transition-all shrink-0 ${
                isListening
                  ? "bg-red-500 text-white animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.6)]"
                  : "bg-white/10 text-purple-300 hover:bg-purple-500/30 hover:text-white"
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Listening..." : "Ask anything or tap mic..."}
              className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white disabled:opacity-40 hover:shadow-[0_0_15px_rgba(236,72,153,0.5)] transition-all shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Toggle LearnCraft Voice Assistant"
        className="ml-auto flex items-center gap-2 px-4 py-3.5 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white font-semibold shadow-[0_10px_30px_rgba(168,85,247,0.55)] hover:scale-105 active:scale-95 transition-all border border-white/20"
      >
        {isOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <Mic className="w-5 h-5" />
            <span className="hidden sm:inline text-sm">Voice AI</span>
          </>
        )}
      </button>
    </div>
  );
}
