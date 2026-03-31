"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const DEFAULT_WORDS = [
  "the","said","was","you","are","they","have","come","some","one",
  "two","where","there","here","what","could","would","should","were",
  "your","friend","because","again","want","does","once","know","very",
  "been","gone","people","many","only","laugh","through","enough",
  "right","who","their","about","other","love","give","live","put"
];

const SENTENCES_DB = {
  "the": [["the","cat","is","big"],["I","like","the","sun"],["the","dog","ran","fast"]],
  "said": [["she","said","hi"],["he","said","yes"],["mom","said","stop"]],
  "was": [["it","was","fun"],["she","was","here"],["he","was","sad"]],
  "you": [["I","see","you"],["you","are","nice"],["can","you","run"]],
  "are": [["we","are","here"],["they","are","big"],["you","are","fast"]],
  "they": [["they","can","run"],["they","are","fun"],["they","like","it"]],
  "have": [["I","have","a","cat"],["we","have","fun"],["you","have","it"]],
  "come": [["come","with","me"],["can","you","come"],["come","and","see"]],
  "some": [["I","want","some"],["some","are","big"],["get","some","milk"]],
  "one": [["I","have","one"],["one","big","cat"],["this","one","is","red"]],
  "two": [["I","see","two"],["two","big","dogs"],["she","has","two"]],
  "where": [["where","is","it"],["where","did","it","go"],["where","are","you"]],
  "there": [["it","is","there"],["go","over","there"],["there","it","is"]],
  "here": [["come","here","now"],["I","am","here"],["here","it","is"]],
  "what": [["what","is","it"],["what","can","I","do"],["what","a","big","dog"]],
  "could": [["I","could","run"],["she","could","see"],["could","you","help"]],
  "would": [["I","would","like","it"],["would","you","go"],["she","would","run"]],
  "should": [["you","should","go"],["we","should","stop"],["I","should","help"]],
  "were": [["we","were","here"],["they","were","big"],["you","were","fast"]],
  "your": [["is","this","your","cat"],["I","like","your","hat"],["your","dog","is","big"]],
  "friend": [["my","friend","is","nice"],["a","good","friend"],["I","see","my","friend"]],
  "because": [["I","run","because","it","is","fun"],["because","I","can"],["I","like","it","because"]],
  "again": [["do","it","again"],["come","again","soon"],["say","it","again"]],
  "want": [["I","want","it"],["do","you","want","one"],["I","want","to","go"]],
  "does": [["she","does","it"],["does","he","run"],["it","does","not","fit"]],
  "once": [["once","upon","a","time"],["I","went","once"],["once","I","saw","it"]],
  "know": [["I","know","it"],["do","you","know"],["I","know","the","way"]],
  "very": [["it","is","very","big"],["a","very","good","dog"],["I","am","very","happy"]],
  "been": [["I","have","been","here"],["she","has","been","good"],["we","have","been","out"]],
  "gone": [["he","has","gone"],["it","is","all","gone"],["she","has","gone","home"]],
  "people": [["nice","people","help"],["many","people","run"],["I","see","people"]],
  "many": [["so","many","cats"],["many","are","big"],["I","have","many"]],
  "only": [["I","have","only","one"],["the","only","one"],["only","you","can"]],
  "laugh": [["I","like","to","laugh"],["she","can","laugh"],["we","all","laugh"]],
  "through": [["go","through","it"],["run","through","the","park"],["I","went","through"]],
  "enough": [["that","is","enough"],["I","have","enough"],["good","enough"]],
  "right": [["you","are","right"],["go","right","now"],["the","right","way"]],
  "who": [["who","is","it"],["who","can","help"],["who","did","that"]],
  "their": [["their","dog","is","big"],["I","see","their","cat"],["their","home","is","nice"]],
  "about": [["it","is","about","me"],["what","about","you"],["I","know","about","it"]],
  "other": [["the","other","one"],["I","like","the","other"],["see","the","other","cat"]],
  "love": [["I","love","you"],["I","love","my","cat"],["we","love","to","run"]],
  "give": [["give","it","to","me"],["can","you","give"],["I","will","give","it"]],
  "live": [["I","live","here"],["we","live","in","a","house"],["they","live","there"]],
  "put": [["put","it","here"],["I","put","it","down"],["put","on","your","hat"]],
};

