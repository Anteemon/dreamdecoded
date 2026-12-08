import React from 'react';

interface SavedDream {
  id: string;
  text: string;
  date: string;
  tags?: string[]; // Optional in case old saved dreams don't have tags
}

interface JournalProps {
  dreams: SavedDream[];
  onBack: () => void;
}

const Journal: React.FC<JournalProps> = ({ dreams, onBack }) => {
  return (
    <section className="journal-section">
      <div className="journal-header">
        <span className="card-kicker">PERSONAL DREAM JOURNAL</span>
        <h2>Your Dream History</h2>
        <p>A private record of your subconscious journeys.</p>
      </div>

      {dreams.length === 0 ? (
        <div className="empty-journal">
          <span className="moon-icon">☾</span>
          <h3>Your journal is empty</h3>
          <p>Decode a dream and save it to start building your personal dream archive.</p>
          <button className="explore-button" onClick={onBack} style={{ width: 'auto', marginTop: '20px' }}>
            <span>Decode a dream</span>
          </button>
        </div>
      ) : (
        <div className="journal-list">
          {dreams.map((dream) => (
            <div key={dream.id} className="journal-card">
              <div className="journal-card-date">{dream.date}</div>
              <p className="journal-card-text">{dream.text}</p>
              
              {/* NEW: Display the AI tags on the journal card */}
              {dream.tags && dream.tags.length > 0 && (
                <div className="tag-container" style={{ marginTop: '15px' }}>
                  {dream.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {dreams.length > 0 && (
        <button className="back-button" onClick={onBack} style={{ marginTop: '30px' }}>
          ← Back to home
        </button>
      )}
    </section>
  );
};

export default Journal;