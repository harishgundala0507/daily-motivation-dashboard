import React, { useState, useEffect } from "react";
import "./App.css";

// Custom hook for fetching random quotes
function useQuote() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchQuote = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://dummyjson.com/quotes/random?timestamp=${Date.now()}`
      );
      if (!res.ok) throw new Error("Failed to fetch quote");
      const data = await res.json();
      setQuote({ text: data.quote, author: data.author });
    } catch (err) {
      setError("⚠️ Unable to fetch quote. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return { quote, loading, error, fetchQuote };
}

// Component for displaying liked quotes with per‑item unlike button
function LikedQuotes({ quotes, onUnlike, searchTerm, onSearchChange }) {
  const filteredQuotes = quotes.filter(
    (q) =>
      q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const clearSearch = () => onSearchChange("");

  return (
    <div className="liked-section">
      <h3>❤️ Liked Quotes</h3>
      <div className="search-wrapper">
        <input
          type="text"
          placeholder="Search liked quotes..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search liked quotes"
        />
        {searchTerm && (
          <button
            className="clear-search"
            onClick={clearSearch}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>
      {filteredQuotes.length > 0 ? (
        filteredQuotes.map((q) => (
          <div key={q.id} className="liked-item">
            <div className="liked-content">
              <p className="liked-text">"{q.text}"</p>
              <small className="liked-author">— {q.author}</small>
            </div>
            <button
              className="unlike-btn"
              onClick={() => onUnlike(q)}
              aria-label={`Unlike quote by ${q.author}`}
            >
              ❤️ Unlike
            </button>
          </div>
        ))
      ) : (
        <p className="no-results">No quotes match your search.</p>
      )}
    </div>
  );
}

function App() {
  // Load liked quotes from localStorage lazily
  const [likedQuotes, setLikedQuotes] = useState(() => {
    const storedLikes = localStorage.getItem("likedQuotes");
    if (storedLikes) {
      try {
        return JSON.parse(storedLikes);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [searchTerm, setSearchTerm] = useState("");
  const { quote, loading, error, fetchQuote } = useQuote();

  // Save liked quotes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("likedQuotes", JSON.stringify(likedQuotes));
  }, [likedQuotes]);

  // Fetch a random quote on mount
  useEffect(() => {
    fetchQuote();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Check if a given quote is liked (by text, assuming uniqueness)
  const isQuoteLiked = (q) => likedQuotes.some((liked) => liked.text === q.text);

  // Toggle like/unlike for a specific quote
  const handleLikeToggle = (targetQuote) => {
    if (!targetQuote) return;
    if (isQuoteLiked(targetQuote)) {
      // Remove from liked
      setLikedQuotes(likedQuotes.filter((q) => q.text !== targetQuote.text));
    } else {
      // Add to liked with a unique id
      const newQuote = { ...targetQuote, id: Date.now() };
      setLikedQuotes([...likedQuotes, newQuote]);
    }
  };

  return (
    <div className="app">
      <main className="container">
        <h1 className="title">✨ Daily Motivation ✨</h1>

        {loading && (
          <div className="state-message loading">
            <p>🌟 Loading inspiration...</p>
          </div>
        )}

        {error && (
          <div className="state-message error">
            <p>{error}</p>
          </div>
        )}

        {quote && !loading && !error && (
          <>
            <div className="quote-card">
              <p className="quote-text">“{quote.text}”</p>
              <p className="quote-author">— {quote.author}</p>
            </div>

            <div className="actions">
              <button onClick={fetchQuote} className="btn new-quote-btn">
                🔄 New Quote
              </button>
              <button onClick={() => handleLikeToggle(quote)} className="btn like-btn">
                {isQuoteLiked(quote) ? "❤️ Unlike" : "🤍 Like"}
              </button>
            </div>
          </>
        )}

        <div className="liked-counter">
          ❤️ {likedQuotes.length} Total liked quotes
        </div>

        {likedQuotes.length > 0 && (
          <LikedQuotes
            quotes={likedQuotes}
            onUnlike={handleLikeToggle}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        )}

        <footer className="attribution">
          <p>Powered by DummyJSON Quotes API</p>
        </footer>
      </main>
    </div>
  );
}

export default App;