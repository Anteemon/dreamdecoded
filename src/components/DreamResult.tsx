import React from 'react';

interface DreamResultProps {
  dreamText: string;
  aiResult: any;
  lens: string;
  onReset: () => void;
  onSave: () => void;
  hasSaved: boolean;
  onViewJournal: () => void;
}

const DreamResult: React.FC<DreamResultProps> = ({ dreamText, aiResult, lens, onReset, onSave, hasSaved, onViewJournal }) => {
  
  if (!aiResult) return null;

  return (
    <section className="result-section">
      <div className="result-card">
        <div className="result-header">
          <span className="card-kicker">{lens.toUpperCase()} LENS</span>
          <h2>Your Dream Decoded</h2>
          <p className="result-dream-text">"{dreamText}"</p>
        </div>

        <div className="result-body">
          <div className="result-block">
            <h3>1. Dream Overview</h3>
            <p>{aiResult.overview}</p>
          </div>

          <div className="result-block">
            <h3>2. Emotional Landscape</h3>
            <p>{aiResult.emotional_landscape}</p>
          </div>

          <div className="result-block">
            <h3>3. Psychological Themes</h3>
            <p>{aiResult.psychological_themes}</p>
          </div>

          <div className="result-block">
            <h3>4. Symbolic Interpretation</h3>
            <p>{aiResult.symbols}</p>
          </div>

          <div className="result-block">
            <h3>5. Reflection Questions</h3>
            <ul>
              {aiResult.reflection_questions?.map((q: string, index: number) => (
                <li key={index}>{q}</li>
              ))}
            </ul>
          </div>

          <div className="result-block">
            <h3>Suggested Tags</h3>
            <div className="tag-container">
              {aiResult.suggested_tags?.map((tag: string, index: number) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="result-actions">
          <button className="back-button" onClick={onReset}>
            ← Decode another
          </button>
          
          <div className="save-actions">
            {hasSaved ? (
              <button className="save-button saved" onClick={onViewJournal}>
                View in Journal →
              </button>
            ) : (
              <button className="save-button" onClick={onSave}>
                Save to Journal
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DreamResult;