const speak = (text, rate = 0.85) => {
  if (typeof window === "undefined") return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate;
  u.pitch = 1.1;
  u.lang = "en-US";
  window.speechSynthesis.speak(u);
};

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const STORAGE_KEY = "red-words-data";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

const GAME_MODES = [
  { id: "flashcards", icon: "🃏", label: "Flash Cards", desc: "See it, hear it, say it!" },
  { id: "spelling", icon: "✏️", label: "Spelling Bee", desc: "Listen and spell the word" },
  { id: "builder", icon: "🧱", label: "Sentence Builder", desc: "Put words in order" },
  { id: "detective", icon: "🔍", label: "Word Detective", desc: "Find the red word!" },
  { id: "create", icon: "🎤", label: "Create & Say", desc: "Make your own sentence" },
];

function StarBurst({ show }) {
  if (!show) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999,
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{
          position: "absolute", fontSize: "2rem",
          animation: "starBurst 0.8s ease-out forwards",
          animationDelay: `${i * 0.05}s`,
          transform: `rotate(${i * 30}deg) translateY(-20px)`,
          opacity: 0,
        }}>⭐</div>
      ))}
      <div style={{
        fontSize: "4rem",
        animation: "popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards",
      }}>🌟</div>
    </div>
  );
}

export default function RedWordsApp() {
  const [screen, setScreen] = useState("home");
  const [words, setWords] = useState(DEFAULT_WORDS);
  const [customWords, setCustomWords] = useState([]);
  const [stars, setStars] = useState(0);
  const [mastery, setMastery] = useState({});
  const [currentWord, setCurrentWord] = useState(null);
  const [showStar, setShowStar] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const d = loadData();
    if (d) {
      if (d.customWords) setCustomWords(d.customWords);
      if (d.stars) setStars(d.stars);
      if (d.mastery) setMastery(d.mastery);
      if (d.customWords?.length) {
        setWords([...DEFAULT_WORDS, ...d.customWords]);
      }
    }
    setLoaded(true);
  }, []);

  const save = useCallback((cw, s, m) => {
    saveData({ customWords: cw, stars: s, mastery: m });
  }, []);

  const awardStar = useCallback(() => {
    const n = stars + 1;
    setStars(n);
    setShowStar(true);
    setTimeout(() => setShowStar(false), 1000);
    save(customWords, n, mastery);
  }, [stars, customWords, mastery, save]);

  const recordMastery = useCallback((word, correct) => {
    const m = { ...mastery };
    if (!m[word]) m[word] = { correct: 0, attempts: 0 };
    m[word].attempts++;
    if (correct) m[word].correct++;
    setMastery(m);
    save(customWords, stars, m);
  }, [mastery, customWords, stars, save]);

  const pickWord = useCallback(() => {
    const w = pickRandom(words);
    setCurrentWord(w);
    return w;
  }, [words]);

  const addCustomWord = useCallback(() => {
    const w = newWord.trim().toLowerCase();
    if (w && !words.includes(w)) {
      const nc = [...customWords, w];
      const nw = [...words, w];
      setCustomWords(nc);
      setWords(nw);
      setNewWord("");
      save(nc, stars, mastery);
    }
  }, [newWord, words, customWords, stars, mastery, save]);

  const removeCustomWord = useCallback((w) => {
    const nc = customWords.filter(x => x !== w);
    setCustomWords(nc);
    setWords([...DEFAULT_WORDS, ...nc]);
    save(nc, stars, mastery);
  }, [customWords, stars, mastery, save]);

  const goHome = () => { setScreen("home"); setCurrentWord(null); };

  if (!loaded) return (
    <div style={S.loadingScreen}>
      <div style={{ fontSize: "3rem", animation: "popIn 0.6s ease" }}>📚</div>
      <p style={{ fontFamily: "'Fredoka', sans-serif", color: "#5a4e3c" }}>Loading your words...</p>
    </div>
  );

  return (
    <div style={S.app}>
      <StarBurst show={showStar} />

      <header style={S.header}>
        {screen !== "home" && (
          <button onClick={goHome} style={S.backBtn}>← Home</button>
        )}
        <div style={S.headerTitle}>
          <span style={{ fontSize: "1.4rem" }}>📖</span>
          <h1 style={S.h1}>Red Words</h1>
        </div>
        <div style={S.starCount}>
          <span style={{ fontSize: "1.2rem" }}>⭐</span>
          <span style={S.starNum}>{stars}</span>
        </div>
      </header>

      <main style={S.main}>
        {screen === "home" && (
          <HomeScreen
            onSelect={(id) => { setScreen(id); pickWord(); }}
            onManage={() => setScreen("manage")}
            mastery={mastery}
            words={words}
          />
        )}
        {screen === "flashcards" && (
          <FlashcardsGame word={currentWord} onNext={pickWord}
            onCorrect={() => { awardStar(); recordMastery(currentWord, true); }}
            onWrong={() => recordMastery(currentWord, false)} />
        )}
        {screen === "spelling" && (
          <SpellingGame word={currentWord} onNext={pickWord}
            onCorrect={() => { awardStar(); recordMastery(currentWord, true); }}
            onWrong={() => recordMastery(currentWord, false)} />
        )}
        {screen === "builder" && (
          <SentenceBuilder word={currentWord} allWords={words} onNext={pickWord}
            onCorrect={() => { awardStar(); recordMastery(currentWord, true); }} />
        )}
        {screen === "detective" && (
          <WordDetective word={currentWord} allWords={words} onNext={pickWord}
            onCorrect={() => { awardStar(); recordMastery(currentWord, true); }} />
        )}
        {screen === "create" && (
          <CreateSay word={currentWord} onNext={pickWord}
            onCorrect={() => { awardStar(); recordMastery(currentWord, true); }} />
        )}
        {screen === "manage" && (
          <ManageWords defaults={DEFAULT_WORDS} custom={customWords}
            onAdd={addCustomWord} onRemove={removeCustomWord}
            newWord={newWord} setNewWord={setNewWord} mastery={mastery} />
        )}
      </main>
    </div>
  );
}

