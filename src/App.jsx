import React, { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Sparkles, Send, Sun, Moon, Heart, Brain, Wind, TrendingUp, Loader2 } from "lucide-react";

// ---------- Mock historical data (so landing state already feels alive) ----------
const MOCK_HISTORY = [
  { day: "Mon", mood: 6, label: "Mon", note: "Physics mock test today, felt okay before but blanked on 2 questions." },
  { day: "Tue", mood: 5, label: "Tue", note: "Couldn't sleep well, kept thinking about Chemistry syllabus left." },
  { day: "Wed", mood: 7, label: "Wed", note: "Good study session, solved a tough integral finally." },
  { day: "Thu", mood: 4, label: "Thu", note: "Parents asked about rank again at dinner. Felt heavy after that." },
  { day: "Fri", mood: 5, label: "Fri", note: "Long day, skipped lunch to finish a chapter, headache by evening." },
  { day: "Sat", mood: 6, label: "Sat", note: "Mock test score was okay-ish, expected better though." },
  { day: "Sun", mood: 4, label: "Sun", note: "Sunday evenings always feel like a countdown to Monday tests." },
];

const MOCK_INSIGHT = {
  pattern: "Your mood dips most on Thursdays and Sunday evenings — both linked to conversations about rank/results, not to actual study performance.",
  trigger: "Performance comparison (rank talk)",
};

// ---------- Quick mood options ----------
const MOODS = [
  { emoji: "😣", label: "Overwhelmed", value: 2 },
  { emoji: "😟", label: "Anxious", value: 4 },
  { emoji: "😐", label: "Okay", value: 5 },
  { emoji: "🙂", label: "Calm", value: 7 },
  { emoji: "😄", label: "Confident", value: 9 },
];

