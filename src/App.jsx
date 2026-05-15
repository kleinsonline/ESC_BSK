import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- DATEN: 26 FINALISTEN ---
// Bilder werden über Unsplash Source mit Länder-Keywords geladen
const finalists = [
  { id: 'DE', country: 'Deutschland', flag: '🇩🇪', artist: 'Artist DE', title: 'Fire' },
  { id: 'FR', country: 'Frankreich', flag: '🇫🇷', artist: 'Artist FR', title: 'Mon Amour' },
  { id: 'IT', country: 'Italien', flag: '🇮🇹', artist: 'Artist IT', title: 'La Noia' },
  { id: 'ES', country: 'Spanien', flag: '🇪🇸', artist: 'Artist ES', title: 'Zorra' },
  { id: 'GB', country: 'UK', flag: '🇬🇧', artist: 'Artist GB', title: 'Dizzy' },
  { id: 'CH', country: 'Schweiz', flag: '🇨🇭', artist: 'Artist CH', title: 'The Code' },
  { id: 'SE', country: 'Schweden', flag: '🇸🇪', artist: 'Artist SE', title: 'Unforgettable' },
  { id: 'UA', country: 'Ukraine', flag: '🇺🇦', artist: 'Artist UA', title: 'Teresa' },
  { id: 'HR', country: 'Kroatien', flag: '🇭🇷', artist: 'Artist HR', title: 'Rim Tim' },
  { id: 'IE', country: 'Irland', flag: '🇮🇪', artist: 'Artist IE', title: 'Doomsday' },
  { id: 'NL', country: 'Niederlande', flag: '🇳🇱', artist: 'Artist NL', title: 'Europapa' },
  { id: 'BE', country: 'Belgien', flag: '🇧🇪', artist: 'Artist BE', title: 'Before Party' },
  { id: 'IL', country: 'Israel', flag: '🇮🇱', artist: 'Artist IL', title: 'Hurricane' },
  { id: 'NO', country: 'Norwegen', flag: '🇳🇴', artist: 'Artist NO', title: 'Ulveham' },
  { id: 'GR', country: 'Griechenland', flag: '🇬🇷', artist: 'Artist GR', title: 'Zari' },
  { id: 'AT', country: 'Österreich', flag: '🇦🇹', artist: 'Artist AT', title: 'We Will Rave' },
  { id: 'AM', country: 'Armenien', flag: '🇦🇲', artist: 'Artist AM', title: 'Jako' },
  { id: 'CY', country: 'Zypern', flag: '🇨🇾', artist: 'Artist CY', title: 'Liar' },
  { id: 'LT', country: 'Litauen', flag: '🇱🇹', artist: 'Artist LT', title: 'Luktelk' },
  { id: 'RS', country: 'Serbien', flag: '🇷🇸', artist: 'Artist RS', title: 'Ramonda' },
  { id: 'FI', country: 'Finnland', flag: '🇫🇮', artist: 'Artist FI', title: 'No Rules' },
  { id: 'PT', country: 'Portugal', flag: '🇵🇹', artist: 'Artist PT', title: 'Grito' },
  { id: 'LU', country: 'Luxemburg', flag: '🇱🇺', artist: 'Artist LU', title: 'Fighter' },
  { id: 'EE', country: 'Estland', flag: '🇪🇪', artist: 'Artist EE', title: 'Drug' },
  { id: 'GE', country: 'Georgien', flag: '🇬🇪', artist: 'Artist GE', title: 'Firefighter' },
  { id: 'SI', country: 'Slowenien', flag: '🇸🇮', artist: 'Artist SI', title: 'Veronika' },
].map(s => ({
  ...s,
  // Automatische Bild-URL Generierung (Konzert-Atmosphäre je Land)
  image: `https://loremflickr.com/320/240/stage,concert,${s.country.toLowerCase()}/all`
}));