/* ─── HOME ─── */
function HomeScreen({ onSelect, onManage, mastery, words }) {
  const masteredCount = Object.values(mastery).filter(m => m.correct >= 3).length;
  return (
    <div style={S.homeContainer}>
      <div style={S.progressBar}>
        <div style={S.progressLabel}>
          <span>🏆 Words mastered</span>
          <span style={{ fontWeight: 700 }}>{masteredCount} / {words.length}</span>
        </div>
        <div style={S.progressTrack}>
          <div style={{ ...S.progressFill, width: `${(masteredCount / words.length) * 100}%` }} />
        </div>
      </div>

      <div style={S.gameGrid}>
        {GAME_MODES.map((g, i) => (
          <button key={g.id} onClick={() => onSelect(g.id)} style={{
            ...S.gameCard, animationDelay: `${i * 0.08}s`,
            borderColor: ["#FF6B6B","#4ECDC4","#FFE66D","#A78BFA","#F97316"][i],
          }}>
            <span style={S.gameIcon}>{g.icon}</span>
            <span style={S.gameLabel}>{g.label}</span>
            <span style={S.gameDesc}>{g.desc}</span>
          </button>
        ))}
      </div>

      <button onClick={onManage} style={S.manageBtn}>⚙️ Manage Words</button>
    </div>
  );
}

/* ─── FLASHCARDS ─── */
function FlashcardsGame({ word, onNext, onCorrect, onWrong }) {
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const reset = () => { setFlipped(false); setAnswered(false); onNext(); };

  return (
    <div style={S.gameContainer}>
      <p style={S.instruction}>Tap the card to see the word, then say it out loud!</p>
      <div onClick={() => { if (!flipped) { setFlipped(true); speak(word); } }}
        style={{
          ...S.flashcard,
          background: flipped ? "#fff" : "linear-gradient(135deg, #FF6B6B, #ee5a5a)",
          cursor: flipped ? "default" : "pointer",
          transform: flipped ? "rotateY(360deg)" : "rotateY(0deg)",
        }}>
        {flipped
          ? <span style={S.flashcardWord}>{word}</span>
          : <span style={{ fontSize: "3rem" }}>❓</span>}
      </div>
      {flipped && !answered && (
        <div style={S.btnRow}>
          <button onClick={() => speak(word)} style={S.hearBtn}>🔊 Hear it</button>
        </div>
      )}
      {flipped && !answered && (
        <div style={S.btnRow}>
          <button onClick={() => { setAnswered(true); onCorrect(); }} style={S.correctBtn}>👍 I said it!</button>
          <button onClick={() => { setAnswered(true); onWrong(); }} style={S.tryAgainBtn}>🔄 Try again</button>
        </div>
      )}
      {answered && <button onClick={reset} style={S.nextBtn}>Next Word →</button>}
    </div>
  );
}

