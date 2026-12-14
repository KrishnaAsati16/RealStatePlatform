import { useState } from "react";
import { Sparkles } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta";

function AIHub() {
  usePageMeta(
    "AI Property Hub | SapphireIQ RealEstate",
    "Explore AI-assisted property discovery on SapphireIQ RealEstate."
  );
  const [query, setQuery] = useState("");

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <div className="eyebrow dark">
          <Sparkles size={14} /> OPTIONAL BONUS MODULE
        </div>
        <h1>AI Property Hub</h1>
        <p>This optional integration is feature-gated. Connect Firecrawl and an AI model after the core platform is deployed.</p>
        <input
          placeholder="Example: 2BHK flat in Bhopal under ₹60 lakh"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="notice" style={{ marginTop: "16px" }}>
          AI search pipeline is a starter placeholder; live scraping and AI ranking are not configured yet.
        </div>
      </div>
    </main>
  );
}

export default AIHub;
