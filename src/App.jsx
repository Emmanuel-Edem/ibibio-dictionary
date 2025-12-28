import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { motion, AnimatePresence } from "framer-motion";
const ADMIN_EMAIL = "emmanueledem77@gmail.com";

export default function App() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
const [suggestions, setSuggestions] = useState([]);
const [showSuggestions, setShowSuggestions] = useState(false);
const [activeIndex, setActiveIndex] = useState(-1);
const [user, setUser] = useState(null);
const isAdminUser = user?.email === ADMIN_EMAIL;

// Admin states

const [newEnglish, setNewEnglish] = useState("");
const [newIbibio, setNewIbibio] = useState("");
const [newAudioUrl, setNewAudioUrl] = useState("");
const [saving, setSaving] = useState(false);
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const fetchSuggestions = async (text) => {
  if (!text || text.length < 2) {
    setSuggestions([]);
    setShowSuggestions(false);
    return;
  }

  const { data, error } = await supabase
    .from("dictionary")
    .select("english, ibibio")
    .ilike("english", `%${text}%`)
    .limit(7);

  if (!error && data) {
    setSuggestions(data);
    setShowSuggestions(true);
  }
};
useEffect(() => {
  fetchSuggestions(query);
}, [query]);

useEffect(() => {
  // Get current session
  supabase.auth.getSession().then(({ data }) => {
    setUser(data.session?.user ?? null);
  });

  // Listen for auth changes
  const { data: authListener } =
    supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

  return () => {
    authListener.subscription.unsubscribe();
  };
}, []);

  const searchWord = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    const { data, error } = await supabase
  .from("dictionary")
  .select("*")
  .limit(1);
console.log("Supabase data:", data);
console.log("Supabase error:", error);

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setResult(data[0] || null);
    setLoading(false);
  };
const highlightMatch = (text, query) => {
  if (!query) return text;

  const regex = new RegExp(`(${query})`, "ig");
  return text.split(regex).map((part, index) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <span
        key={index}
        className="text-indigo-400 font-semibold"
      >
        {part}
      </span>
    ) : (
      part
    )
  );
};

const addWord = async () => {
  if (!newEnglish || !newIbibio) {
    alert("English and Ibibio words are required");
    return;
  }

  setSaving(true);

  const { error } = await supabase.from("dictionary").insert([
    {
      english: newEnglish.toLowerCase(),
      ibibio: newIbibio.toLowerCase(),
      audio_url: newAudioUrl || null,
    },
  ]);

  setSaving(false);

  if (error) {
    console.error(error);
    alert("Error saving word");
  } else {
    alert("Word added successfully!");
    setNewEnglish("");
    setNewIbibio("");
    setNewAudioUrl("");
  }
};
const login = async (email, password) => {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert(error.message);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-black text-white px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl"
      >
        <h1 className="text-4xl font-bold text-center mb-6">
          Ibibio Dictionary
        </h1>

        <div className="flex gap-3 mb-6">
          <input
  type="text"
  placeholder="Search English or Ibibio word…"
  value={query}
  onChange={(e) => {
    setQuery(e.target.value);
    fetchSuggestions(e.target.value);
    setActiveIndex(-1);
  }}
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        setQuery(suggestions[activeIndex].english);
        setShowSuggestions(false);
        setActiveIndex(-1);
      } else {
        searchWord();
      }
    }

    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    }
  }}
  className="flex-1 px-5 py-4 rounded-2xl bg-black/40 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
/>

<AnimatePresence>
  {showSuggestions && suggestions.length > 0 && (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="mt-3 w-full max-w-md bg-white/10 backdrop-blur-xl rounded-xl shadow-2xl border border-white/20 overflow-hidden"
    >
      {suggestions.map((item, index) => (
        <motion.button
          key={index}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setQuery(item.english);
            setShowSuggestions(false);
            setActiveIndex(-1);
          }}
          className={`w-full text-left px-4 py-3 text-white transition-all ${
            index === activeIndex
              ? "bg-white/30 scale-[1.02]"
              : "hover:bg-white/20"
          }`}
        >
          {highlightMatch(item.english, query)}
        </motion.button>
      ))}

    </motion.div>
  )}
</AnimatePresence>


          <button
            onClick={searchWord}
            className="px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition shadow-xl"
          >
            Search
          </button>
        </div>
<p className="mt-10 text-center text-yellow-400">
  DEBUG — user: {user ? user.email : "not logged in"}
</p>

{/* ADMIN PANEL */}
{!user ? (
  <div className="mt-10 text-center">
    {/* EMAIL */}
    <input
      type="email"
      placeholder="Email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      className="block w-full mb-3 px-4 py-3 rounded-xl bg-black/40 text-white"
    />

    {/* PASSWORD */}
    <input
      type="password"
      placeholder="Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      className="block w-full mb-4 px-4 py-3 rounded-xl bg-black/40 text-white"
    />

    <button
      onClick={() => login(email, password)}
      className="px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 transition shadow-xl"
    >
      Admin Login
    </button>
  </div>
) : isAdminUser ? (

  <div className="mt-10 bg-black/30 rounded-2xl p-6">
    <h2 className="text-2xl font-semibold mb-4 text-center">
      Add New Word
    </h2>

    <input
      type="text"
      placeholder="English word"
      value={newEnglish}
      onChange={(e) => setNewEnglish(e.target.value)}
      className="w-full mb-3 px-4 py-3 rounded-xl bg-black/40 text-white"
    />

    <input
      type="text"
      placeholder="Ibibio word"
      value={newIbibio}
      onChange={(e) => setNewIbibio(e.target.value)}
      className="w-full mb-3 px-4 py-3 rounded-xl bg-black/40 text-white"
    />

    <input
      type="text"
      placeholder="Audio URL (optional)"
      value={newAudioUrl}
      onChange={(e) => setNewAudioUrl(e.target.value)}
      className="w-full mb-4 px-4 py-3 rounded-xl bg-black/40 text-white"
    />

    <button
      onClick={addWord}
      disabled={saving}
      className="w-full px-6 py-4 rounded-2xl bg-green-600 hover:bg-green-700 transition shadow-xl"
    >
      {saving ? "Saving..." : "Add Word"}
    </button>
  </div>

) : (

  <p className="mt-10 text-center text-gray-400">
    You are logged in but do not have admin access.
  </p>
)}
        {loading && (
          <p className="text-center text-gray-300 animate-pulse">
            Searching…
          </p>
        )}

        {!loading && !result && (
          <p className="text-center text-gray-400">
            Type a word and press Add Word
          </p>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-black/30 rounded-2xl p-6 shadow-lg"
          >
            <p className="text-xl">
              <strong>English:</strong> {result.english}
            </p>
            <p className="text-xl mt-2">
              <strong>Ibibio:</strong> {result.ibibio}
            </p>

            {result.audio_url && (
              <audio
                controls
                className="mt-4 w-full"
                src={result.audio_url}
              />
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