/* ─── SPELLING ─── */
function SpellingGame({ word, onNext, onCorrect, onWrong }) {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState(null);
  const [hints, setHints] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    setInput(""); setStatus(null); setHints(0);
    setTimeout(() => speak(word), 400);
  }, [word]);

  const check = () => {
    if (input.trim().toLowerCase() === word.toLowerCase()) {
      setStatus("correct"); onCorrect(); speak("Great job!");
    } else {
      setStatus("wrong"); onWrong(); speak("Try again");
    }
  };

  const showHint = () => {
    const h = Math.min(hints + 1, word.length);
    setHints(h); setInput(word.slice(0, h)); inputRef.current?.focus();
  };

  const next = () => { setInput(""); setStatus(null); setHints(0); onNext(); };

  return (
    <div style={S.gameContainer}>
      <p style={S.instruction}>Listen to the word and spell it!</p>
      <button onClick={() => speak(word)} style={S.bigSpeaker}>
        🔊<span style={{ fontSize: "1rem", marginTop: 4 }}>Hear the word</span>
      </button>
      <div style={S.spellingInput}>
        <div style={S.letterBoxes}>
          {word.split("").map((letter, i) => (
            <div key={i} style={{
              ...S.letterBox,
              borderColor: status === "correct" ? "#10B981" : status === "wrong" ? "#EF4444" : (input[i] ? "#4ECDC4" : "#ddd"),
              background: status === "correct" ? "#ECFDF5" : status === "wrong" && input[i] !== letter ? "#FEF2F2" : "#fff",
            }}>{input[i] || ""}</div>
          ))}
        </div>
        <input ref={inputRef} value={input}
          onChange={(e) => { if (!status) setInput(e.target.value.toLowerCase()); }}
          onKeyDown={(e) => { if (e.key === "Enter" && input.length > 0) check(); }}
          maxLength={word.length} style={S.hiddenInput} autoFocus placeholder="Type here..." />
      </div>
      {!status && (
        <div style={S.btnRow}>
          <button onClick={check} disabled={!input} style={{ ...S.correctBtn, opacity: input ? 1 : 0.5 }}>Check ✓</button>
          <button onClick={showHint} style={S.hintBtn}>💡 Hint</button>
        </div>
      )}
      {status === "correct" && (
        <div style={S.feedback}>
          <span style={{ fontSize: "2rem" }}>🎉</span>
          <p style={{ color: "#10B981", fontWeight: 700 }}>Perfect!</p>
          <button onClick={next} style={S.nextBtn}>Next Word →</button>
        </div>
      )}
      {status === "wrong" && (
        <div style={S.feedback}>
          <p style={{ color: "#EF4444", fontWeight: 600 }}>The word is: <strong>{word}</strong></p>
          <button onClick={() => { setInput(""); setStatus(null); speak(word); }} style={S.tryAgainBtn}>🔄 Try Again</button>
          <button onClick={next} style={{ ...S.nextBtn, marginTop: 8 }}>Skip →</button>
        </div>
      )}
    </div>
  );
}

