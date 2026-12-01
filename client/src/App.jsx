import { useEffect, useState } from "react";

const occasions = [
  "Diwali",
  "Pongal / Sankranti",
  "Holi",
  "Eid Mubarak",
  "Birthday",
  "Friendship",
  "Congratulations",
  "Thank You",
];

const themes = [
  { id: "royal", name: "Royal Festive", colors: ["#7c1831", "#e7b65a"], note: "Gold & maroon" },
  { id: "rangoli", name: "Rangoli", colors: ["#eb654d", "#8d5aca"], note: "Vibrant & joyful" },
  { id: "lotus", name: "Lotus Pastel", colors: ["#d97f9e", "#f0c9d4"], note: "Soft & graceful" },
  { id: "minimal", name: "Classic Minimal", colors: ["#536b5b", "#d9d4bf"], note: "Calm & timeless" },
];

const presets = [
  { label: "Festive wishes", text: "May your home be filled with light, laughter, and all the little things that make life beautiful. Wishing you joy and prosperity!" },
  { label: "Warm blessings", text: "Sending you love, warmth, and heartfelt blessings. May the days ahead bring peace, good health, and countless reasons to smile." },
  { label: "Birthday cheer", text: "May your special day be as wonderful as you are! Here's to new adventures, big dreams, and a year full of happiness." },
  { label: "Friendship note", text: "Life is brighter with a friend like you by my side. Thank you for every laugh, every memory, and simply being you!" },
];

const initialForm = { name: "", occasion: "Diwali", message: "", theme: "royal" };

