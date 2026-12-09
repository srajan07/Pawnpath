
import { useRef, useState } from "react";
import "./App.css";

const RESULT_TEXT = {
  "1-0": "White won",
  "0-1": "Black won",
  "1/2-1/2": "Draw",
  "*": "Game unfinished",
};

function PawnLogo() {
  return (
    <svg viewBox="0 0 40 44" aria-hidden="true">
      <circle cx="20" cy="8" r="5" />
      <path d="M16 15 C16 20 13 24 11 29 L9 34 H31 L29 29 C27 24 24 20 24 15 Z" />
      <path d="M9 37 H31 M6 41 H34" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 31 V8 M15 17 L24 8 L33 17" />
      <path d="M8 29 V37 C8 39.2 9.8 41 12 41 H36 C38.2 41 40 39.2 40 37 V29" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M11 8 3 16l8 8M21 8l8 8-8 8" />
    </svg>
  );
}

function FeatureIcon({ type }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (type === "target") {
    return (
      <svg viewBox="0 0 40 40" {...common}>
        <circle cx="19" cy="20" r="14" />
        <circle cx="19" cy="20" r="8" />
        <circle cx="19" cy="20" r="2" />
        <path d="m22 17 12-12m-7 0h7v7" />
      </svg>
    );
  }

  if (type === "chart") {
    return (
      <svg viewBox="0 0 40 40" {...common}>
        <path d="M6 34V22h7v12M17 34V14h7v20M28 34V6h7v28" />
      </svg>
    );
  }

  if (type === "layers") {
    return (
      <svg viewBox="0 0 40 40" {...common}>
        <path d="m20 5 15 8-15 8-15-8 15-8Z" />
        <path d="m5 20 15 8 15-8M5 27l15 8 15-8" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" {...common}>
      <path d="M5 31 16 20l8 7L36 10" />
      <path d="M25 10h11v11" />
    </svg>
  );
}

function App() {
  const fileInputRef = useRef(null);

  const [pgn, setPgn] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadFile(file) {
    if (!file) return;

    if (!/\.(pgn|txt)$/i.test(file.name)) {
      setError("Please choose a PGN or TXT file.");
      return;
    }

    try {
      const text = await file.text();

      if (!text.trim()) {
        throw new Error("This file is empty.");
      }

      setPgn(text);
      setFileName(file.name);
      setGame(null);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to read this file.");
    }
  }

  async function handleFileChange(event) {
    await loadFile(event.target.files?.[0]);
    event.target.value = "";
  }

  async function handleDrop(event) {
    event.preventDefault();
    setDragActive(false);
    await loadFile(event.dataTransfer.files?.[0]);
  }

  function loadExample() {
    setPgn(`[Event "PawnPath Demo"]
[White "Alice"]
[Black "Bob"]
[Result "1-0"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`);
    setFileName("");
    setGame(null);
    setError("");
  }

  async function handlePreview(event) {
    event.preventDefault();

    if (!pgn.trim()) {
      setError("Please upload or paste a game first.");
      return;
    }

    setLoading(true);
    setError("");
    setGame(null);

    try {
      const response = await fetch(
        "http://localhost:5000/api/games/preview",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pgn }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.details || result.message || "Couldn't read the game."
        );
      }

      setGame(result.data);
    } catch (err) {
      setError(
        err.message || "Cannot connect to PawnPath. Is the server running?"
      );
    } finally {
      setLoading(false);
    }
  }

  const movePairs = game
    ? Array.from({ length: game.fullMoveCount }, (_, index) => {
        const number = index + 1;

        return {
          number,
          white: game.moves.find(
            (move) => move.moveNumber === number && move.color === "White"
          ),
          black: game.moves.find(
            (move) => move.moveNumber === number && move.color === "Black"
          ),
        };
      })
    : [];

  return (
    <main className="app-shell">
      {/* Navigation */}
      <header className="navbar">
        <a className="brand" href="/" aria-label="PawnPath home">
          <span className="brand-icon">
            <PawnLogo />
          </span>
          <span>PawnPath</span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#play">Play</a>
          <a className="active" href="#analyse">Analyse</a>
          <a href="#games">My Games</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="nav-actions">
          <button className="icon-button" type="button" aria-label="Notifications">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
            </svg>
            <span className="notification-dot" />
          </button>
          <button className="profile-avatar" type="button" aria-label="Profile">
            S
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="hero" id="analyse">
        <div className="hero-copy">
          <div className="eyebrow">
            PAWNPATH <span>/</span> ANALYSE A GAME
          </div>

          <h1>
            Understand your <em>game.</em>
          </h1>

          <p>
            Every move tells a story. Find the moments that mattered.
          </p>
        </div>

        <div className="hero-art" aria-label="Porcelain chess knight">
          <div className="hero-art-glow" />
          <img
            src="/images/knight-hero.webp"
            alt="Glossy white porcelain chess knight"
          />
        </div>
      </section>

      {/* Upload workspace */}
      <section className="workspace">
        <form className="upload-card" onSubmit={handlePreview}>
          <div
            className={`drop-zone ${dragActive ? "drag-active" : ""} ${
              fileName ? "has-file" : ""
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDragActive(false);
              }
            }}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pgn,.txt"
              hidden
              onChange={handleFileChange}
            />

            <div className="upload-document">
              <svg viewBox="0 0 64 76" aria-hidden="true">
                <path d="M12 3h27l15 15v51H12z" />
                <path d="M39 3v16h15" />
                <rect x="15" y="48" width="36" height="16" rx="2" />
                <text x="33" y="60" textAnchor="middle">PGN</text>
              </svg>
            </div>

            {fileName ? (
              <>
                <h2>Your game is ready.</h2>
                <p className="file-name">{fileName}</p>
                <span className="drop-help">Choose another file to replace it</span>
              </>
            ) : (
              <>
                <h2>Drop your PGN file here</h2>
                <p className="browse-text">
                  or <span>browse files</span>
                </p>
                <span className="drop-help">
                  Portable Game Notation (.pgn)
                </span>
              </>
            )}
          </div>

          <div className="or-divider">
            <span>OR</span>
          </div>

          <div className="paste-zone">
            <label className="paste-title" htmlFor="pgn-input">
              <CodeIcon />
              Paste PGN notation
            </label>

            <textarea
              id="pgn-input"
              value={pgn}
              onChange={(event) => {
                setPgn(event.target.value);
                setFileName("");
                setGame(null);
                setError("");
              }}
              placeholder="Paste your game notation here..."
              spellCheck="false"
            />

            <button
              className="analyse-button"
              type="submit"
              disabled={loading || !pgn.trim()}
            >
              <span>{loading ? "Reading your game..." : "Analyse Game"}</span>
              {!loading && <span aria-hidden="true">→</span>}
            </button>

            <button className="example-button" type="button" onClick={loadExample}>
              Try an example game
            </button>
          </div>
        </form>

        {error && <p className="error-message" role="alert">{error}</p>}

        <p className="privacy-note">
          Your one-time game analysis won't automatically be added to your profile.
        </p>
      </section>

      {/* Feature strip */}
      <section className="features">
        <article className="feature">
          <div className="feature-icon">
            <FeatureIcon type="target" />
          </div>
          <div>
            <h3>Find Mistakes</h3>
            <p>Spot blunders and missed wins.</p>
          </div>
        </article>

        <article className="feature">
          <div className="feature-icon">
            <FeatureIcon type="chart" />
          </div>
          <div>
            <h3>Understand Why</h3>
            <p>Clear explanations for every key move.</p>
          </div>
        </article>

        <article className="feature">
          <div className="feature-icon">
            <FeatureIcon type="layers" />
          </div>
          <div>
            <h3>Get Insights</h3>
            <p>Opening, middle-game and endgame analysis.</p>
          </div>
        </article>

        <article className="feature">
          <div className="feature-icon">
            <FeatureIcon type="trend" />
          </div>
          <div>
            <h3>Improve</h3>
            <p>Turn every game into measurable progress.</p>
          </div>
        </article>
      </section>

      {/* Parsed game preview */}
      {game && (
        <section className="result-panel" aria-live="polite">
          <div className="result-heading">
            <div>
              <span className="result-eyebrow">GAME PREVIEW</span>
              <h2>
                {game.players.white} <span>vs</span> {game.players.black}
              </h2>
            </div>
            <span className="result-badge">
              {RESULT_TEXT[game.result] || game.result}
            </span>
          </div>

          <div className="game-stats">
            <div><span>Result</span><strong>{game.result}</strong></div>
            <div><span>Full moves</span><strong>{game.fullMoveCount}</strong></div>
            <div><span>Individual moves</span><strong>{game.moveCount}</strong></div>
          </div>

          <h3>Move history</h3>
          <div className="move-table">
            <div className="move-table-header">
              <span>#</span><span>White</span><span>Black</span>
            </div>
            {movePairs.map((pair) => (
              <div className="move-table-row" key={pair.number}>
                <span>{pair.number}.</span>
                <strong>{pair.white?.san || "—"}</strong>
                <strong>{pair.black?.san || "—"}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="page-footer">
        <span>PawnPath</span>
        <span>Every move is a step forward.</span>
      </footer>
    </main>
  );
}

export default App;