/* ─── SENTENCE BUILDER ─── */
function SentenceBuilder({ word, allWords, onNext, onCorrect }) {
  const [sentence, setSentence] = useState([]);
  const [available, setAvailable] = useState([]);
  const [answer, setAnswer] = useState([]);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const s = SENTENCES_DB[word] ? pickRandom(SENTENCES_DB[word]) : ["I", "see", word];
    setAnswer(s);
    setAvailable(shuffle(s.map((w, i) => ({ w, id: i }))));
    setSentence([]); setStatus(null);
  }, [word]);

  const addWord = (item) => { setSentence(p => [...p, item]); setAvailable(p => p.filter(x => x.id !== item.id)); };
  const removeWord = (item) => { setAvailable(p => [...p, item]); setSentence(p => p.filter(x => x.id !== item.id)); };

  const check = () => {
    const built = sentence.map(x => x.w).join(" ");
    if (built === answer.join(" ")) { setStatus("correct"); onCorrect(); speak(built); }
    else setStatus("wrong");
  };

  return (
    <div style={S.gameContainer}>
      <p style={S.instruction}>Build a sentence using: <span style={S.redWord}>{word}</span></p>
      <div style={S.sentenceArea}>
        {sentence.length === 0 && <span style={{ color: "#aaa", fontStyle: "italic" }}>Tap words below...</span>}
        {sentence.map((item) => (
          <button key={item.id} onClick={() => { if (!status) removeWord(item); }} style={{
            ...S.wordChip,
            background: item.w === word ? "#FEE2E2" : "#E0F2FE",
            borderColor: item.w === word ? "#EF4444" : "#60A5FA",
            color: item.w === word ? "#DC2626" : "#1E40AF",
          }}>{item.w}</button>
        ))}
      </div>
      <div style={S.wordPool}>
        {available.map((item) => (
          <button key={item.id} onClick={() => { if (!status) addWord(item); }} style={{
            ...S.wordChip, background: "#f8f4ee", borderColor: "#d4c9b8",
          }}>{item.w}</button>
        ))}
      </div>
      {!status && sentence.length === answer.length && <button onClick={check} style={S.correctBtn}>Check ✓</button>}
      {status === "correct" && (
        <div style={S.feedback}>
          <span style={{ fontSize: "2rem" }}>🎉</span>
          <p style={{ color: "#10B981", fontWeight: 700 }}>Great sentence!</p>
          <button onClick={onNext} style={S.nextBtn}>Next Word →</button>
        </div>
      )}
      {status === "wrong" && (
        <div style={S.feedback}>
          <p style={{ color: "#EF4444" }}>Not quite! The sentence is: <strong>{answer.join(" ")}</strong></p>
          <button onClick={() => {
            setSentence([]); setAvailable(shuffle(answer.map((w, i) => ({ w, id: i })))); setStatus(null);
          }} style={S.tryAgainBtn}>🔄 Try Again</button>
          <button onClick={onNext} style={{ ...S.nextBtn, marginTop: 8 }}>Skip →</button>
        </div>
      )}
    </div>
  );
}

/* ─── WORD DETECTIVE ─── */
function WordDetective({ word, allWords, onNext, onCorrect }) {
  const [sentenceWords, setSentenceWords] = useState([]);
  const [status, setStatus] = useState(null);
  const [tapped, setTapped] = useState(null);

  useEffect(() => {
    const s = SENTENCES_DB[word] ? pickRandom(SENTENCES_DB[word]) : ["I", "can", "see", word, "here"];
    setSentenceWords(s); setStatus(null); setTapped(null);
    speak("Find the red word: " + word, 0.9);
  }, [word]);

  const tapWord = (w, i) => {
    if (status) return;
    setTapped(i);
    if (w.toLowerCase() === word.toLowerCase()) {
      setStatus("correct"); onCorrect(); speak("You found it!");
    } else {
      setStatus("wrong");
      setTimeout(() => { setStatus(null); setTapped(null); }, 800);
    }
  };

  return (
    <div style={S.gameContainer}>
      <p style={S.instruction}>Find the red word: <span style={S.redWord}>{word}</span></p>
      <button onClick={() => speak(word)} style={S.hearBtn}>🔊 Hear the word</button>
      <div style={S.detectiveSentence}>
        {sentenceWords.map((w, i) => (
          <button key={i} onClick={() => tapWord(w, i)} style={{
            ...S.detectiveWord,
            background: tapped === i ? (status === "correct" ? "#D1FAE5" : status === "wrong" ? "#FEE2E2" : "#fff") : "#fff",
            borderColor: tapped === i ? (status === "correct" ? "#10B981" : "#EF4444") : "#e2d8cc",
            transform: tapped === i && status === "correct" ? "scale(1.15)" : "scale(1)",
          }}>{w}</button>
        ))}
      </div>
      {status === "correct" && (
        <div style={S.feedback}>
          <span style={{ fontSize: "2rem" }}>🕵️‍♂️ 🎉</span>
          <p style={{ color: "#10B981", fontWeight: 700 }}>Great detective work!</p>
          <button onClick={onNext} style={S.nextBtn}>Next Word →</button>
        </div>
      )}
    </div>
  );
}

