import { useState, useRef } from "react";

export default function EcoSnap() {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [reply, setReply] = useState<string>("");
  const [aiAudio, setAiAudio] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const API_BASE =
    import.meta.env.MODE === "development"
      ? "http://localhost:5050"
      : window.location.origin;

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;
    audioChunks.current = [];

    recorder.ondataavailable = (e) => audioChunks.current.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(audioChunks.current, { type: "audio/mp3" });
      setAudioBlob(blob);
    };

    recorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleAnalyze = async () => {
    if (!audioBlob && !imageFile) return alert("🎤 Please record or upload an image first!");

    setLoading(true);
    setReply("");
    setAiAudio(null);

    const fd = new FormData();
if (imageFile) fd.append("image", imageFile); // ✅ must match "image"
if (audioBlob) fd.append("audio", audioBlob);



    const res = await fetch("http://localhost:5050/api/ecoSnap", {
  method: "POST",
  body: fd,
});

    const data = await res.json();

    setReply(data.reply);
    if (data.audioUrl) setAiAudio(`${API_BASE}${data.audioUrl}`);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md max-w-2xl mx-auto">
      <h3 className="text-xl font-semibold text-green-800 mb-2">🎤📸 EcoSnap AI</h3>
      <p className="text-sm text-gray-600 mb-4">
        Speak or upload a photo — EcoSnap will listen, see, and reply with AI voice!
      </p>

      <div className="flex gap-3 mb-4 justify-center">
        {!recording ? (
          <button
            onClick={startRecording}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            🎙️ Start Voice
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
          >
            🛑 Stop
          </button>
        )}

        <button
          onClick={() => fileInputRef.current?.click()}
          className="bg-emerald-600 text-white px-4 py-2 rounded-md"
        >
          📷 Upload Image
        </button>
        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImagePick} hidden />
      </div>

      {preview && (
        <div className="mb-4">
          <img src={preview} alt="preview" className="rounded-md max-h-48 mx-auto border" />
        </div>
      )}

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className={`w-full mt-2 bg-green-700 text-white py-2 rounded-lg ${
          loading ? "opacity-60" : "hover:bg-green-800"
        }`}
      >
        {loading ? "Analyzing..." : "🚀 Ask EcoSnap"}
      </button>

      {reply && (
        <div className="mt-5 bg-green-50 p-4 rounded-md border border-green-200 text-left">
          <p className="text-green-800 font-medium mb-2">🌍 AI Reply:</p>
          <p className="text-gray-700">{reply}</p>
          {aiAudio && (
            <audio controls className="mt-3 w-full">
              <source src={aiAudio} type="audio/mp3" />
            </audio>
          )}
        </div>
      )}
    </div>
  );
}