function App() {
  const [form, setForm] = useState(initialForm);
  const [greetings, setGreetings] = useState([]);
  const [opened, setOpened] = useState(false);
  const [sparkles, setSparkles] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedTheme = themes.find((theme) => theme.id === form.theme) ?? themes[0];
  const greetingLine = {
    Diwali: "Wishing you a bright & beautiful Diwali",
    "Pongal / Sankranti": "May your harvest be joyful & abundant",
    Holi: "Wishing you a vibrant, colourful Holi",
    "Eid Mubarak": "Wishing you peace, joy & togetherness",
    Birthday: "Wishing you the happiest of birthdays",
    Friendship: "Celebrating the wonderful friend you are",
    Congratulations: "Here's to your wonderful achievement",
    "Thank You": "A little note, with a whole lot of gratitude",
  }[form.occasion];

  useEffect(() => {
    loadGreetings();
  }, []);

  async function loadGreetings() {
    try {
      const response = await fetch("/api/greetings");
      if (!response.ok) throw new Error("Could not load saved greetings.");
      setGreetings(await response.json());
    } catch (requestError) {
      setError(`${requestError.message} Is the API running on port 4000?`);
    } finally {
      setLoading(false);
    }
  }

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setOpened(false);
  }

  async function saveGreeting(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/greetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save your greeting.");
      setGreetings((current) => [result, ...current]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteGreeting(id) {
    setError("");
    try {
      const response = await fetch(`/api/greetings/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not delete this greeting.");
      }
      setGreetings((current) => current.filter((greeting) => greeting.id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Shubh Sandesh home">
          <span className="brand-mark">✳</span>
          <span>shubh<span className="brand-light">sandesh</span></span>
        </a>
        <span className="top-note"><span className="online-dot" /> A little joy, made personal</span>
      </header>

      <section className="hero">
        <div className="hero-decoration decoration-one">✺</div>
        <div className="hero-decoration decoration-two">✳</div>
        <p className="eyebrow"><span /> THE ART OF SENDING LOVE <span /></p>
        <h1>Some feelings deserve<br />a <em>beautiful</em> beginning.</h1>
        <p className="hero-copy">Create a little moment of magic. Choose your colours, add your words, and send a smile across the miles.</p>
        <a className="scroll-cue" href="#create">MAKE YOUR GREETING <span>↓</span></a>
      </section>

      <section className="workspace" id="create">
        <div className="section-heading">
          <div><p className="eyebrow eyebrow-dark">MADE WITH HEART</p><h2>Your words, your wonder.</h2></div>
          <span className="step-pill"><span>01</span> CREATE YOUR CARD</span>
        </div>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <div className="maker-grid">
          <form className="form-panel" onSubmit={saveGreeting}>
            <label className="field-label" htmlFor="name">WHO'S IT FOR?<span className="required">*</span></label>
            <input id="name" name="name" value={form.name} onChange={updateForm} placeholder="e.g. Rohan Sharma" maxLength="80" required />

            <label className="field-label" htmlFor="occasion">WHAT ARE WE CELEBRATING?<span className="required">*</span></label>
            <div className="select-wrap">
              <select id="occasion" name="occasion" value={form.occasion} onChange={updateForm}>
                {occasions.map((occasion) => <option key={occasion}>{occasion}</option>)}
              </select>
              <span className="select-arrow">⌄</span>
            </div>

            <label className="field-label" htmlFor="message">ADD A PERSONAL NOTE<span className="required">*</span></label>
            <textarea id="message" name="message" value={form.message} onChange={updateForm} placeholder="A few heartfelt words go a long way..." rows="4" maxLength="1000" required />
            <div className="textarea-meta"><span>{form.message.length}/1000</span><span>NEED A LITTLE INSPIRATION?</span></div>
            <div className="preset-list">
              {presets.map((preset) => (
                <button className="preset-chip" type="button" key={preset.label} onClick={() => { setForm((current) => ({ ...current, message: preset.text })); setOpened(false); }}>
                  <span>✦</span> {preset.label}
                </button>
              ))}
            </div>

            <div className="field-label theme-label">CHOOSE YOUR PALETTE</div>
            <div className="theme-grid">
              {themes.map((theme) => (
                <button
                  type="button"
                  key={theme.id}
                  className={`theme-option ${form.theme === theme.id ? "is-selected" : ""}`}
                  onClick={() => { setForm((current) => ({ ...current, theme: theme.id })); setOpened(false); }}
                  aria-pressed={form.theme === theme.id}
                >
                  <span className="swatches"><i style={{ background: theme.colors[0] }} /><i style={{ background: theme.colors[1] }} /></span>
                  <span className="theme-name">{theme.name}</span>
                  <span className="theme-note">{theme.note}</span>
                  {form.theme === theme.id && <span className="theme-check">✓</span>}
                </button>
              ))}
            </div>

            <label className="motion-toggle">
              <input type="checkbox" checked={sparkles} onChange={(event) => setSparkles(event.target.checked)} />
              <span className="toggle-track"><span /></span>
              <span>Add a little festive sparkle</span>
              <span className="sparkle-icon">✧</span>
            </label>

            <button type="submit" className="save-button" disabled={saving || !form.name.trim() || !form.message.trim()}>
              <span>{saving ? "SAVING YOUR GREETING..." : "SAVE THIS GREETING"}</span><span>↗</span>
            </button>
            <p className="save-note">Saved on this device, ready whenever you are.</p>
          </form>

          <aside className="preview-column">
            <div className="preview-topline"><span>YOUR LIVE PREVIEW</span><span className="live-dot" /> LIVE</div>
            <article className={`greeting-card theme-${form.theme} ${opened ? "is-open" : ""} ${sparkles && opened ? "has-sparkles" : ""}`}>
              <div className="card-pattern" />
              <span className="card-corner corner-tl">✳</span><span className="card-corner corner-tr">✳</span>
              <span className="card-corner corner-bl">✳</span><span className="card-corner corner-br">✳</span>
              {sparkles && opened && <div className="card-sparkles" aria-hidden="true">{["✦", "✧", "✺", "✦", "✧", "✺"].map((item, index) => <span key={index}>{item}</span>)}</div>}
              <div className="card-content">
                <span className="card-ornament">❧ &nbsp; ✦ &nbsp; ❧</span>
                <span className="card-kicker">{form.occasion.toUpperCase()}</span>
                <div className="card-rule"><i />✦<i /></div>
                <h3>{greetingLine}</h3>
                <p className="card-recipient">{form.name.trim() || "Someone wonderful"}</p>
                <p className="card-message">{form.message || "Your thoughtful words will find their place here..."} </p>
                <span className="card-signoff">With love, always <span>♥</span></span>
                <span className="card-ornament card-bottom-ornament">❧ &nbsp; ✦ &nbsp; ❧</span>
              </div>
            </article>
            <button type="button" className={`open-button ${opened ? "opened" : ""}`} onClick={() => setOpened((value) => !value)}>
              <span>{opened ? "CLOSE YOUR CARD" : "OPEN YOUR CARD"}</span><span>{opened ? "−" : "↗"}</span>
            </button>
            <p className="preview-caption">{opened ? "A little joy, just for them." : "Tap to reveal the magic ✨"}</p>
          </aside>
        </div>
      </section>

      <section className="saved-section">
        <div className="saved-heading">
          <div><p className="eyebrow eyebrow-dark">KEPT CLOSE</p><h2>Your saved greetings<span className="count-badge">{greetings.length}</span></h2></div>
          <p>Every thoughtful word, all in one place.</p>
        </div>
        {loading ? <p className="empty-state">Gathering your greetings...</p> : greetings.length === 0 ? (
          <div className="empty-state"><span>✧</span><p>Your saved cards will appear here.</p><small>Make someone's day with your first greeting above.</small></div>
        ) : (
          <div className="saved-grid">
            {greetings.map((greeting) => (
              <article className={`saved-card theme-${greeting.theme}`} key={greeting.id}>
                <div className="saved-card-top"><span className="saved-occasion">{greeting.occasion}</span><button className="delete-button" onClick={() => deleteGreeting(greeting.id)} aria-label={`Delete greeting for ${greeting.name}`}>×</button></div>
                <h3>{greeting.name}</h3><p className="saved-message">{greeting.message}</p>
                <span className="saved-date">{new Date(greeting.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer><span className="footer-flower">✳</span><span>Made with a little <i>♥</i> and a lot of joy.</span><span>SHUBH SANDESH · 2025</span></footer>
    </main>
  );
}

export default App;