/* ─── CREATE & SAY ─── */
function CreateSay({ word, onNext, onCorrect }) {
  const [sentence, setSentence] = useState("");
  const [status, setStatus] = useState(null);
  const [listening, setListening] = useState(false);

  useEffect(() => { setSentence(""); setStatus(null); }, [word]);

  const hasWord = sentence.toLowerCase().includes(word.toLowerCase());

  const submit = () => { if (hasWord) { setStatus("correct"); onCorrect(); speak(sentence); } };
  const readAloud = () => speak(sentence);

  const startListening = () => {
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { speak("Sorry, speech is not supported"); return; }
    const r = new SR();
    r.lang = "en-US"; r.interimResults = false;
    r.onresult = (e) => { setSentence(e.results[0][0].transcript); setListening(false); };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    r.start(); setListening(true);
  };

  return (
    <div style={S.gameContainer}>
      <p style={S.instruction}>Create a sentence using: <span style={S.redWord}>{word}</span></p>
      <div style={S.createArea}>
        <textarea value={sentence} onChange={(e) => { if (!status) setSentence(e.target.value); }}
          placeholder={`Type a sentence with "${word}"...`} style={S.textarea} rows={3} />
        {sentence && !status && (
          <div style={{ textAlign: "center", margin: "8px 0" }}>
            {hasWord
              ? <span style={{ color: "#10B981", fontWeight: 600 }}>✓ Great, your sentence uses &quot;{word}&quot;!</span>
              : <span style={{ color: "#F59E0B", fontWeight: 600 }}>Make sure to use &quot;{word}&quot; in your sentence</span>}
          </div>
        )}
        <div style={S.btnRow}>
          <button onClick={startListening} style={{
            ...S.hearBtn,
            background: listening ? "#EF4444" : "#E0F2FE",
            color: listening ? "#fff" : "#1E40AF",
          }}>{listening ? "🎙️ Listening..." : "🎤 Say it"}</button>
          {sentence && <button onClick={readAloud} style={S.hearBtn}>🔊 Read it</button>}
        </div>
      </div>
      {!status && hasWord && <button onClick={submit} style={S.correctBtn}>Done ✓</button>}
      {status === "correct" && (
        <div style={S.feedback}>
          <span style={{ fontSize: "2rem" }}>🎉</span>
          <p style={{ color: "#10B981", fontWeight: 700 }}>Awesome sentence!</p>
          <button onClick={onNext} style={S.nextBtn}>Next Word →</button>
        </div>
      )}
    </div>
  );
}

