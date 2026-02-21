Setup steps:
1. Create a Next.js project in a folder (modern-chat)
npx create-next-app@latest chat
cd chat

2. Install dependencies
npm install emoji-picker-react

3. Run development server
npm run dev

4. Open [http://localhost:3000] with your browser to see the result.

5. Push to GitHub

6. Deploy on Vercel

// Component structure
    /app
    - ChatApp.tsx: Main chat UI logic
    - data.ts: Mock conversation data
    - page.tsx: Renders ChatApp



// State management
 const [convos, setConvos] = useState<Conversation[]>(mockData);
  const [activeId, setActiveId] = useState<number>(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState<string>("");
  const [showEmoji, setShowEmoji] = useState<boolean>(false);
  const [recording, setRecording] = useState<boolean>(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)



  // Emoji Handling
    Uses emoji-picker-react:
  <EmojiPicker
  theme={Theme.DARK}
  onEmojiClick={(emojiData) =>
    setInput(prev => prev + emojiData.emoji)
  }
/>

// Voice Recording

Uses browser MediaRecorder API:
Start recording:
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const recorder = new MediaRecorder(stream);

// Stop recording:
recorder.stop();

// File Handling
Handled with <input type="file" />
const file = e.target.files?.[0];
URL.createObjectURL(file);


Future Backend Improvements

Planned upgrades:

WebSocket / Realtime: 
    -  Use Socket.IO or WebSockets
    -  Real-time messages

Authentication:
    -  Login system
    -  User profiles

Database:
    -  MongoDB / PostgreSQL
    -  Store messages & users

File Uploads:
    -  Cloudinary / S3
    -  Replace Blob URLs

Voice Messages:
    -  Store audio on server
    -  Stream playback

Push Notifications:
    -  Firebase / OneSignal