// --- KOMPONENTE: LISTEN-ELEMENT ---
function SortableItem({ song, idx, notes, onNoteChange }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: song.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    touchAction: 'none' // Wichtig für Android
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative rounded-xl p-2 flex items-center gap-3 border border-white/5 bg-zinc-900 shadow-md transition-all ${
        isDragging ? 'opacity-50 scale-105 shadow-2xl ring-1 ring-pink-500' : ''
      }`}
    >
      {/* 1. Bild (25% der ursprünglichen Größe -> sehr kompakt) */}
      <div className="w-12 h-9 flex-shrink-0 overflow-hidden rounded bg-black">
        <img src={song.image} alt="" className="w-full h-full object-cover opacity-80" />
      </div>

      {/* 2. Infos */}
      <div className="flex-grow min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] text-pink-500 font-bold">#{idx + 1}</span>
          <span className="text-sm">{song.flag}</span>
          <h4 className="font-bold truncate text-[12px] uppercase tracking-tight">{song.country}</h4>
        </div>
        <input 
          value={notes[song.id] || ''} 
          onChange={(e) => onNoteChange(song.id, e.target.value)}
          placeholder="Notiz..."
          className="w-full bg-transparent text-[10px] text-zinc-400 outline-none h-4"
        />
      </div>

      {/* 3. Punkte Anzeige */}
      <div className="text-[10px] font-black text-yellow-400 px-1">
        {song.points}p
      </div>

      {/* 4. DRAG HANDLE (Das "Ankreuzfeld" zum Verschieben) */}
      <div 
        {...attributes} 
        {...listeners} 
        className="w-10 h-10 flex items-center justify-center bg-zinc-800 rounded-lg border border-white/10 active:bg-pink-600 transition-colors cursor-grab"
      >
        <div className="w-4 h-4 border-2 border-pink-500 rounded-sm flex items-center justify-center">
           <div className="w-1.5 h-1.5 bg-pink-500 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}

// --- HAUPTAPP ---
export default function ESC2026RankingApp() {
  const [ranked, setRanked] = useState([]);
  const [remaining, setRemaining] = useState(finalists);
  const [notes, setNotes] = useState({});
  const [history, setHistory] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Optimierte Sensoren für Touch (Android/iOS)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 }, // Verzögerung verhindert Konflikt mit Scrollen
    })
  );

  useEffect(() => {
    const saved = localStorage.getItem('esc-2026-v4');
    if (saved) {
      const data = JSON.parse(saved);
      setRanked(data.ranked || []);
      setRemaining(data.remaining || finalists);
      setNotes(data.notes || {});
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('esc-2026-v4', JSON.stringify({ ranked, remaining, notes }));
    }
  }, [ranked, remaining, notes, isLoaded]);

  const currentSong = remaining[0];

  const escPoints = useMemo(() => {
    const pointsTable = [12, 10, 8, 7, 6, 5, 4, 3, 2, 1];
    return ranked.map((song, idx) => ({ ...song, points: pointsTable[idx] || 0 }));
  }, [ranked]);

  const insertAtPosition = (index) => {
    setHistory(prev => [...prev, { ranked, remaining }]);
    const newRanked = [...ranked];
    newRanked.splice(index, 0, currentSong);
    setRanked(newRanked);
    setRemaining(remaining.slice(1));
  };

  const handleNoteChange = useCallback((id, value) => {
    setNotes(prev => ({ ...prev, [id]: value }));
  }, []);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setRanked((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-black text-white font-sans pb-10">
      <div className="max-w-md mx-auto p-3 space-y-4">
        
        {/* Header (Kompakt) */}
        <header className="flex justify-between items-center py-2 border-b border-zinc-800">
          <h1 className="text-sm font-black tracking-widest uppercase text-pink-500">ESC 2026 Final Ranker</h1>
          <span className="text-[10px] bg-zinc-800 px-2 py-1 rounded text-zinc-400">
            {ranked.length}/26
          </span>
        </header>

        {/* Voting Card (Eingeschrumpft auf 25%) */}
        {!remaining.length == 0 && (
          <div className="bg-zinc-900 rounded-2xl overflow-hidden border border-pink-500/20 shadow-xl p-3 flex gap-4 items-center">
            <div className="w-20 h-14 flex-shrink-0 rounded-lg overflow-hidden border border-white/10">
              <img src={currentSong.image} className="w-full h-full object-cover" alt="" />
            </div>
            <div className="flex-grow">
               <h2 className="text-lg font-black leading-none">{currentSong.country}</h2>
               <p className="text-[10px] text-zinc-500 uppercase mt-1">{currentSong.artist}</p>
               
               <div className="flex gap-1 mt-2 overflow-x-auto pb-1 no-scrollbar">
                  {ranked.slice(-3).map((_, i) => (
                     <button key={i} onClick={() => insertAtPosition(ranked.length - 3 + i)} className="bg-zinc-800 text-[9px] px-2 py-1 rounded whitespace-nowrap">Vor #{ranked.length - 2 + i}</button>
                  ))}
                  <button onClick={() => insertAtPosition(ranked.length)} className="bg-pink-600 text-[9px] px-3 py-1 rounded font-bold whitespace-nowrap">An das Ende</button>
               </div>
            </div>
          </div>
        )}

        {/* Ranking Liste */}
        <div className="space-y-2">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={ranked.map(s => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-1.5">
                {escPoints.map((song, idx) => (
                  <SortableItem key={song.id} song={song} idx={idx} notes={notes} onNoteChange={handleNoteChange} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Reset / Copy */}
        <div className="flex gap-2 pt-4">
           <button 
             onClick={() => {
                const text = ranked.map((s, i) => `${i + 1}. ${s.country}`).join('\n');
                navigator.clipboard.writeText(text); alert('Liste kopiert!');
             }}
             className="flex-grow bg-zinc-800 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest"
           >
             Liste Kopieren
           </button>
           <button onClick={() => confirm("Löschen?") && localStorage.clear() || window.location.reload()} className="bg-red-900/20 text-red-500 px-5 rounded-xl text-sm">🔄</button>
        </div>
      </div>
    </div>
  );
}