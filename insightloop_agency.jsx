import { useState, useEffect, useRef } from "react";

const CLAUDE_MODEL = "claude-sonnet-4-20250514";

// InsightLoop brand colors extracted from logo
const B = {
  navy: "#1a2744",
  navyLight: "#243258",
  orange: "#c8502a",
  orangeLight: "#e06040",
  amber: "#e8a020",
  amberLight: "#f0b840",
  purple: "#7a5a8a",
  purpleLight: "#9a7aaa",
  cream: "#f5f0e8",
  white: "#ffffff",
};

async function callClaude(messages, system = "") {
  const body = { model: CLAUDE_MODEL, max_tokens: 1000, messages };
  if (system) body.system = system;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return data.content?.map(b => b.text || "").join("") || "";
}

const EXPERTISE = ["SEO", "Social Media", "PPC/Ads", "Content Marketing", "Email Marketing", "Video Marketing", "Influencer Marketing", "Brand Strategy", "Web Analytics", "E-commerce Marketing"];

const MOCK_MARKETERS = [
  { id: 1, name: "Aarav Mehta", avatar: "AM", avatarColor: B.orange, expertise: ["SEO", "Web Analytics", "Content Marketing"], experience: 7, rate: 800, rating: 4.9, projects: 43, bio: "Ex-Google SEO specialist helping brands dominate search rankings.", location: "Mumbai" },
  { id: 2, name: "Priya Sharma", avatar: "PS", avatarColor: B.purple, expertise: ["Social Media", "Influencer Marketing", "Brand Strategy"], experience: 5, rate: 650, rating: 4.8, projects: 31, bio: "Built viral campaigns for 50+ D2C brands across India.", location: "Delhi" },
  { id: 3, name: "Rahul Nair", avatar: "RN", avatarColor: B.navy, expertise: ["PPC/Ads", "E-commerce Marketing", "Web Analytics"], experience: 6, rate: 900, rating: 4.7, projects: 58, bio: "Performance marketer with ₹10Cr+ in managed ad spend.", location: "Bangalore" },
  { id: 4, name: "Sneha Kapoor", avatar: "SK", avatarColor: B.amber, expertise: ["Email Marketing", "Content Marketing", "Brand Strategy"], experience: 4, rate: 500, rating: 4.9, projects: 22, bio: "Email automation expert with avg 40% open rates.", location: "Pune" },
  { id: 5, name: "Dev Patel", avatar: "DP", avatarColor: B.orange, expertise: ["Video Marketing", "Social Media", "Influencer Marketing"], experience: 8, rate: 1100, rating: 4.6, projects: 67, bio: "YouTube & Reels strategist behind 3 viral brand campaigns.", location: "Hyderabad" },
  { id: 6, name: "Ananya Roy", avatar: "AR", avatarColor: B.purple, expertise: ["SEO", "PPC/Ads", "E-commerce Marketing"], experience: 9, rate: 1200, rating: 5.0, projects: 89, bio: "Full-funnel growth marketer. Top-rated for 3 years running.", location: "Chennai" },
];

// Logo SVG inline — matches InsightLoop brand (hexagonal infinity + i + arrow motif)
function Logo({ size = 36 }) {
  return (
    <svg width={size * 2.4} height={size} viewBox="0 0 120 50" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Left hex */}
      <polygon points="18,4 30,4 36,14 30,24 18,24 12,14" fill={B.orange} opacity="0.9"/>
      <polygon points="20,8 28,8 32,14 28,20 20,20 16,14" fill={B.amber} opacity="0.7"/>
      {/* i dot */}
      <circle cx="24" cy="11" r="2.5" fill={B.white}/>
      {/* i stem */}
      <rect x="22.5" y="14" width="3" height="5" rx="1.2" fill={B.white}/>
      {/* Right hex */}
      <polygon points="50,4 62,4 68,14 62,24 50,24 44,14" fill={B.navy} opacity="0.95"/>
      <polygon points="52,8 60,8 64,14 60,20 52,20 48,14" fill={B.purple} opacity="0.6"/>
      {/* Arrow */}
      <polyline points="50,17 57,11 64,17" stroke={B.amber} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <polyline points="57,11 57,20" stroke={B.amber} strokeWidth="2.5" strokeLinecap="round" fill="none"/>
      {/* INSIGHTLOOP text */}
      <text x="0" y="40" fontFamily="'DM Sans', sans-serif" fontWeight="800" fontSize="13" fill={B.navy} letterSpacing="-0.3">INSIGHT</text>
      <text x="47" y="40" fontFamily="'DM Sans', sans-serif" fontWeight="800" fontSize="13" fill={B.orange} letterSpacing="-0.3">LOOP</text>
      <text x="1" y="49" fontFamily="'DM Sans', sans-serif" fontWeight="500" fontSize="6" fill={B.purple} letterSpacing="1.5">DIGITAL MARKETING</text>
    </svg>
  );
}

function Tag({ children }) {
  return <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 999, fontSize: "0.73rem", fontWeight: 600, background: `${B.orange}18`, color: B.orange, border: `1px solid ${B.orange}30`, marginRight: 4, marginBottom: 4 }}>{children}</span>;
}

function Notif({ msg }) {
  if (!msg) return null;
  return <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, background: `${B.amber}20`, border: `1px solid ${B.amber}60`, color: B.amber, padding: "1rem 1.5rem", borderRadius: 14, maxWidth: 400, fontSize: "0.85rem", fontWeight: 500, lineHeight: 1.5, boxShadow: `0 4px 24px ${B.navy}40` }}>{msg}</div>;
}

const APP_STYLE = { minHeight: "100vh", background: "#f7f4ef", color: B.navy, fontFamily: "'DM Sans', sans-serif", position: "relative" };
const CARD = { background: B.white, border: `1px solid ${B.navy}12`, borderRadius: 20, padding: "2rem", boxShadow: `0 2px 20px ${B.navy}08` };
const INPUT = { width: "100%", padding: "0.8rem 1rem", borderRadius: 12, border: `1.5px solid ${B.navy}18`, background: B.white, color: B.navy, fontSize: "0.95rem", outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans', sans-serif", transition: "border-color 0.2s" };
const LABEL = { fontSize: "0.75rem", fontWeight: 700, color: B.purple, letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: "0.4rem", display: "block" };
const BTN_P = { background: `linear-gradient(135deg, ${B.orange}, ${B.amber})`, color: B.white, padding: "0.8rem 2rem", borderRadius: 12, border: "none", cursor: "pointer", fontWeight: 700, fontSize: "0.95rem", letterSpacing: "-0.01em" };
const BTN_S = { background: "transparent", color: B.navy, padding: "0.8rem 2rem", borderRadius: 12, border: `1.5px solid ${B.navy}30`, cursor: "pointer", fontWeight: 600, fontSize: "0.95rem" };
const MUTED = { color: `${B.navy}70`, fontSize: "0.88rem" };

function Nav({ onBack, screen }) {
  return (
    <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 2rem", borderBottom: `1px solid ${B.navy}10`, background: B.white, position: "sticky", top: 0, zIndex: 100, boxShadow: `0 1px 12px ${B.navy}08` }}>
      <Logo size={32} />
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        {screen && <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "4px 12px", borderRadius: 999, background: `${B.orange}12`, color: B.orange, textTransform: "uppercase", letterSpacing: "0.05em" }}>{screen}</span>}
        {onBack && <button style={BTN_S} onClick={onBack}>← Back</button>}
      </div>
    </nav>
  );
}

