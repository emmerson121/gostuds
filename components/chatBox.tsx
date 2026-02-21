"use client";

import { useEffect, useRef, useState, ChangeEvent, KeyboardEvent } from "react";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { conversations as mockData } from "./data";


export type Msg = {
  id: number;
  type: "text" | "audio" | "file";
  sender: "me" | "them";
  text?: string;
  url?: string;
  fileName?: string;
  size?: number;
  time: string;
};

export type Conversation = {
  id: number;
  name: string;
  avatar: string;
  online: boolean;
  messages: Msg[];
};


export default function ChatApp() {
  const [convos, setConvos] = useState<Conversation[]>(mockData);
  const [activeId, setActiveId] = useState<number>(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState<string>("");
  const [showEmoji, setShowEmoji] = useState<boolean>(false);
  const [recording, setRecording] = useState<boolean>(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [darkMode, setDarkMode] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeChat = convos.find(c => c.id === activeId)!;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat.messages]);

  // Code for voice recording
  const startRecording = async (): Promise<void> => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e: BlobEvent) => {
      chunks.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks.current, { type: "audio/webm" });
      setAudioBlob(blob);
      chunks.current = [];
    };

    recorder.start();
    setRecording(true);
  };

  const stopRecording = (): void => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const sendAudio = (): void => {
    if (!audioBlob) return;

    addMessage({
      id: Date.now(),
      type: "audio",
      sender: "me",
      url: URL.createObjectURL(audioBlob),
      time: new Date().toLocaleTimeString().slice(0, 5),
    });

    setAudioBlob(null);
  };

  // Code for file attachment
  const handleFile = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (!file) return;

    addMessage({
      id: Date.now(),
      type: "file",
      sender: "me",
      url: URL.createObjectURL(file),
      fileName: file.name,
      size: file.size,
      time: new Date().toLocaleTimeString().slice(0, 5),
    });
  };

  // Text

  const sendText = (): void => {
    if (!input.trim()) return;

    addMessage({
      id: Date.now(),
      type: "text",
      sender: "me",
      text: input,
      time: new Date().toLocaleTimeString().slice(0, 5),
    });

    setInput("");
    setShowEmoji(false);
  };

  const addMessage = (msg: Msg): void => {
    setConvos(prev =>
      prev.map(c =>
        c.id === activeId
          ? { ...c, messages: [...c.messages, msg] }
          : c
      )
    );
  };


  return (
    <div
  className={`h-screen flex w-full ${
    darkMode ? "bg-slate-900 text-white" : "bg-white text-black"
  }`}
>

      {/* Mobile Overlay */}
{sidebarOpen && (
  <div
    onClick={() => setSidebarOpen(false)}
    className="fixed inset-0 bg-black/50 z-40 md:hidden"
  />
)}
      {/* Sidebar */}
      <aside className={`
    fixed md:static top-0 left-0 h-full z-50
    w-72 border-r border-slate-700 p-4 space-y-4 bg-slate-900
    transform transition-transform duration-300
    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
    md:translate-x-0
  `}>
        <input
          placeholder="Search..."
          className="w-full p-2 rounded bg-slate-800"
        />

        {convos.map(c => (
          <div
            key={c.id}
            onClick={() => setActiveId(c.id)}
            className={`flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-slate-800
            ${c.id === activeId ? "bg-slate-800" : ""}`}
          >
            <div className="relative">
              <img src={c.avatar} className="w-10 h-10 rounded-full" />
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full
                ${c.online ? "bg-green-500" : "bg-gray-500"}`}
              />
            </div>
            <div className="flex-1">
              <p>{c.name}</p>
              <p className="text-xs text-gray-400 truncate">
                {c.messages.at(-1)?.text || "Voice/File"}
              </p>
            </div>
          </div>
        ))}
      </aside>

      {/* Main chat */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex items-center gap-3">
          <img src={activeChat.avatar} className="w-10 h-10 rounded-full" />
          <div>
            <p>{activeChat.name}</p>
            <p className="text-xs text-gray-400">
              {activeChat.online ? "Online" : "Offline"}
            </p>
          </div>

          <button
  onClick={() => setDarkMode(!darkMode)}
  className="ml-auto text-sm px-2 py-1 rounded bg-slate-700"
>
  {darkMode ? "☀️ Light" : "🌙 Dark"}
</button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeChat.messages.map(m => (
            <div
              key={m.id}
              className={`max-w-xs p-3 rounded-xl
              ${m.sender === "me" ? "ml-auto bg-blue-600" : "mr-auto bg-slate-700"}`}
            >
              {m.type === "text" && <p>{m.text}</p>}

              {m.type === "audio" && (
                <audio controls src={m.url} />
              )}

              {m.type === "file" && (
                <a href={m.url} download className="block underline">
                  📎 {m.fileName} ({Math.round((m.size ?? 0) / 1024)}kb)
                </a>
              )}

              <p className="text-[10px] text-gray-300 mt-1">{m.time}</p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Selection of one or more Emoji */}
        {showEmoji && (
          <div className="absolute bottom-24 right-6">
      <EmojiPicker
        onEmojiClick={(emojiData: EmojiClickData) =>
        setInput(prev => prev + emojiData.emoji)
        }
      />
          </div>
        )}

        {/* Code for input bar */}
        <div className="p-3 border-t border-slate-700 flex gap-2 items-center pl-1">
          <button onClick={() => setShowEmoji(!showEmoji)}>😀</button>

          <label className="cursor-pointer">📎
            <input type="file" hidden onChange={handleFile} />
          </label>

          {!recording ? (
            <button onClick={startRecording}>🎤</button>
          ) : (
            <button onClick={stopRecording} className="text-red-400">⏹</button>
          )}

          <input
            value={input}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setInput(e.target.value)
            }
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) =>
              e.key === "Enter" && sendText()
            }
            className="flex-1 p-2 rounded bg-slate-800"
            placeholder="Type message..."
          />

          <button
            onClick={sendText}
            className="bg-blue-600 px-4 py-2 rounded"
          >
            Send
          </button>
        </div>

        {/* Preview of audio */}
        {audioBlob && (
          <div className="p-2 bg-slate-800 flex items-center gap-2">
            <audio controls src={URL.createObjectURL(audioBlob)} />
            <button onClick={sendAudio} className="bg-green-600 px-2 rounded-md text-base">
              Send Voice
            </button>
          </div>
        )}
      </main>
    </div>
  );
}