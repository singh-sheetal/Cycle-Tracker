import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // 🔍 REACT CONCEPT: useState
  // useState returns [currentValue, setterFunction]
  // Think of this like declaring properties in Angular component
  const [cycles, setCycles] = useState([]); // Like: cycles: Cycle[] = []
  const [currentPeriod, setCurrentPeriod] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [dailyNotes, setDailyNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [noteDate, setNoteDate] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // 🔍 REACT CONCEPT: useEffect with empty dependency array
  // This runs ONCE when component mounts (like ngOnInit in Angular)
  useEffect(() => {
    console.log('🚀 Component mounted - loading saved data');
    
    const savedCycles = localStorage.getItem('menstrualCycles');
    const dailyNotes = localStorage.getItem('dailyNotes');
    if (savedCycles) {
      try {
        const parsedCycles = JSON.parse(savedCycles);
        setCycles(parsedCycles); // Update state with saved data
        console.log('📊 Loaded cycles:', parsedCycles);
      } catch (error) {
        console.error('Error loading cycles:', error);
      }
    }

    if (dailyNotes) {
      try {
        const parsedDailyNotes = JSON.parse(dailyNotes);
        setDailyNotes(parsedDailyNotes); // Update state with saved data
        console.log('📊 Loaded notes:', parsedDailyNotes);
      } catch (error) {
        console.error('Error loading notes:', error);
      }
    }
  }, []); // 🔑 Empty array = run only once on mount

  // 🔍 REACT CONCEPT: useEffect with dependency
  // This runs whenever 'cycles' state changes (like watching a property in Angular)
  useEffect(() => {
    console.log('💾 Cycles changed, saving to localStorage');
    
    // Only save if we have cycles (avoid saving empty initial state)
    if (cycles.length > 0) {
      localStorage.setItem('menstrualCycles', JSON.stringify(cycles));
      console.log('✅ Saved cycles:', cycles);
    }
  }, [cycles]); // 🔑 [cycles] = run whenever cycles state changes

  // Add this to your existing useEffect for saving data
  useEffect(() => {
    if (dailyNotes.length > 0) {
      localStorage.setItem('dailyNotes', JSON.stringify(dailyNotes));
    }
  }, [dailyNotes]);

  // 🔍 REACT CONCEPT: Event Handler Functions
  // These are like methods in Angular component class
  const startPeriod = () => {
    console.log('🩸 Starting new period on:', selectedDate);
    
    if (selectedDate) {
      const newPeriod = {
        id: Date.now(), // Simple ID generation
        startDate: selectedDate,
        endDate: null,
        cycleLength: null
      };
      
      // 🔑 IMPORTANT: Never mutate state directly!
      // Don't do: currentPeriod = newPeriod ❌
      // Do: setCurrentPeriod(newPeriod) ✅
      setCurrentPeriod(newPeriod);
      setSelectedDate(''); // Clear the input
    }
  };

  const endPeriod = () => {
    console.log('🛑 Ending period on:', selectedDate);
    
    if (currentPeriod && selectedDate) {
      // 🔍 REACT CONCEPT: Creating new objects (immutability)
      // We don't modify currentPeriod directly, we create a new object
      const updatedPeriod = {
        ...currentPeriod, // Spread operator - copy existing properties
        endDate: selectedDate // Override with new end date
      };
      
      // Calculate cycle length if there's a previous cycle
      const lastCycle = cycles[cycles.length - 1];
      if (lastCycle) {
        const daysBetween = Math.floor(
          (new Date(currentPeriod.startDate) - new Date(lastCycle.startDate)) 
          / (1000 * 60 * 60 * 24)
        );
        updatedPeriod.cycleLength = daysBetween;
      }

      // 🔑 IMPORTANT: Create new array, don't mutate existing
      // Don't do: cycles.push(updatedPeriod) ❌
      // Do: setCycles([...cycles, updatedPeriod]) ✅
      setCycles([...cycles, updatedPeriod]); // Spread operator creates new array
      setCurrentPeriod(null); // Clear current period
      setSelectedDate(''); // Clear input
    }
  };

  // 🔍 REACT CONCEPT: Computed Values
  // These are like getters in Angular or computed properties
  // They recalculate whenever dependencies change
  const averageCycleLength = cycles.length > 0 
    ? Math.round(
        cycles
          .filter(c => c.cycleLength) // Only cycles with length
          .reduce((sum, c) => sum + c.cycleLength, 0) / 
        cycles.filter(c => c.cycleLength).length
      ) || 0
    : 0;

  // 🔍 REACT CONCEPT: Functions that derive state
  const predictNextPeriod = () => {
    if (cycles.length > 0 && averageCycleLength > 0) {
      const lastCycle = cycles[cycles.length - 1];
      const nextPeriodDate = new Date(lastCycle.startDate);
      nextPeriodDate.setDate(nextPeriodDate.getDate() + averageCycleLength);
      return nextPeriodDate.toISOString().split('T')[0];
    }
    return null;
  };

  const nextPeriodPrediction = predictNextPeriod();

  const deleteCycle = (cycleId) => {
    setCycles(cycles.filter((cycle) => cycle.id !== cycleId));
  }

  const addNote = () => {
  if (noteText.trim() && noteDate) {
    const newNote = {
      id: Date.now(),
      date: noteDate,
      text: noteText,
      timestamp: new Date().toISOString()
    };

    setDailyNotes([...dailyNotes, newNote]);
    // Clear the inputs
    setNoteText('');
    setNoteDate('');
  }
}

  const deleteNote = (noteId) => {
  // Hint: Use filter() method to remove the note with matching ID
  // Hint: setDailyNotes(dailyNotes.filter(note => note.id !== noteId));
  setDailyNotes(dailyNotes.filter((note)=> note.id !== noteId));
};

  // TODO: Implement this function
  const getNotesForDate = (date) => {
    // Hint: Use filter() to find notes that match the date
    // Return an array of notes for that specific date
     return dailyNotes.filter((note)=> note.date === date);
  };

    // Add this search function
  const searchNotesByDate = () => {
    if (searchDate) {
      setShowSearchResults(true);
    }
  };

  // Add clear search function
  const clearSearch = () => {
    setSearchDate('');
    setShowSearchResults(false);
  };

return (
  <div className="App">
    <h1>Cycle Tracker</h1>
    
    {/* Top Row - Status and Track Period */}
    <div className="top-row">
      
      {/* Current Status Card */}
      <div className="card status-card">
        {currentPeriod ? (
          <div className="period-active">
            <h3>Period in Progress</h3>
            <p>Started: {new Date(currentPeriod.startDate).toLocaleDateString()}</p>
          </div>
        ) : (
          <div className="period-inactive">
            <h3>No Active Period</h3>
            {nextPeriodPrediction && (
              <p>Next predicted: {new Date(nextPeriodPrediction).toLocaleDateString()}</p>
            )}
          </div>
        )}
      </div>

      {/* Cycle Input Card */}
      <div className="card cycle-input-card">
        <h3>Track Period</h3>
        <div className="cycle-input">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          
          {currentPeriod ? (
            <button 
              onClick={endPeriod}
              disabled={!selectedDate}
              className="end-period-btn"
            >
              End Period
            </button>
          ) : (
            <button 
              onClick={startPeriod}
              disabled={!selectedDate}
              className="start-period-btn"
            >
              Start Period
            </button>
          )}
        </div>
      </div>
    </div>

    {/* Bottom Row - History and Stats */}
    <div className={`bottom-row ${cycles.length === 0 ? 'no-stats' : ''}`}>
      
      {/* Cycle History Card */}
      <div className="card cycle-history-card">
        <h3>Cycle History</h3>
        {cycles.length === 0 ? (
          <p className="no-data">No cycles recorded yet</p>
        ) : (
          <div className="cycles-list">
            {cycles.slice().reverse().map(cycle => (
              <div key={cycle.id} className="cycle-item">
                <div className="cycle-dates">
                  <span>Start: {new Date(cycle.startDate).toLocaleDateString()}</span>
                  {cycle.endDate && (
                    <span>End: {new Date(cycle.endDate).toLocaleDateString()}</span>
                  )}
                </div>
                {cycle.cycleLength && (
                  <div className="cycle-length">
                    Cycle: {cycle.cycleLength} days
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Statistics Card - Only show when there are cycles */}
      {cycles.length > 0 && (
        <div className="card stats-card">
          <h3>Your Statistics</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{cycles.length}</span>
              <span className="stat-label">Cycles Tracked</span>
            </div>
            {averageCycleLength > 0 && (
              <div className="stat-item">
                <span className="stat-number">{averageCycleLength}</span>
                <span className="stat-label">Avg Cycle Length</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>

    {/* Daily Notes - Full Width Card */}
    <div className="notes-card full-width-card">
      <h3>Daily Notes</h3>
      
      {/* Search Section */}
      <div className="search-section">
        <h4>Search Notes by Date</h4>
        <div className="search-input">
          <input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
          />
          <button 
            onClick={searchNotesByDate} 
            disabled={!searchDate}
            className="search-btn"
          >
            Search
          </button>
          {showSearchResults && (
            <button onClick={clearSearch} className="clear-btn">
              Clear
            </button>
          )}
        </div>
        
        {showSearchResults && (
          <div className="search-results">
            <h5>Notes for {new Date(searchDate).toLocaleDateString()}:</h5>
            {getNotesForDate(searchDate).length === 0 ? (
              <p className="no-results">No notes found for this date</p>
            ) : (
              <div>
                {getNotesForDate(searchDate).map(note => (
                  <div key={note.id} className="search-result-item">
                    <span className="result-text">{note.text}</span>
                    <button 
                      className="delete-note-btn"
                      onClick={() => deleteNote(note.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Note Section */}
      <div className="add-note-section">
        <h4>Add New Note</h4>
        <div className="add-note-form">
          <input
            type="date"
            value={noteDate}
            onChange={(e) => setNoteDate(e.target.value)}
          />
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note (e.g., headache, good mood, etc.)"
          />
          <button onClick={addNote} disabled={!noteText.trim() || !noteDate}>
            Add Note
          </button>
        </div>
      </div>

      {/* All Notes */}
      <div className="all-notes-section">
        <h4>All Notes</h4>
        <div className="notes-list">
          {dailyNotes.length === 0 ? (
            <p className="no-data">No notes added yet</p>
          ) : (
            <div>
              {dailyNotes.slice().reverse().map(note => (
                <div key={note.id} className="note-item">
                  <div className="note-content">
                    <div className="note-date">
                      {new Date(note.date).toLocaleDateString()}
                    </div>
                    <div className="note-text">{note.text}</div>
                  </div>
                  <button 
                    className="delete-note-btn"
                    onClick={() => deleteNote(note.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
}

export default App;