function StepBar({ steps, current }) {
  return (
    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2.5rem" }}>
      {steps.map((st, i) => (
        <div key={st} style={{ flex: 1 }}>
          <div style={{ height: 4, borderRadius: 99, background: i < current ? `linear-gradient(90deg, ${B.orange}, ${B.amber})` : `${B.navy}15`, marginBottom: 8, transition: "all 0.3s" }} />
          <span style={{ fontSize: "0.7rem", color: i < current ? B.orange : `${B.navy}40`, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>{st}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [companyData, setCompanyData] = useState({});
  const [marketerData, setMarketerData] = useState({});
  const [aiSuggestions, setAiSuggestions] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [selectedMarketer, setSelectedMarketer] = useState(null);
  const [filteredMarketers, setFilteredMarketers] = useState(MOCK_MARKETERS);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [paymentAmount, setPaymentAmount] = useState(5000);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [step, setStep] = useState(1);
  const [marketerStep, setMarketerStep] = useState(1);
  const [notification, setNotification] = useState("");
  const [hoveredCard, setHoveredCard] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  const showNotif = (msg) => { setNotification(msg); setTimeout(() => setNotification(""), 4000); };

  const setCD = (key, val) => setCompanyData(p => ({ ...p, [key]: val }));
  const setMD = (key, val) => setMarketerData(p => ({ ...p, [key]: val }));

  const getAISuggestions = async () => {
    setLoadingAI(true);
    const prompt = `A company wants digital marketing help:
Company: ${companyData.name} | Industry: ${companyData.industry} | Size: ${companyData.size}
Budget: ${companyData.budget}/month | Timeline: ${companyData.timeline}
Target Audience: ${companyData.audience}
Goals: ${companyData.goals}
Challenges: ${companyData.challenges}
Current Channels: ${companyData.channels || "None"}

Provide 4-5 specific digital marketing strategies. Format each as:
**Strategy Name** - Explanation (2-3 sentences with expected impact and why it fits their profile). Be specific.`;
    const res = await callClaude([{ role: "user", content: prompt }], "You are a senior digital marketing strategist at InsightLoop. Give precise, data-backed recommendations tailored to the company.");
    setAiSuggestions(res);
    setLoadingAI(false);
    const lower = res.toLowerCase();
    const matched = MOCK_MARKETERS.filter(m => m.expertise.some(e => lower.includes(e.toLowerCase().split("/")[0])));
    setFilteredMarketers(matched.length >= 2 ? matched : MOCK_MARKETERS);
    setScreen("suggestions");
  };

  const handlePayment = () => {
    setProcessingPayment(true);
    setTimeout(() => {
      setProcessingPayment(false);
      const agency = Math.round(paymentAmount * 0.20);
      const marketerGets = paymentAmount - agency;
      showNotif(`✓ Payment of ₹${paymentAmount.toLocaleString()} confirmed! InsightLoop fee: ₹${agency.toLocaleString()} | ${selectedMarketer.name} receives: ₹${marketerGets.toLocaleString()}`);
      setChatMessages([
        { from: "system", text: `Project started! InsightLoop agency fee: ₹${agency.toLocaleString()} (20%) · ${selectedMarketer.name} earns: ₹${marketerGets.toLocaleString()} (80%)`, time: now() },
        { from: "marketer", text: `Hi! I'm ${selectedMarketer.name} — thrilled to work with ${companyData.name}! I've reviewed your brief and AI strategy. Let's start with a quick audit of your existing channels. Do you have access to your Google Analytics or Meta Ads account?`, time: now() }
      ]);
      setScreen("workspace");
    }, 2800);
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const txt = chatInput;
    setChatInput("");
    const userMsg = { from: "user", text: txt, time: now() };
    setChatMessages(p => [...p, userMsg]);
    const history = chatMessages.filter(m => m.from !== "system").slice(-8).map(m => ({ role: m.from === "user" ? "user" : "assistant", content: m.text }));
    const res = await callClaude([...history, { role: "user", content: txt }],
      `You are ${selectedMarketer?.name}, a digital marketing expert specializing in ${selectedMarketer?.expertise?.join(", ")}. The client is ${companyData.name} (${companyData.industry}). Their goal: ${companyData.goals}. Be professional, warm, practical. Max 3 sentences.`);
    setChatMessages(p => [...p, { from: "marketer", text: res, time: now() }]);
  };

  const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const agency = Math.round(paymentAmount * 0.2);
  const marketerGets = paymentAmount - agency;

  // ─── LANDING ───
  if (screen === "landing") return (
    <div style={APP_STYLE}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet" />
      <Notif msg={notification} />
      {/* Hero BG */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-10%", right: "-5%", width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle, ${B.orange}12 0%, transparent 70%)` }} />
        <div style={{ position: "absolute", bottom: "-10%", left: "-5%", width: 500, height: 500, borderRadius: "50%", background: `radial-gradient(circle, ${B.purple}10 0%, transparent 70%)` }} />
        <div style={{ position: "absolute", top: "30%", left: "30%", width: 400, height: 400, borderRadius: "50%", background: `radial-gradient(circle, ${B.amber}08 0%, transparent 70%)` }} />
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>
        <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.25rem 3rem", background: "transparent" }}>
          <Logo size={38} />
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button style={{ ...BTN_S, padding: "0.6rem 1.4rem", fontSize: "0.88rem" }} onClick={() => { setScreen("marketer-onboard"); setMarketerStep(1); }}>Marketer Login</button>
            <button style={{ ...BTN_P, padding: "0.6rem 1.4rem", fontSize: "0.88rem" }} onClick={() => { setScreen("company-onboard"); setStep(1); }}>Get Started</button>
          </div>
        </nav>

        <div style={{ maxWidth: 960, margin: "0 auto", padding: "5rem 2rem 3rem", textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "6px 16px", borderRadius: 999, background: `${B.amber}15`, border: `1px solid ${B.amber}40`, marginBottom: "2rem" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: B.amber, display: "inline-block" }} />
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: B.amber, letterSpacing: "0.06em", textTransform: "uppercase" }}>AI-Powered Marketing Matchmaking</span>
          </div>
          <h1 style={{ fontSize: "clamp(2.8rem, 7vw, 5rem)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, margin: "0 0 1.5rem", color: B.navy }}>
            Your Brand Deserves<br />
            <span style={{ background: `linear-gradient(135deg, ${B.orange}, ${B.amber})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Marketing That Works</span>
          </h1>
          <p style={{ ...MUTED, fontSize: "1.15rem", maxWidth: 560, margin: "0 auto 3.5rem", lineHeight: 1.8, color: `${B.navy}80` }}>
            InsightLoop's AI analyzes your business and matches you with the perfect digital marketers. Pay securely, collaborate in real-time, see results.
          </p>

          {/* Role Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", maxWidth: 680, margin: "0 auto 4rem" }}>
            {[
              { emoji: "🏢", title: "I'm a Company", sub: "Get AI strategy + matched marketers", cta: "Start as Company", col: B.orange, action: () => { setScreen("company-onboard"); setStep(1); } },
              { emoji: "🎯", title: "I'm a Marketer", sub: "Join & get matched with clients", cta: "Join as Marketer", col: B.purple, action: () => { setScreen("marketer-onboard"); setMarketerStep(1); } },
            ].map(({ emoji, title, sub, cta, col, action }) => (
              <div key={title} style={{ ...CARD, cursor: "pointer", transition: "all 0.25s", border: hoveredCard === title ? `2px solid ${col}50` : `1px solid ${B.navy}10`, transform: hoveredCard === title ? "translateY(-6px)" : "none", boxShadow: hoveredCard === title ? `0 16px 48px ${col}18` : `0 2px 20px ${B.navy}08` }}
                onMouseEnter={() => setHoveredCard(title)} onMouseLeave={() => setHoveredCard(null)} onClick={action}>
                <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{emoji}</div>
                <div style={{ fontWeight: 800, fontSize: "1.1rem", color: B.navy, marginBottom: "0.4rem" }}>{title}</div>
                <div style={{ ...MUTED, marginBottom: "1.5rem", lineHeight: 1.6 }}>{sub}</div>
                <button style={{ ...BTN_P, background: `linear-gradient(135deg, ${col}, ${col}aa)`, width: "100%", padding: "0.7rem" }}>{cta}</button>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", maxWidth: 800, margin: "0 auto" }}>
            {[["500+", "Expert Marketers", B.orange], ["₹50Cr+", "Revenue Generated", B.amber], ["4.9★", "Average Rating", B.purple], ["98%", "Client Satisfaction", B.navy]].map(([v, l, c]) => (
              <div key={l} style={{ ...CARD, padding: "1.25rem", textAlign: "center", border: `1px solid ${c}15` }}>
                <div style={{ fontSize: "1.6rem", fontWeight: 800, color: c }}>{v}</div>
                <div style={{ ...MUTED, fontSize: "0.78rem", marginTop: "0.25rem" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div style={{ background: B.navy, padding: "4rem 2rem", marginTop: "2rem" }}>
          <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: B.white, letterSpacing: "-0.03em", marginBottom: "0.5rem" }}>How InsightLoop Works</h2>
            <p style={{ color: `${B.white}60`, marginBottom: "3rem" }}>From onboarding to results in minutes</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.5rem" }}>
              {[["📝", "Share Your Brief", "Tell us about your business, goals & budget"], ["🤖", "AI Analysis", "Our AI crafts a personalized marketing strategy"], ["🤝", "Choose Marketer", "Pick from AI-matched verified experts"], ["🚀", "Start Growing", "Pay securely, collaborate & track results"]].map(([icon, t, d], i) => (
                <div key={t} style={{ textAlign: "center", padding: "1.5rem 1rem" }}>
                  <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>{icon}</div>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg, ${B.orange}, ${B.amber})`, color: B.white, fontWeight: 800, fontSize: "0.8rem", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 0.75rem" }}>{i + 1}</div>
                  <div style={{ color: B.white, fontWeight: 700, marginBottom: "0.5rem", fontSize: "0.95rem" }}>{t}</div>
                  <div style={{ color: `${B.white}55`, fontSize: "0.82rem", lineHeight: 1.6 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── COMPANY ONBOARDING ───
  if (screen === "company-onboard") return (
    <div style={APP_STYLE}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Notif msg={notification} />
      <Nav onBack={() => setScreen("landing")} screen="Company Signup" />
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "3rem 2rem" }}>
        <StepBar steps={["Business Info", "Audience & Goals", "Budget"]} current={step} />
        <div style={CARD}>
          <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.02em", marginBottom: "0.5rem" }}>
            {step === 1 ? "Tell us about your company" : step === 2 ? "Who are you trying to reach?" : "Budget & timeline"}
          </h2>
          <p style={{ ...MUTED, marginBottom: "1.8rem" }}>{step === 1 ? "Step 1 of 3 — Basic information" : step === 2 ? "Step 2 of 3 — Goals & audience" : "Step 3 of 3 — Last step!"}</p>

          {step === 1 && <div style={{ display: "grid", gap: "1.2rem" }}>
            {[["Company Name", "name", "text", "e.g. Acme Pvt Ltd"], ["Industry / Sector", "industry", "text", "e.g. E-commerce, SaaS, Healthcare"], ["Website", "website", "text", "https://yoursite.com"]].map(([lbl, key, type, ph]) => (
              <div key={key}><label style={LABEL}>{lbl}</label><input style={INPUT} type={type} placeholder={ph} value={companyData[key] || ""} onChange={e => setCD(key, e.target.value)} /></div>
            ))}
            <div><label style={LABEL}>Company Size</label>
              <select style={INPUT} value={companyData.size || ""} onChange={e => setCD("size", e.target.value)}>
                <option value="">Select size</option>
                {["1–10 employees", "11–50 employees", "51–200 employees", "201–500 employees", "500+ employees"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>}

          {step === 2 && <div style={{ display: "grid", gap: "1.2rem" }}>
            <div><label style={LABEL}>Target Audience</label><textarea style={{ ...INPUT, minHeight: 85, resize: "vertical" }} placeholder="Describe your ideal customer (age, location, interests, pain points)..." value={companyData.audience || ""} onChange={e => setCD("audience", e.target.value)} /></div>
            <div><label style={LABEL}>Marketing Goals</label><textarea style={{ ...INPUT, minHeight: 85, resize: "vertical" }} placeholder="e.g. Increase brand awareness, drive D2C sales, generate B2B leads..." value={companyData.goals || ""} onChange={e => setCD("goals", e.target.value)} /></div>
            <div><label style={LABEL}>Current Marketing Channels</label><input style={INPUT} placeholder="e.g. Instagram, Google Ads, Email newsletters (or 'None yet')" value={companyData.channels || ""} onChange={e => setCD("channels", e.target.value)} /></div>
          </div>}

          {step === 3 && <div style={{ display: "grid", gap: "1.2rem" }}>
            <div><label style={LABEL}>Monthly Marketing Budget</label>
              <select style={INPUT} value={companyData.budget || ""} onChange={e => setCD("budget", e.target.value)}>
                <option value="">Select budget range</option>
                {["₹10,000 – 25,000", "₹25,000 – 50,000", "₹50,000 – 1,00,000", "₹1,00,000 – 5,00,000", "₹5,00,000+"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div><label style={LABEL}>Biggest Challenges</label><textarea style={{ ...INPUT, minHeight: 100, resize: "vertical" }} placeholder="e.g. Low online visibility, poor conversion rates, no content strategy, high CAC..." value={companyData.challenges || ""} onChange={e => setCD("challenges", e.target.value)} /></div>
            <div><label style={LABEL}>Expected Timeline for Results</label>
              <select style={INPUT} value={companyData.timeline || ""} onChange={e => setCD("timeline", e.target.value)}>
                <option value="">Select timeline</option>
                {["1 month", "3 months", "6 months", "12 months"].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2rem", alignItems: "center" }}>
            {step > 1 ? <button style={BTN_S} onClick={() => setStep(p => p - 1)}>← Back</button> : <div />}
            {step < 3
              ? <button style={BTN_P} onClick={() => setStep(p => p + 1)}>Continue →</button>
              : <button style={{ ...BTN_P, opacity: loadingAI ? 0.7 : 1, minWidth: 200 }} onClick={getAISuggestions} disabled={loadingAI}>
                {loadingAI ? "✨ AI is analyzing..." : "✨ Get AI Strategy"}
              </button>}
          </div>
        </div>
      </div>
    </div>
  );

  // ─── AI SUGGESTIONS ───
  if (screen === "suggestions") return (
    <div style={APP_STYLE}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Nav onBack={() => setScreen("company-onboard")} screen="AI Strategy" />
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "3rem 2rem" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "8px 20px", borderRadius: 999, background: `${B.amber}15`, border: `1px solid ${B.amber}35`, marginBottom: "1.25rem" }}>
            <span style={{ fontSize: "1rem" }}>✨</span>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: B.amber, letterSpacing: "0.06em", textTransform: "uppercase" }}>AI Strategy Report</span>
          </div>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.03em", margin: "0 0 0.5rem" }}>Your Personalized Marketing Roadmap</h2>
          <p style={MUTED}>Crafted for {companyData.name} by InsightLoop AI</p>
        </div>

        <div style={{ ...CARD, border: `1.5px solid ${B.orange}20`, background: `linear-gradient(135deg, ${B.white} 0%, ${B.orange}04 100%)`, marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem", paddingBottom: "1.25rem", borderBottom: `1px solid ${B.navy}08` }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: `linear-gradient(135deg, ${B.orange}, ${B.amber})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>🤖</div>
            <div>
              <div style={{ fontWeight: 700, color: B.navy }}>InsightLoop AI Analyst</div>
              <div style={MUTED}>Based on your business profile & goals</div>
            </div>
          </div>
          <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.9, color: B.navy, fontSize: "0.93rem" }}>{aiSuggestions}</div>
        </div>

        <div style={{ ...CARD, background: B.navy, border: "none", textAlign: "center" }}>
          <p style={{ color: `${B.white}80`, marginBottom: "1.25rem", fontSize: "0.95rem" }}>Ready to execute this strategy? Choose from our AI-matched marketers →</p>
          <button style={BTN_P} onClick={() => setScreen("marketers")}>View Matched Marketers →</button>
        </div>
      </div>
    </div>
  );

  // ─── MARKETERS ───
  if (screen === "marketers") return (
    <div style={APP_STYLE}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Notif msg={notification} />
      <Nav onBack={() => setScreen("suggestions")} screen="Choose Marketer" />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "3rem 2rem" }}>
        <div style={{ marginBottom: "2.5rem" }}>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.03em", margin: "0 0 0.4rem" }}>AI-Matched Marketers for {companyData.name}</h2>
          <p style={MUTED}>Filtered by your strategy recommendations • {filteredMarketers.length} experts found</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.5rem" }}>
          {filteredMarketers.map(m => (
            <div key={m.id} style={{ ...CARD, cursor: "pointer", transition: "all 0.22s", border: hoveredCard === m.id ? `2px solid ${B.orange}40` : `1px solid ${B.navy}10`, transform: hoveredCard === m.id ? "translateY(-5px)" : "none", boxShadow: hoveredCard === m.id ? `0 20px 48px ${B.orange}12` : `0 2px 20px ${B.navy}08` }}
              onMouseEnter={() => setHoveredCard(m.id)} onMouseLeave={() => setHoveredCard(null)}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", marginBottom: "1rem" }}>
                <div style={{ width: 52, height: 52, borderRadius: 16, background: m.avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1rem", color: B.white, flexShrink: 0 }}>{m.avatar}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, color: B.navy, fontSize: "1rem" }}>{m.name}</div>
                  <div style={{ ...MUTED, fontSize: "0.8rem" }}>{m.location} • {m.experience} yrs experience</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: B.amber, fontSize: "0.88rem", fontWeight: 700 }}>★ {m.rating}</div>
                  <div style={{ ...MUTED, fontSize: "0.73rem" }}>{m.projects} projects</div>
                </div>
              </div>
              <p style={{ ...MUTED, lineHeight: 1.65, marginBottom: "1rem", fontSize: "0.86rem" }}>{m.bio}</p>
              <div style={{ marginBottom: "1.25rem" }}>{m.expertise.map(e => <Tag key={e}>{e}</Tag>)}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "1rem", borderTop: `1px solid ${B.navy}08` }}>
                <span style={{ fontWeight: 800, fontSize: "1.1rem", color: B.navy }}>₹{m.rate.toLocaleString()}<span style={{ ...MUTED, fontSize: "0.78rem", fontWeight: 400 }}>/day</span></span>
                <button style={BTN_P} onClick={() => { setSelectedMarketer(m); setPaymentAmount(m.rate * 5); setScreen("payment"); }}>Hire Now</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ─── PAYMENT ───
  if (screen === "payment") {
    const [payTab, setPayTab] = useState("upi");
    const [upiId, setUpiId] = useState("");
    const [upiApp, setUpiApp] = useState("");
    const [cardNum, setCardNum] = useState("");
    const [cardExp, setCardExp] = useState("");
    const [cardCvv, setCardCvv] = useState("");
    const [cardName, setCardName] = useState("");
    const [cardType, setCardType] = useState("credit");
    const [bank, setBank] = useState("");
    const [savedCard, setSavedCard] = useState(false);

    const formatCard = (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
    const formatExp = (v) => { const d = v.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? d.slice(0,2) + " / " + d.slice(2) : d; };

    const tabs = [
      { id: "upi", label: "UPI", icon: "⚡" },
      { id: "card", label: "Card", icon: "💳" },
      { id: "netbanking", label: "Net Banking", icon: "🏦" },
    ];

    const upiApps = [
      { id: "gpay", name: "Google Pay", color: "#4285f4", icon: "G" },
      { id: "phonepe", name: "PhonePe", color: "#5f259f", icon: "P" },
      { id: "paytm", name: "Paytm", color: "#00baf2", icon: "₹" },
      { id: "bhim", name: "BHIM", color: "#138808", icon: "B" },
      { id: "amazonpay", name: "Amazon Pay", color: "#ff9900", icon: "A" },
      { id: "cred", name: "CRED", color: "#1a1a2e", icon: "C" },
    ];

    const banks = [
      { id: "sbi", name: "State Bank of India", short: "SBI" },
      { id: "hdfc", name: "HDFC Bank", short: "HDFC" },
      { id: "icici", name: "ICICI Bank", short: "ICICI" },
      { id: "axis", name: "Axis Bank", short: "Axis" },
      { id: "kotak", name: "Kotak Mahindra Bank", short: "Kotak" },
      { id: "pnb", name: "Punjab National Bank", short: "PNB" },
      { id: "bob", name: "Bank of Baroda", short: "BoB" },
      { id: "yes", name: "Yes Bank", short: "Yes" },
      { id: "idfc", name: "IDFC First Bank", short: "IDFC" },
      { id: "indusind", name: "IndusInd Bank", short: "IndusInd" },
    ];

    const canPay = () => {
      if (payTab === "upi") return upiApp || upiId.includes("@");
      if (payTab === "card") return cardNum.replace(/\s/g,"").length === 16 && cardExp.length >= 7 && cardCvv.length >= 3 && cardName.length > 2;
      if (payTab === "netbanking") return !!bank;
      return false;
    };

    const tabStyle = (id) => ({
      flex: 1, padding: "0.75rem 0.5rem", borderRadius: 12, border: payTab === id ? `2px solid ${B.orange}` : `1.5px solid ${B.navy}15`,
      background: payTab === id ? `${B.orange}10` : "transparent", color: payTab === id ? B.orange : `${B.navy}70`,
      cursor: "pointer", fontWeight: 700, fontSize: "0.88rem", transition: "all 0.18s", textAlign: "center",
    });

    return (
      <div style={APP_STYLE}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <Notif msg={notification} />
        <Nav onBack={() => setScreen("marketers")} screen="Secure Payment" />
        <div style={{ maxWidth: 620, margin: "0 auto", padding: "2.5rem 2rem 4rem" }}>
          <h2 style={{ fontSize: "1.7rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.03em", marginBottom: "0.25rem" }}>Complete Your Booking</h2>
          <p style={{ ...MUTED, marginBottom: "2rem" }}>Funds released to marketer only after project milestone approval</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem", marginBottom: "1.5rem" }}>
            {/* Left — marketer + amount */}
            <div style={{ ...CARD, padding: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem", paddingBottom: "1rem", borderBottom: `1px solid ${B.navy}08` }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: selectedMarketer?.avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: B.white, fontSize: "0.9rem", flexShrink: 0 }}>{selectedMarketer?.avatar}</div>
                <div>
                  <div style={{ fontWeight: 800, color: B.navy, fontSize: "0.92rem" }}>{selectedMarketer?.name}</div>
                  <div style={{ color: B.amber, fontSize: "0.75rem", fontWeight: 600 }}>★ {selectedMarketer?.rating}</div>
                </div>
              </div>
              <label style={LABEL}>Project Budget (₹)</label>
              <input style={{ ...INPUT, fontSize: "1.3rem", fontWeight: 800, color: B.navy, padding: "0.6rem 0.9rem" }} type="number" value={paymentAmount} min={500} step={500} onChange={e => setPaymentAmount(Number(e.target.value))} />
            </div>
            {/* Right — fee breakdown */}
            <div style={{ ...CARD, padding: "1.25rem", background: `${B.navy}03` }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: `${B.navy}50`, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.9rem" }}>Breakdown</div>
              {[["You pay", `₹${paymentAmount.toLocaleString()}`, B.navy, true],
                ["Agency fee (20%)", `−₹${agency.toLocaleString()}`, "#e45a5a", false],
                ["Marketer earns (80%)", `₹${marketerGets.toLocaleString()}`, "#2da06e", true]
              ].map(([l, v, c, bold], i) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderTop: i > 0 ? `1px solid ${B.navy}06` : "none", alignItems: "center" }}>
                  <span style={{ ...MUTED, fontSize: "0.8rem" }}>{l}</span>
                  <span style={{ fontWeight: bold ? 800 : 600, color: c, fontSize: i === 2 ? "1rem" : "0.88rem" }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop: "1rem", padding: "0.6rem 0.8rem", borderRadius: 10, background: `${B.amber}12`, border: `1px solid ${B.amber}25`, fontSize: "0.75rem", color: B.amber, fontWeight: 600 }}>
                🔐 Funds held in escrow until project approval
              </div>
            </div>
          </div>

          {/* Payment method tabs */}
          <div style={{ ...CARD, marginBottom: "1.25rem" }}>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
              {tabs.map(t => (
                <button key={t.id} style={tabStyle(t.id)} onClick={() => setPayTab(t.id)}>
                  <span style={{ marginRight: "0.3rem" }}>{t.icon}</span>{t.label}
                </button>
              ))}
            </div>

            {/* UPI */}
            {payTab === "upi" && (
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: `${B.navy}60`, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "1rem" }}>Pay via UPI App</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem", marginBottom: "1.5rem" }}>
                  {upiApps.map(app => (
                    <button key={app.id} onClick={() => setUpiApp(app.id === upiApp ? "" : app.id)}
                      style={{ padding: "0.9rem 0.5rem", borderRadius: 14, border: upiApp === app.id ? `2px solid ${app.color}` : `1.5px solid ${B.navy}12`, background: upiApp === app.id ? `${app.color}12` : B.white, cursor: "pointer", transition: "all 0.15s", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: app.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: B.white, fontSize: "1rem" }}>{app.icon}</div>
                      <span style={{ fontSize: "0.75rem", fontWeight: 600, color: upiApp === app.id ? app.color : `${B.navy}80` }}>{app.name}</span>
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.25rem" }}>
                  <div style={{ flex: 1, height: 1, background: `${B.navy}10` }} />
                  <span style={{ ...MUTED, fontSize: "0.78rem", whiteSpace: "nowrap" }}>or enter UPI ID</span>
                  <div style={{ flex: 1, height: 1, background: `${B.navy}10` }} />
                </div>
                <div>
                  <label style={LABEL}>UPI ID</label>
                  <input style={INPUT} placeholder="yourname@upi  /  9876543210@ybl" value={upiId} onChange={e => setUpiId(e.target.value)} />
                  {upiId && !upiId.includes("@") && <div style={{ color: "#e45a5a", fontSize: "0.75rem", marginTop: "0.3rem" }}>Enter a valid UPI ID (must contain @)</div>}
                  {upiId.includes("@") && <div style={{ color: "#2da06e", fontSize: "0.75rem", marginTop: "0.3rem", fontWeight: 600 }}>✓ Valid UPI ID</div>}
                </div>
              </div>
            )}

            {/* Card */}
            {payTab === "card" && (
              <div>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
                  {[["credit", "Credit Card"], ["debit", "Debit Card"]].map(([id, lbl]) => (
                    <button key={id} onClick={() => setCardType(id)}
                      style={{ flex: 1, padding: "0.6rem", borderRadius: 10, border: cardType === id ? `2px solid ${B.orange}` : `1.5px solid ${B.navy}15`, background: cardType === id ? `${B.orange}08` : "transparent", color: cardType === id ? B.orange : `${B.navy}60`, cursor: "pointer", fontWeight: 700, fontSize: "0.85rem" }}>
                      {lbl}
                    </button>
                  ))}
                </div>
                {/* Card preview */}
                <div style={{ borderRadius: 16, background: `linear-gradient(135deg, ${B.navy}, ${B.navyLight})`, padding: "1.25rem 1.5rem", marginBottom: "1.25rem", position: "relative", overflow: "hidden", minHeight: 120 }}>
                  <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, borderRadius: "50%", background: `${B.orange}20` }} />
                  <div style={{ position: "absolute", bottom: -30, right: 40, width: 80, height: 80, borderRadius: "50%", background: `${B.amber}15` }} />
                  <div style={{ color: `${B.white}60`, fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.5rem" }}>{cardType === "credit" ? "Credit" : "Debit"} Card</div>
                  <div style={{ color: B.white, fontFamily: "monospace", fontSize: "1.1rem", letterSpacing: "0.12em", marginBottom: "0.9rem", fontWeight: 600 }}>
                    {cardNum || "•••• •••• •••• ••••"}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <div>
                      <div style={{ color: `${B.white}50`, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Card Holder</div>
                      <div style={{ color: B.white, fontWeight: 600, fontSize: "0.88rem" }}>{cardName || "YOUR NAME"}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: `${B.white}50`, fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Expires</div>
                      <div style={{ color: B.white, fontWeight: 600, fontSize: "0.88rem" }}>{cardExp || "MM / YY"}</div>
                    </div>
                    <div style={{ width: 42, height: 28, borderRadius: 6, background: `linear-gradient(135deg, ${B.amber}, ${B.orange})`, opacity: 0.9 }} />
                  </div>
                </div>
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div>
                    <label style={LABEL}>Card Number</label>
                    <input style={INPUT} placeholder="1234 5678 9012 3456" value={cardNum} maxLength={19}
                      onChange={e => setCardNum(formatCard(e.target.value))} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div>
                      <label style={LABEL}>Expiry Date</label>
                      <input style={INPUT} placeholder="MM / YY" value={cardExp} maxLength={7}
                        onChange={e => setCardExp(formatExp(e.target.value))} />
                    </div>
                    <div>
                      <label style={LABEL}>CVV</label>
                      <input style={INPUT} placeholder="•••" type="password" value={cardCvv} maxLength={4}
                        onChange={e => setCardCvv(e.target.value.replace(/\D/g,"").slice(0,4))} />
                    </div>
                  </div>
                  <div>
                    <label style={LABEL}>Name on Card</label>
                    <input style={INPUT} placeholder="As printed on card" value={cardName}
                      onChange={e => setCardName(e.target.value)} />
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "1rem" }}>
                  <input type="checkbox" id="savecard" checked={savedCard} onChange={e => setSavedCard(e.target.checked)} style={{ accentColor: B.orange }} />
                  <label htmlFor="savecard" style={{ ...MUTED, fontSize: "0.8rem", cursor: "pointer" }}>Save this card securely for future payments</label>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", flexWrap: "wrap" }}>
                  {["VISA", "Mastercard", "RuPay", "Amex"].map(n => (
                    <span key={n} style={{ padding: "3px 10px", borderRadius: 6, border: `1px solid ${B.navy}15`, fontSize: "0.72rem", fontWeight: 700, color: `${B.navy}50` }}>{n}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Net Banking */}
            {payTab === "netbanking" && (
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: `${B.navy}60`, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "1rem" }}>Select your bank</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.6rem", marginBottom: "1.25rem" }}>
                  {banks.slice(0, 6).map(b => (
                    <button key={b.id} onClick={() => setBank(b.id === bank ? "" : b.id)}
                      style={{ padding: "0.7rem 1rem", borderRadius: 12, border: bank === b.id ? `2px solid ${B.orange}` : `1.5px solid ${B.navy}12`, background: bank === b.id ? `${B.orange}08` : B.white, cursor: "pointer", transition: "all 0.15s", textAlign: "left", display: "flex", alignItems: "center", gap: "0.6rem" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: bank === b.id ? B.orange : `${B.navy}10`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.65rem", fontWeight: 800, color: bank === b.id ? B.white : `${B.navy}70`, flexShrink: 0 }}>{b.short}</div>
                      <span style={{ fontSize: "0.82rem", fontWeight: 600, color: bank === b.id ? B.orange : `${B.navy}80` }}>{b.name}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <label style={LABEL}>Or select from all banks</label>
                  <select style={INPUT} value={bank} onChange={e => setBank(e.target.value)}>
                    <option value="">-- Choose your bank --</option>
                    {banks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    {["Canara Bank", "Union Bank of India", "Bank of India", "Central Bank", "UCO Bank", "Indian Bank", "Federal Bank", "South Indian Bank", "Karnataka Bank", "Bandhan Bank"].map(n => (
                      <option key={n} value={n.toLowerCase().replace(/\s/g,"")}>{n}</option>
                    ))}
                  </select>
                </div>
                {bank && <div style={{ marginTop: "1rem", padding: "0.8rem 1rem", borderRadius: 12, background: `${B.amber}10`, border: `1px solid ${B.amber}25`, fontSize: "0.82rem", color: B.amber, fontWeight: 600 }}>
                  You'll be redirected to your bank's secure portal to complete the payment.
                </div>}
              </div>
            )}
          </div>

          {/* Trust badges */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1.5rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
            {[["🔒", "256-bit SSL"], ["✓", "PCI DSS"], ["🛡", "Razorpay"], ["↩", "Escrow Protection"]].map(([icon, label]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ fontSize: "0.85rem" }}>{icon}</span>
                <span style={{ ...MUTED, fontSize: "0.72rem", fontWeight: 600 }}>{label}</span>
              </div>
            ))}
          </div>

          <button
            style={{ ...BTN_P, width: "100%", padding: "1.1rem", fontSize: "1rem", opacity: (!canPay() || processingPayment) ? 0.5 : 1, cursor: !canPay() ? "not-allowed" : "pointer" }}
            onClick={handlePayment} disabled={!canPay() || processingPayment}>
            {processingPayment
              ? "⏳ Processing..."
              : payTab === "upi" ? `Pay ₹${paymentAmount.toLocaleString()} via ${upiApp ? upiApps.find(a => a.id === upiApp)?.name : "UPI"}`
              : payTab === "card" ? `Pay ₹${paymentAmount.toLocaleString()} via ${cardType === "credit" ? "Credit" : "Debit"} Card`
              : `Pay ₹${paymentAmount.toLocaleString()} via Net Banking`}
          </button>
          {!canPay() && !processingPayment && <div style={{ textAlign: "center", ...MUTED, fontSize: "0.78rem", marginTop: "0.5rem" }}>Fill in your payment details above to continue</div>}
        </div>
      </div>
    );
  }

  // ─── WORKSPACE ───
  if (screen === "workspace") return (
    <div style={{ ...APP_STYLE, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Notif msg={notification} />
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.9rem 2rem", borderBottom: `1px solid ${B.navy}10`, background: B.white, flexShrink: 0, boxShadow: `0 1px 12px ${B.navy}06` }}>
        <Logo size={28} />
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.78rem", fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: "#2da06e18", color: "#2da06e", border: "1px solid #2da06e30" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#2da06e", display: "inline-block" }} />
            Project Active
          </span>
          <span style={{ ...MUTED, fontSize: "0.82rem" }}>{companyData.name} × {selectedMarketer?.name}</span>
        </div>
      </nav>

      <div style={{ display: "grid", gridTemplateColumns: "270px 1fr", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ borderRight: `1px solid ${B.navy}10`, padding: "1.25rem", overflow: "auto", background: `${B.navy}02` }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: `${B.navy}50`, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>Project</div>
            <div style={{ ...CARD, padding: "1rem" }}>
              <div style={{ fontWeight: 800, color: B.navy, fontSize: "0.95rem" }}>{companyData.name}</div>
              <div style={{ ...MUTED, fontSize: "0.8rem", marginBottom: "0.75rem" }}>{companyData.industry}</div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem" }}>
                <span style={MUTED}>Budget</span>
                <span style={{ fontWeight: 700, color: "#2da06e" }}>₹{paymentAmount.toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginTop: "0.3rem" }}>
                <span style={MUTED}>Agency fee</span>
                <span style={{ fontWeight: 600, color: B.orange }}>₹{agency.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: `${B.navy}50`, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>Your Marketer</div>
            <div style={{ ...CARD, padding: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.8rem" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: selectedMarketer?.avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem", color: B.white }}>{selectedMarketer?.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, color: B.navy, fontSize: "0.9rem" }}>{selectedMarketer?.name}</div>
                  <div style={{ color: B.amber, fontSize: "0.75rem", fontWeight: 600 }}>★ {selectedMarketer?.rating}</div>
                </div>
              </div>
              <div style={{ marginBottom: "0.75rem" }}>{selectedMarketer?.expertise?.map(e => <Tag key={e}>{e}</Tag>)}</div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#2da06e", display: "inline-block" }} />
                <span style={{ ...MUTED, fontSize: "0.78rem" }}>Online now</span>
              </div>
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.68rem", fontWeight: 700, color: `${B.navy}50`, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.75rem" }}>AI Strategy</div>
            <div style={{ ...CARD, padding: "0.9rem", fontSize: "0.78rem", color: `${B.navy}70`, lineHeight: 1.65, maxHeight: 180, overflow: "auto" }}>{aiSuggestions?.slice(0, 320)}...</div>
          </div>
        </div>

        {/* Chat area */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: "1rem 1.5rem", borderBottom: `1px solid ${B.navy}10`, background: B.white, flexShrink: 0 }}>
            <div style={{ fontWeight: 700, color: B.navy }}>Project Chat</div>
            <div style={MUTED}>Discuss strategy, share briefs, and collaborate in real-time</div>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem", background: `${B.navy}02` }}>
            {chatMessages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.from === "user" ? "flex-end" : msg.from === "system" ? "center" : "flex-start" }}>
                {msg.from === "system" ? (
                  <div style={{ background: `${B.amber}15`, border: `1px solid ${B.amber}30`, borderRadius: 10, padding: "0.6rem 1.2rem", fontSize: "0.78rem", color: B.amber, fontWeight: 600, maxWidth: "80%", textAlign: "center" }}>{msg.text}</div>
                ) : (
                  <div style={{ maxWidth: "72%" }}>
                    {msg.from === "marketer" && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
                        <div style={{ width: 26, height: 26, borderRadius: 8, background: selectedMarketer?.avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.62rem", fontWeight: 800, color: B.white }}>{selectedMarketer?.avatar}</div>
                        <span style={{ ...MUTED, fontSize: "0.73rem" }}>{selectedMarketer?.name}</span>
                      </div>
                    )}
                    <div style={{ background: msg.from === "user" ? `linear-gradient(135deg, ${B.orange}, ${B.amber})` : B.white, borderRadius: msg.from === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px", padding: "0.75rem 1.1rem", fontSize: "0.9rem", lineHeight: 1.65, color: msg.from === "user" ? B.white : B.navy, border: msg.from === "user" ? "none" : `1px solid ${B.navy}10`, boxShadow: `0 2px 8px ${B.navy}06` }}>
                      {msg.text}
                    </div>
                    <div style={{ ...MUTED, fontSize: "0.68rem", marginTop: "0.25rem", textAlign: msg.from === "user" ? "right" : "left" }}>{msg.time}</div>
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <div style={{ padding: "1rem 1.5rem", borderTop: `1px solid ${B.navy}10`, background: B.white, flexShrink: 0 }}>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <input style={{ ...INPUT, flex: 1, border: `1.5px solid ${B.navy}15` }} placeholder={`Message ${selectedMarketer?.name}...`} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendChat()} />
              <button style={{ ...BTN_P, padding: "0.8rem 1.5rem", whiteSpace: "nowrap" }} onClick={sendChat}>Send →</button>
            </div>
            <div style={{ ...MUTED, fontSize: "0.72rem", marginTop: "0.5rem" }}>Press Enter to send • Powered by InsightLoop AI</div>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── MARKETER ONBOARDING ───
  if (screen === "marketer-onboard") return (
    <div style={APP_STYLE}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <Notif msg={notification} />
      <Nav onBack={() => setScreen("landing")} screen="Marketer Signup" />
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "3rem 2rem" }}>
        <StepBar steps={["Account Info", "Expertise", "Go Live"]} current={marketerStep} />
        <div style={CARD}>
          {marketerStep === 1 && <>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.02em", marginBottom: "0.5rem" }}>Create your marketer profile</h2>
            <p style={{ ...MUTED, marginBottom: "1.8rem" }}>Step 1 of 3 — Personal details</p>
            <div style={{ display: "grid", gap: "1.2rem" }}>
              {[["Full Name", "mName", "text", "Your full name"], ["Email Address", "mEmail", "email", "you@example.com"], ["Phone Number", "mPhone", "tel", "+91 XXXXX XXXXX"], ["City", "mCity", "text", "Mumbai, Delhi, Bangalore..."], ["Years of Experience", "mExp", "number", "e.g. 5"]].map(([lbl, key, type, ph]) => (
                <div key={key}><label style={LABEL}>{lbl}</label><input style={INPUT} type={type} placeholder={ph} value={marketerData[key] || ""} onChange={e => setMD(key, e.target.value)} /></div>
              ))}
              <div><label style={LABEL}>Password</label><input type="password" style={INPUT} placeholder="Create a strong password" value={marketerData.mPass || ""} onChange={e => setMD("mPass", e.target.value)} /></div>
            </div>
          </>}

          {marketerStep === 2 && <>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.02em", marginBottom: "0.5rem" }}>Your expertise & rates</h2>
            <p style={{ ...MUTED, marginBottom: "1.8rem" }}>Step 2 of 3 — Skills & portfolio</p>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={LABEL}>Specializations (select all that apply)</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.6rem" }}>
                {EXPERTISE.map(e => {
                  const sel = (marketerData.expertise || []).includes(e);
                  return (
                    <button key={e} style={{ padding: "0.45rem 1rem", borderRadius: 999, border: sel ? `1.5px solid ${B.orange}` : `1.5px solid ${B.navy}18`, background: sel ? `${B.orange}12` : "transparent", color: sel ? B.orange : `${B.navy}60`, cursor: "pointer", fontSize: "0.83rem", fontWeight: 600, transition: "all 0.15s" }}
                      onClick={() => setMD("expertise", sel ? (marketerData.expertise || []).filter(x => x !== e) : [...(marketerData.expertise || []), e])}>
                      {e}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ display: "grid", gap: "1.2rem" }}>
              <div><label style={LABEL}>Daily Rate (₹)</label><input style={INPUT} type="number" placeholder="e.g. 800" value={marketerData.mRate || ""} onChange={e => setMD("mRate", e.target.value)} /></div>
              <div><label style={LABEL}>Professional Bio</label><textarea style={{ ...INPUT, minHeight: 100, resize: "vertical" }} placeholder="Describe your experience, achievements and approach..." value={marketerData.mBio || ""} onChange={e => setMD("mBio", e.target.value)} /></div>
              <div><label style={LABEL}>Portfolio / LinkedIn URL</label><input style={INPUT} placeholder="https://linkedin.com/in/yourname" value={marketerData.mPortfolio || ""} onChange={e => setMD("mPortfolio", e.target.value)} /></div>
            </div>
          </>}

          {marketerStep === 3 && (
            <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
              <div style={{ width: 80, height: 80, borderRadius: 24, background: `linear-gradient(135deg, ${B.orange}, ${B.amber})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.2rem", margin: "0 auto 1.5rem" }}>🚀</div>
              <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: B.navy, letterSpacing: "-0.03em", margin: "0 0 0.5rem" }}>You're all set, {marketerData.mName?.split(" ")[0]}!</h2>
              <p style={{ ...MUTED, lineHeight: 1.8, marginBottom: "2rem", maxWidth: 380, margin: "0 auto 2rem" }}>
                Your profile is live on InsightLoop. Companies will be matched with you based on your expertise in <strong style={{ color: B.orange }}>{(marketerData.expertise || []).join(", ")}</strong>.
              </p>
              <div style={{ ...CARD, background: `${B.navy}03`, border: `1px solid ${B.navy}10`, padding: "1.25rem", marginBottom: "2rem", textAlign: "left" }}>
                {[["Name", marketerData.mName], ["Daily Rate", marketerData.mRate ? `₹${Number(marketerData.mRate).toLocaleString()}` : "—"], ["Expertise", (marketerData.expertise || []).join(", ") || "—"], ["Location", marketerData.mCity]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "0.5rem 0", borderBottom: `1px solid ${B.navy}06` }}>
                    <span style={MUTED}>{k}</span><span style={{ fontWeight: 700, color: B.navy, maxWidth: "60%", textAlign: "right", wordBreak: "break-word" }}>{v}</span>
                  </div>
                ))}
              </div>
              <button style={{ ...BTN_P, padding: "1rem 3rem", fontSize: "1rem" }} onClick={() => showNotif("✓ Your profile is live! You'll receive project notifications via email.")}>
                Go Live on InsightLoop ✓
              </button>
            </div>
          )}

          {marketerStep < 3 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2rem" }}>
              {marketerStep > 1 ? <button style={BTN_S} onClick={() => setMarketerStep(p => p - 1)}>← Back</button> : <div />}
              <button style={BTN_P} onClick={() => setMarketerStep(p => p + 1)}>Continue →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return null;
}