export default function MindMate() {
  const [journal, setJournal] = useState("");
  const [selectedMood, setSelectedMood] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [error, setError] = useState(null);

  const avgMood = useMemo(
    () => (MOCK_HISTORY.reduce((a, b) => a + b.mood, 0) / MOCK_HISTORY.length).toFixed(1),
    []
  );

  const handleReflect = async () => {
    if (!journal.trim() && selectedMood === null) return;
    setLoading(true);
    setError(null);
    setAiResponse(null);

    const historyText = MOCK_HISTORY.map(
      (h) => `${h.day} (mood ${h.mood}/10): ${h.note}`
    ).join("\n");

    const moodLine = selectedMood !== null
      ? `Today's quick mood check-in: ${MOODS[selectedMood].label} (${MOODS[selectedMood].value}/10).`
      : "No quick mood selected.";

    const prompt = `You are MindMate, a warm, emotionally intelligent wellness companion for a student preparing for high-stakes exams (board exams, JEE/NEET/CUET).

Here is their mood/journal history from the last 7 days:
${historyText}

${moodLine}
Today's journal entry: "${journal || "(no journal text, just a mood check-in)"}"

Respond ONLY with a JSON object (no markdown, no backticks) with these exact keys:
{
  "mood_read": "A short, gentle, validating one-line read of how they seem to be feeling right now (max 15 words)",
  "hidden_pattern": "One specific, non-obvious connection you notice between today's entry and their history — something a simple mood tracker would miss (max 30 words)",
  "coping_strategy": "One concrete, specific coping strategy tailored to what they just shared, doable in the next few minutes (max 35 words)",
  "mindful_exercise": {
    "title": "Short name of a 60-90 second mindful exercise tailored to their current state",
    "steps": "2-3 short steps, separated by ' → ' (max 40 words total)"
  },
  "encouragement": "A short, warm, specific motivational message — avoid generic phrases, make it feel personal to what they shared (max 25 words)"
}`;

    try {
      const response = await fetch("/api/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();
      const text = data.content.map((c) => c.text || "").join("\n");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setAiResponse(parsed);
    } catch (e) {
      setError("Hmm, I couldn't reflect right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FFF7ED] text-[#3D2C29] font-sans pb-12">
      <div className="max-w-md mx-auto px-4 pt-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-[#3D2C29] flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FDBA8C] text-white">
                <Heart size={18} fill="white" />
              </span>
              MindMate
            </h1>
            <p className="text-sm text-[#A8847C] mt-1">Your daily wellness companion</p>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs text-[#A8847C]">7-day avg mood</span>
            <span className="text-lg font-bold text-[#E8845B]">{avgMood}/10</span>
          </div>
        </div>

        {/* Mood trend chart - mock data, always visible */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#FBE3D3] mb-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-[#E8845B]" />
            <h2 className="text-sm font-semibold text-[#3D2C29]">This week's mood</h2>
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={MOCK_HISTORY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#FBE3D3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#A8847C" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} hide />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #FBE3D3", fontSize: 12 }}
                labelStyle={{ color: "#3D2C29" }}
              />
              <Line type="monotone" dataKey="mood" stroke="#E8845B" strokeWidth={3} dot={{ fill: "#E8845B", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* AI-detected pattern card - pre-populated, shows value immediately */}
        <div className="bg-gradient-to-br from-[#FDE6D8] to-[#FBE3D3] rounded-2xl p-4 mb-5 border border-[#FBE3D3]">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={16} className="text-[#E8845B]" />
            <h2 className="text-sm font-semibold text-[#3D2C29]">Pattern MindMate noticed</h2>
          </div>
          <p className="text-sm text-[#5A4540] leading-relaxed">{MOCK_INSIGHT.pattern}</p>
          <div className="mt-2 inline-block bg-white/70 text-xs px-2 py-1 rounded-full text-[#E8845B] font-medium">
            Hidden trigger: {MOCK_INSIGHT.trigger}
          </div>
        </div>

        {/* Quick mood log */}
        <div className="mb-3">
          <h2 className="text-sm font-semibold text-[#3D2C29] mb-2">How are you feeling right now?</h2>
          <div className="flex justify-between gap-1">
            {MOODS.map((m, i) => (
              <button
                key={m.label}
                onClick={() => setSelectedMood(i)}
                className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl border transition-all ${
                  selectedMood === i
                    ? "bg-[#E8845B] border-[#E8845B] text-white scale-105"
                    : "bg-white border-[#FBE3D3] text-[#5A4540]"
                }`}
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="text-[10px] leading-tight text-center">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Journal input */}
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[#3D2C29] mb-2">What's on your mind today?</h2>
          <textarea
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            placeholder="Write freely — about studies, sleep, family, anything. No judgment here."
            className="w-full h-24 p-3 rounded-2xl border border-[#FBE3D3] bg-white text-sm text-[#3D2C29] placeholder-[#C9A99F] focus:outline-none focus:ring-2 focus:ring-[#FDBA8C] resize-none"
          />
        </div>

        {/* The magic button */}
        <button
          onClick={handleReflect}
          disabled={loading || (!journal.trim() && selectedMood === null)}
          className="w-full flex items-center justify-center gap-2 bg-[#E8845B] text-white font-semibold py-3 rounded-2xl shadow-md disabled:opacity-50 active:scale-95 transition-all"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {loading ? "Reflecting with you..." : "Reflect with me"}
        </button>

        {error && <p className="text-sm text-red-500 mt-3 text-center">{error}</p>}

        {/* AI response - the reveal */}
        {aiResponse && (
          <div className="mt-5 space-y-3 animate-in">
            <div className="bg-white rounded-2xl p-4 border border-[#FBE3D3]">
              <div className="flex items-center gap-2 mb-1">
                <Moon size={16} className="text-[#E8845B]" />
                <h3 className="text-sm font-semibold">How you seem right now</h3>
              </div>
              <p className="text-sm text-[#5A4540]">{aiResponse.mood_read}</p>
            </div>

            <div className="bg-gradient-to-br from-[#FDE6D8] to-[#FBE3D3] rounded-2xl p-4 border border-[#FBE3D3]">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles size={16} className="text-[#E8845B]" />
                <h3 className="text-sm font-semibold">A pattern worth noticing</h3>
              </div>
              <p className="text-sm text-[#5A4540]">{aiResponse.hidden_pattern}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#FBE3D3]">
              <div className="flex items-center gap-2 mb-1">
                <Brain size={16} className="text-[#E8845B]" />
                <h3 className="text-sm font-semibold">Try this right now</h3>
              </div>
              <p className="text-sm text-[#5A4540]">{aiResponse.coping_strategy}</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#FBE3D3]">
              <div className="flex items-center gap-2 mb-1">
                <Wind size={16} className="text-[#E8845B]" />
                <h3 className="text-sm font-semibold">{aiResponse.mindful_exercise?.title || "Mindful moment"}</h3>
              </div>
              <p className="text-sm text-[#5A4540]">{aiResponse.mindful_exercise?.steps}</p>
            </div>

            <div className="bg-[#E8845B] rounded-2xl p-4 text-white">
              <div className="flex items-center gap-2 mb-1">
                <Sun size={16} />
                <h3 className="text-sm font-semibold">From MindMate to you</h3>
              </div>
              <p className="text-sm leading-relaxed">{aiResponse.encouragement}</p>
            </div>
          </div>
        )}

        <p className="text-center text-[11px] text-[#C9A99F] mt-6">
          MindMate is a support companion, not a substitute for professional help.
        </p>
      </div>
    </div>
  );
}