/* ─── MANAGE WORDS ─── */
function ManageWords({ defaults, custom, onAdd, onRemove, newWord, setNewWord, mastery }) {
  return (
    <div style={S.gameContainer}>
      <h2 style={S.h2}>📝 Manage Your Words</h2>
      <div style={S.addWordRow}>
        <input value={newWord} onChange={(e) => setNewWord(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") onAdd(); }}
          placeholder="Add a new word..." style={S.addInput} />
        <button onClick={onAdd} style={S.addBtn}>+ Add</button>
      </div>
      {custom.length > 0 && (
        <>
          <h3 style={S.h3}>Your custom words</h3>
          <div style={S.wordList}>
            {custom.map(w => (
              <div key={w} style={S.wordItem}>
                <span style={S.wordItemText}>{w}</span>
                {mastery[w] && <span style={S.wordMastery}>{mastery[w].correct}/{mastery[w].attempts}</span>}
                <button onClick={() => onRemove(w)} style={S.removeBtn}>✕</button>
              </div>
            ))}
          </div>
        </>
      )}
      <h3 style={S.h3}>Standard words ({defaults.length})</h3>
      <div style={S.wordList}>
        {defaults.map(w => (
          <div key={w} style={S.wordItem}>
            <span style={S.wordItemText}>{w}</span>
            {mastery[w] && <span style={S.wordMastery}>✓ {mastery[w].correct} / {mastery[w].attempts}</span>}
            {mastery[w]?.correct >= 3 && <span>🌟</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── STYLES ─── */
const S = {
  app: { minHeight: "100vh", background: "linear-gradient(160deg, #FFF7ED 0%, #FEF3C7 30%, #ECFDF5 70%, #EFF6FF 100%)", fontFamily: "'Quicksand', sans-serif", display: "flex", flexDirection: "column" },
  loadingScreen: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: "#FFF7ED" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "rgba(255,255,255,0.7)", backdropFilter: "blur(10px)", borderBottom: "2px solid #f0e6d6", position: "sticky", top: 0, zIndex: 100 },
  headerTitle: { display: "flex", alignItems: "center", gap: 8 },
  h1: { fontFamily: "'Fredoka', sans-serif", fontSize: "1.3rem", fontWeight: 700, color: "#DC2626", margin: 0 },
  backBtn: { background: "none", border: "none", fontFamily: "'Quicksand', sans-serif", fontSize: "0.95rem", fontWeight: 600, color: "#6B7280", cursor: "pointer", padding: "4px 8px" },
  starCount: { display: "flex", alignItems: "center", gap: 4, background: "#FFFBEB", padding: "6px 12px", borderRadius: 20, border: "2px solid #FCD34D" },
  starNum: { fontFamily: "'Fredoka', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "#D97706" },
  main: { flex: 1, padding: "16px", maxWidth: 600, margin: "0 auto", width: "100%", boxSizing: "border-box" },
  homeContainer: { display: "flex", flexDirection: "column", gap: 16 },
  progressBar: { background: "rgba(255,255,255,0.8)", borderRadius: 16, padding: "12px 16px", border: "2px solid #e8dfd3" },
  progressLabel: { display: "flex", justifyContent: "space-between", fontSize: "0.85rem", fontWeight: 600, color: "#6B7280", marginBottom: 8 },
  progressTrack: { height: 12, background: "#F3F4F6", borderRadius: 6, overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, #10B981, #34D399)", borderRadius: 6, transition: "width 0.5s ease", minWidth: 4 },
  gameGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  gameCard: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "20px 12px", background: "rgba(255,255,255,0.9)", border: "3px solid", borderRadius: 20, cursor: "pointer", fontFamily: "'Quicksand', sans-serif", transition: "all 0.2s ease", animation: "fadeUp 0.4s ease both", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
  gameIcon: { fontSize: "2.2rem" },
  gameLabel: { fontFamily: "'Fredoka', sans-serif", fontWeight: 600, fontSize: "1rem", color: "#374151" },
  gameDesc: { fontSize: "0.75rem", color: "#9CA3AF", textAlign: "center" },
  manageBtn: { background: "rgba(255,255,255,0.7)", border: "2px dashed #d4c9b8", borderRadius: 16, padding: "12px", fontFamily: "'Quicksand', sans-serif", fontWeight: 600, fontSize: "0.95rem", color: "#6B7280", cursor: "pointer" },
  gameContainer: { display: "flex", flexDirection: "column", alignItems: "center", gap: 16, animation: "fadeUp 0.3s ease" },
  instruction: { fontFamily: "'Fredoka', sans-serif", fontSize: "1.05rem", color: "#4B5563", textAlign: "center", margin: 0, lineHeight: 1.5 },
  redWord: { color: "#DC2626", fontWeight: 700, fontSize: "1.2em", background: "#FEE2E2", padding: "2px 10px", borderRadius: 8 },
  flashcard: { width: "260px", height: "180px", borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", cursor: "pointer", transition: "all 0.5s ease", border: "3px solid rgba(255,255,255,0.5)" },
  flashcardWord: { fontFamily: "'Fredoka', sans-serif", fontSize: "2.5rem", fontWeight: 700, color: "#DC2626" },
  btnRow: { display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" },
  hearBtn: { background: "#E0F2FE", border: "2px solid #60A5FA", borderRadius: 14, padding: "10px 18px", fontFamily: "'Quicksand', sans-serif", fontWeight: 600, fontSize: "0.95rem", color: "#1E40AF", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 },
  correctBtn: { background: "linear-gradient(135deg, #10B981, #34D399)", border: "none", borderRadius: 14, padding: "12px 24px", fontFamily: "'Fredoka', sans-serif", fontWeight: 600, fontSize: "1rem", color: "#fff", cursor: "pointer", boxShadow: "0 4px 12px rgba(16,185,129,0.3)" },
  tryAgainBtn: { background: "#FEF3C7", border: "2px solid #F59E0B", borderRadius: 14, padding: "10px 20px", fontFamily: "'Quicksand', sans-serif", fontWeight: 600, fontSize: "0.95rem", color: "#92400E", cursor: "pointer" },
  nextBtn: { background: "linear-gradient(135deg, #6366F1, #818CF8)", border: "none", borderRadius: 14, padding: "12px 28px", fontFamily: "'Fredoka', sans-serif", fontWeight: 600, fontSize: "1rem", color: "#fff", cursor: "pointer", boxShadow: "0 4px 12px rgba(99,102,241,0.3)" },
  hintBtn: { background: "#FEF3C7", border: "2px solid #FCD34D", borderRadius: 14, padding: "10px 18px", fontFamily: "'Quicksand', sans-serif", fontWeight: 600, color: "#92400E", cursor: "pointer" },
  bigSpeaker: { width: 100, height: 100, borderRadius: "50%", background: "linear-gradient(135deg, #3B82F6, #60A5FA)", border: "4px solid #93C5FD", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", color: "#fff", cursor: "pointer", boxShadow: "0 6px 20px rgba(59,130,246,0.3)", animation: "pulse 2s ease-in-out infinite" },
  spellingInput: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%" },
  letterBoxes: { display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" },
  letterBox: { width: 44, height: 52, borderRadius: 12, border: "3px solid", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Fredoka', sans-serif", fontSize: "1.5rem", fontWeight: 700, color: "#374151", transition: "all 0.2s ease" },
  hiddenInput: { width: "80%", maxWidth: 300, padding: "12px 16px", borderRadius: 14, border: "2px solid #d4c9b8", fontFamily: "'Fredoka', sans-serif", fontSize: "1.2rem", textAlign: "center", letterSpacing: "0.15em", outline: "none", background: "#FFFDF7" },
  feedback: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8, animation: "fadeUp 0.3s ease" },
  sentenceArea: { width: "100%", minHeight: 60, background: "rgba(255,255,255,0.9)", borderRadius: 16, border: "3px dashed #d4c9b8", padding: "12px", display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "center" },
  wordPool: { display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  wordChip: { padding: "10px 18px", borderRadius: 14, border: "2px solid", fontFamily: "'Fredoka', sans-serif", fontSize: "1.1rem", fontWeight: 600, cursor: "pointer", transition: "all 0.15s ease" },
  detectiveSentence: { display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", padding: "16px 0" },
  detectiveWord: { padding: "14px 22px", borderRadius: 16, border: "3px solid", fontFamily: "'Fredoka', sans-serif", fontSize: "1.3rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s ease", color: "#374151", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
  createArea: { width: "100%", display: "flex", flexDirection: "column", gap: 10 },
  textarea: { width: "100%", padding: "14px", borderRadius: 16, border: "2px solid #d4c9b8", fontFamily: "'Quicksand', sans-serif", fontSize: "1.1rem", outline: "none", background: "#FFFDF7", resize: "none", boxSizing: "border-box" },
  h2: { fontFamily: "'Fredoka', sans-serif", fontSize: "1.3rem", fontWeight: 700, color: "#374151", margin: 0 },
  h3: { fontFamily: "'Fredoka', sans-serif", fontSize: "1rem", fontWeight: 600, color: "#6B7280", margin: 0, alignSelf: "flex-start" },
  addWordRow: { display: "flex", gap: 8, width: "100%" },
  addInput: { flex: 1, padding: "10px 14px", borderRadius: 12, border: "2px solid #d4c9b8", fontFamily: "'Quicksand', sans-serif", fontSize: "1rem", outline: "none", background: "#FFFDF7" },
  addBtn: { background: "linear-gradient(135deg, #10B981, #34D399)", border: "none", borderRadius: 12, padding: "10px 18px", fontFamily: "'Fredoka', sans-serif", fontWeight: 600, color: "#fff", cursor: "pointer" },
  wordList: { width: "100%", display: "flex", flexDirection: "column", gap: 4, maxHeight: 300, overflowY: "auto" },
  wordItem: { display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "rgba(255,255,255,0.8)", borderRadius: 10, border: "1px solid #e8dfd3" },
  wordItemText: { flex: 1, fontFamily: "'Fredoka', sans-serif", fontWeight: 600, color: "#374151" },
  wordMastery: { fontSize: "0.8rem", color: "#10B981", fontWeight: 600 },
  removeBtn: { background: "#FEE2E2", border: "none", borderRadius: 8, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#DC2626", fontWeight: 700 },
};
