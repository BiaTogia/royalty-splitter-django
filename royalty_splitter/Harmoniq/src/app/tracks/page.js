"use client";
import { useState, useEffect } from 'react';
import { Play, Pause, Plus, Trash2, X, Users, Wallet, Music, Search, CheckCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { useAppData } from '@/context/AppDataContext';
import { trackAPI, splitAPI, authAPI, payoutAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function MyTracks() {
  const { addToast } = useToast();
  const { user } = useAuth();
  const { tracks, addTrack: addTrackToState, deleteTrack: deleteTrackFromState, loading } = useAppData();
  const { t } = useLanguage();
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Log tracks for debugging
  useEffect(() => {
    console.log('Current tracks in state:', tracks);
  }, [tracks]);

  // Form State
  const [formData, setFormData] = useState({ title: '', duration: '', genre: '', file: null });
  const [audioFile, setAudioFile] = useState(null);
  
  // Player State
  const [playingTrackId, setPlayingTrackId] = useState(null);
  const [audioPlayer, setAudioPlayer] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamingOp, setStreamingOp] = useState({ loading: false, trackId: null });
  
  // User search state
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [verifiedUsers, setVerifiedUsers] = useState({});
  
  // Collaborator State (The Split Entity)
  const [splits, setSplits] = useState([{ id: 1, name: 'Me (Owner)', email: user?.email || '', pct: 100 }]);

  // Update main user split when user data loads
  useEffect(() => {
    if (user?.email) {
      setSplits(prev => {
        // Update the first split (main user) with the current user's email
        if (prev[0].email !== user.email) {
          return [{ ...prev[0], email: user.email }, ...prev.slice(1)];
        }
        return prev;
      });
    }
  }, [user?.email]);

  // Add a new collaborator row
  const addCollaborator = () => {
    setSplits([...splits, { id: Date.now(), name: '', email: '', pct: 0 }]);
  };

  // Update a collaborator's percentage
  const updateSplit = (id, field, value) => {
    setSplits(splits.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  // Handle audio file selection and extract duration
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Basic client-side validation: MIME type and size
    const maxBytes = 50 * 1024 * 1024; // 50 MB
    if (file.type && !file.type.startsWith('audio/')) {
      addToast(t('tracks.notAudioFile') || 'Selected file is not an audio file', 'error');
      return;
    }
    if (file.size && file.size > maxBytes) {
      addToast(t('tracks.fileTooLarge') || 'Audio file is too large (max 50MB)', 'error');
      return;
    }

    // Sanitize filename before upload (remove suspicious chars, limit length)
    const sanitizeName = (name) => {
      const clean = name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      return clean.length > 100 ? clean.slice(0, 100) : clean;
    };

    const sanitizedFileName = sanitizeName(file.name || 'audio');

    // Create a new File object with sanitized name if supported
    let uploadFile = file;
    try {
      // Some browsers support the File constructor
      uploadFile = new File([file], sanitizedFileName, { type: file.type });
    } catch (e) {
      // Fallback: use original file (still append sanitized filename in FormData later)
      uploadFile = file;
    }

    setAudioFile(uploadFile);
    setFormData(prev => ({ ...prev, file: uploadFile }));

    // Extract audio duration
    const audio = new Audio();
    const objectUrl = URL.createObjectURL(uploadFile);
    audio.addEventListener('loadedmetadata', () => {
      const durationInSeconds = Math.round(audio.duration || 0);
      const durationInMinutes = Math.ceil(durationInSeconds / 60) || 1;
      setFormData(prev => ({ ...prev, duration: durationInMinutes.toString() }));
      URL.revokeObjectURL(objectUrl);
    });
    audio.src = objectUrl;
  };

  // Handle the final submission
  const handleUpload = async () => {
    if (!formData.title) return addToast(t('tracks.titleRequired') || "Title is required", "error");
    if (!formData.duration || formData.duration <= 0) return addToast(t('tracks.durationRequired') || "Duration is required", "error");
    if (!formData.file) return addToast(t('tracks.audioFileRequired') || "Audio file is required", "error");

    // Validate Total Percentage = 100%
    const totalPct = splits.reduce((sum, s) => sum + Number(s.pct), 0);
    if (totalPct !== 100) {
      return addToast(`${t('tracks.splitsMustEqual') || 'Splits must equal 100%'}. ${t('tracks.current') || 'Current'}: ${totalPct}%`, "error");
    }

    setUploading(true);
    try {
      // Create track via API with file
      const trackFormData = new FormData();
      trackFormData.append('title', formData.title);
      trackFormData.append('duration', parseInt(formData.duration));
      trackFormData.append('genre', formData.genre || 'Unknown');
      // Append file with sanitized filename if available
      try {
        trackFormData.append('file', formData.file, formData.file.name || 'audio');
      } catch (e) {
        // Fallback for environments that don't support the filename arg
        trackFormData.append('file', formData.file);
      }

      console.log('Creating track with:', { title: formData.title, duration: formData.duration, genre: formData.genre });
      const newTrack = await trackAPI.createTrack(trackFormData);
      console.log('Track created:', newTrack);
      
      // Create splits for the track
      for (const split of splits) {
        if (split.email && split.pct > 0) {
          try {
            await splitAPI.createSplit(newTrack.id, {
              user_email: split.email,
              percentage: split.pct
            });
          } catch (err) {
            console.error('Error creating split:', err);
          }
        }
      }

      // Add to local state
      console.log('Adding track to state');
      await addTrackToState(newTrack);
      console.log('Track added to state');

      // Reset form
      setFormData({ title: '', duration: '', genre: '', file: null });
      setAudioFile(null);
      setSplits([{ id: 1, name: 'Me (Owner)', email: user?.email || '', pct: 100 }]);
      setShowUpload(false);

      addToast(t('tracks.trackCreatedSuccess') || "Track created successfully!", "success");
    } catch (err) {
      const message = err.message || (t('tracks.uploadFailed') || 'Failed to upload track');
      addToast(message, "error");
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (trackId) => {
    if (!confirm(t('tracks.confirmDelete') || 'Are you sure you want to delete this track?')) return;

    try {
      await deleteTrackFromState(trackId);
      addToast(t('tracks.trackDeleted') || "Track deleted", "success");
    } catch (err) {
      addToast(err.message || (t('tracks.deleteFailedFailed') || "Failed to delete track"), "error");
    }
  };

  // Search for users by email
  const handleSearchEmail = async (email) => {
    setSearchEmail(email);
    if (!email.trim()) {
      setSearchResults([]);
      return;
    }

    setSearchLoading(true);
    try {
      console.log('Searching for users with email:', email);
      const results = await authAPI.searchByEmail(email);
      console.log('Search results:', results);
      if (Array.isArray(results)) {
        setSearchResults(results);
      } else {
        setSearchResults([]);
      }
    } catch (err) {
      console.error('Error searching users:', err);
      setSearchResults([]);
      addToast(`${t('tracks.errorSearching') || 'Error searching users'}: ${err.message}`, 'error');
    } finally {
      setSearchLoading(false);
    }
  };

  // Add user to splits with verification
  const handleAddUserToSplit = (userEmail, userName) => {
    // Check if already added
    if (splits.some(s => s.email === userEmail)) {
      addToast(t('tracks.userAlreadyAdded') || 'User already added to splits', 'warning');
      return;
    }

    // Add to splits
    setSplits([...splits, { 
      id: Date.now(), 
      name: userName, 
      email: userEmail, 
      pct: 0 
    }]);

    // Mark as verified
    setVerifiedUsers(prev => ({ ...prev, [userEmail]: true }));
    
    // Clear search
    setSearchEmail('');
    setSearchResults([]);
    
    addToast(`${userName} ${t('tracks.addedToSplits') || 'added to splits'}!`, 'success');
  };

  // Send money/payout to a user based on their split
  const handleSendMoneyToUser = async (userEmail, amount) => {
    try {
      await payoutAPI.createPayout({
        recipient_email: userEmail,
        amount: parseFloat(amount),
        reason: 'Track split payout'
      });
      addToast(`${t('tracks.moneySentTo') || 'Money sent to'} ${userEmail}!`, 'success');
    } catch (err) {
      console.error('Error sending money:', err);
      addToast(`${t('tracks.failedToSendMoney') || 'Failed to send money'}: ${err.message}`, 'error');
    }
  };

  // Handle play/pause track
  const handlePlayTrack = (track) => {
    // If clicking the same track, toggle pause
    if (playingTrackId === track.id && audioPlayer) {
      if (audioPlayer.paused) {
        audioPlayer.play().catch(err => {
          if (err && err.name === 'AbortError') {
            // Ignore abort errors which happen when play() is interrupted by pause()
            console.warn('Audio play aborted (ignored)');
          } else {
            console.error('Error resuming audio:', err);
            addToast(t('tracks.errorPlayingTrack') || 'Error playing track', 'error');
          }
        });
        setIsPlaying(true);
      } else {
        audioPlayer.pause();
        setIsPlaying(false);
      }
      return;
    }

    // Stop and cleanup current player if one is playing
    if (audioPlayer) {
      try {
        audioPlayer.pause();
      } catch (e) { /* ignore */ }
      try {
        audioPlayer.src = '';
      } catch (e) { /* ignore */ }
      try {
        audioPlayer.onended = null;
        audioPlayer.onerror = null;
        audioPlayer.oncanplaythrough = null;
      } catch (e) { /* ignore */ }
      setAudioPlayer(null);
      setIsPlaying(false);
      setPlayingTrackId(null);
    }

    // Create new audio player and wait until it's ready to play
    if (!track.file) {
      addToast(t('tracks.noAudioFile') || 'No audio file available', 'error');
      return;
    }

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.src = track.file;

    // Attach event handlers
    audio.onended = () => {
      setIsPlaying(false);
      setPlayingTrackId(null);
      // cleanup
      try { audio.src = ''; } catch (e) {}
      setAudioPlayer(null);
    };

    audio.onerror = (ev) => {
      console.error('Audio element error event:', ev);
      addToast(t('tracks.cannotPlayAudio') || 'Cannot play this audio file', 'error');
      setIsPlaying(false);
      setPlayingTrackId(null);
      try { audio.src = ''; } catch (e) {}
      setAudioPlayer(null);
    };

    const tryPlay = async () => {
      try {
        await audio.play();
        setAudioPlayer(audio);
        setPlayingTrackId(track.id);
        setIsPlaying(true);
      } catch (err) {
        if (err && err.name === 'AbortError') {
          // Play was interrupted by a pause(); not fatal — ignore
          console.warn('Audio play aborted (ignored)');
        } else {
          console.error('Error playing audio:', err);
          addToast(t('tracks.errorPlayingTrack') || 'Error playing track', 'error');
        }
        setIsPlaying(false);
        setPlayingTrackId(null);
        setAudioPlayer(null);
      }
    };

    // Use canplaythrough when available, otherwise fallback to loadedmetadata
    const onCanPlay = () => {
      // remove listeners to avoid duplicate calls
      audio.oncanplaythrough = null;
      audio.onloadedmetadata = null;
      tryPlay();
    };

    audio.oncanplaythrough = onCanPlay;
    audio.onloadedmetadata = onCanPlay;

    // Start loading
    try {
      audio.load();
    } catch (e) {
      // some browsers don't require explicit load
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
      <div className="flex justify-between items-end mb-8">
        <h1 className="text-4xl font-bold text-white">{t('tracks.title')}</h1>
        <button 
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-2 bg-gradient-to-r from-neon-purple to-neon-cyan text-white px-6 py-3 rounded-full font-bold hover:scale-105 transition-all"
        >
          {showUpload ? <X size={20} /> : <Plus size={20} />} 
          {showUpload ? t('tracks.cancel') : t('tracks.uploadNew')}
        </button>
      </div>

      {/* 🟢 ADVANCED UPLOAD FORM */}
      {showUpload && (
        <div className="glass-panel p-6 rounded-2xl mb-8 animate-fade-up border border-neon-cyan/30">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Metadata Section */}
            <div>
              <h3 className="text-xl font-bold mb-4 text-neon-cyan">1. {t('tracks.trackMetadata')}</h3>
              <div className="space-y-4">
                {/* Audio File Upload */}
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest">
                    {t('tracks.audioFile')}
                  </label>
                  <input 
                    type="file" 
                    accept="audio/*"
                    onChange={handleFileSelect}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none text-sm"
                  />
                  {audioFile && (
                    <p className="text-xs text-neon-cyan mt-2">✓ {audioFile.name} ({formData.duration} min)</p>
                  )}
                </div>

                <input 
                  type="text" 
                  placeholder={t('tracks.trackTitle')}
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                />
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-widest">
                    {t('tracks.duration')} (auto-detected from file)
                  </label>
                  <input 
                    type="number" 
                    placeholder={t('tracks.durationMinutes')}
                    value={formData.duration}
                    readOnly
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white outline-none opacity-60"
                    min="1"
                  />
                </div>
                <input 
                  type="text" 
                  placeholder={t('tracks.genre')}
                  value={formData.genre}
                  onChange={e => setFormData({...formData, genre: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                />
              </div>
            </div>

            {/* Split Registry Section */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-neon-purple">2. {t('tracks.ownershipSplits')}</h3>
                <button onClick={addCollaborator} className="text-xs flex items-center gap-1 bg-white/10 px-2 py-1 rounded hover:bg-white/20">
                  <Plus size={12}/> {t('tracks.addManual')}
                </button>
              </div>

              {/* User Search Section */}
              <div className="mb-4 relative">
                <div className="flex gap-2 mb-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 text-gray-500" size={16} />
                    <input
                      type="email"
                      placeholder={t('tracks.searchUsersByEmail')}
                      value={searchEmail}
                      onChange={(e) => handleSearchEmail(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg p-3 pl-10 text-white focus:border-neon-cyan outline-none text-sm"
                    />
                  </div>
                </div>
                
                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-black/80 border border-neon-cyan/30 rounded-lg p-2 z-10 max-h-40 overflow-y-auto">
                    {searchResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => handleAddUserToSplit(result.email, result.name || result.email)}
                        className="w-full text-left px-3 py-2 hover:bg-neon-cyan/20 rounded text-sm text-white mb-1 flex items-center justify-between"
                      >
                        <span>{result.name || result.email}</span>
                        {verifiedUsers[result.email] && <CheckCircle size={14} className="text-neon-cyan" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {splits.map((split, index) => (
                  <div key={split.id} className="flex gap-2 items-center">
                    <div className="bg-black/40 p-3 rounded-lg flex-1 border border-white/5 relative">
                      <input 
                        placeholder={t('tracks.emailAddress')}
                        type="email"
                        value={split.email}
                        onChange={(e) => updateSplit(split.id, 'email', e.target.value)}
                        className="bg-transparent w-full text-sm outline-none text-white placeholder-gray-600"
                        readOnly={index === 0} 
                      />
                      {verifiedUsers[split.email] && (
                        <CheckCircle size={14} className="absolute right-2 top-3 text-neon-cyan" />
                      )}
                    </div>
                    <div className="relative w-24">
                      <input 
                        type="number" 
                        value={split.pct}
                        onChange={(e) => updateSplit(split.id, 'pct', e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white text-center font-bold focus:border-neon-purple outline-none" 
                        min="0"
                        max="100"
                      />
                      <span className="absolute right-2 top-3 text-gray-500 text-xs">%</span>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Total Calculator */}
              <div className="mt-4 flex justify-between text-sm font-bold">
                <span className="text-gray-400">{t('tracks.totalAllocation')}:</span>
                <span className={`${
                  splits.reduce((acc, curr) => acc + Number(curr.pct), 0) === 100 
                  ? 'text-green-400' 
                  : 'text-red-400'
                }`}>
                  {splits.reduce((acc, curr) => acc + Number(curr.pct), 0)}%
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={handleUpload}
            disabled={uploading}
            className="w-full mt-8 py-4 bg-gradient-to-r from-neon-purple to-neon-cyan text-white font-bold rounded-xl shadow-lg hover:shadow-neon-cyan/50 transition-all disabled:opacity-50"
          >
            {uploading ? t('tracks.creating') : t('tracks.mintNft')}
          </button>
        </div>
      )}

      {/* TRACK LIST */}
      <div className="space-y-4">
        {tracks.length === 0 ? (
          <div className="glass-panel p-12 rounded-xl text-center">
            <Music className="mx-auto text-gray-600 mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">{t('tracks.noTracksYet')}</h3>
            <p className="text-gray-400 mb-6">{t('tracks.uploadFirstTrack')}</p>
            <button
              onClick={() => setShowUpload(true)}
              className="px-6 py-3 bg-gradient-to-r from-neon-purple to-neon-cyan text-white font-bold rounded-full hover:scale-105 transition-all"
            >
              {t('tracks.uploadYourFirst')}
            </button>
          </div>
        ) : (
          tracks.map((track) => (
          <div key={track.id} className="glass-panel p-6 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6 animate-fade-up">
            <div className="flex items-center gap-4 w-full md:w-1/3">
              <button
                onClick={() => handlePlayTrack(track)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${
                  playingTrackId === track.id
                    ? 'bg-gradient-to-r from-neon-cyan to-neon-purple shadow-[0_0_25px_rgba(6,182,212,0.8)] scale-105'
                    : 'bg-gradient-to-r from-neon-purple to-neon-cyan hover:shadow-[0_0_20px_rgba(168,85,247,0.6)]'
                }`}
                title={playingTrackId === track.id && isPlaying ? 'Pause' : 'Play'}
              >
                <div className="relative w-6 h-6">
                  {playingTrackId === track.id && isPlaying ? (
                    <Pause 
                      size={24} 
                      className="text-black transition-all duration-300 animate-pulse"
                      fill="currentColor"
                    />
                  ) : (
                    <Play 
                      size={24} 
                      className="text-black ml-0.5 transition-all duration-300"
                      fill="currentColor"
                    />
                  )}
                </div>
              </button>
              <div>
                <h3 className="text-xl font-bold">{track.title}</h3>
                <p className="text-xs text-gray-400">{track.genre || 'Unknown'} • {track.duration} min</p>
              </div>
            </div>

            {/* Visual Split Bar */}
            <div className="w-full md:w-1/3 flex h-2 bg-gray-800 rounded-full overflow-hidden">
              {track.splits && track.splits.length > 0 ? (
                track.splits.map((split, i) => (
                  <div 
                    key={i} 
                    style={{ width: `${split.percentage}%` }} 
                    className={`h-full ${i === 0 ? 'bg-neon-purple' : 'bg-neon-cyan'} relative group cursor-help`}
                  >
                    <div className="absolute bottom-4 left-0 bg-black text-xs px-2 py-1 rounded border border-white/20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      {split.percentage}%
                    </div>
                  </div>
                ))
              ) : (
                <div className="w-full h-full bg-neon-purple"></div>
              )}
            </div>

            <div className="flex gap-4">
              <button className="text-gray-400 hover:text-white"><Wallet size={18} /></button>
              {user && (user.email === track.owner_email) && (
                <button
                  onClick={async () => {
                    const val = prompt('Enter number of streams to add', '5000');
                    if (!val) return;
                    const count = parseInt(val, 10);
                    if (!count || count <= 0) return addToast('Invalid stream count', 'error');
                    try {
                      setStreamingOp({ loading: true, trackId: track.id });
                      const res = await trackAPI.addStreams(track.id, count, 'manual');
                      addToast(res.message || 'Streams added and distributed', 'success');
                      // Refresh to show updated balances/tracks
                      window.location.reload();
                    } catch (err) {
                      addToast(err.message || 'Failed to add streams', 'error');
                    } finally {
                      setStreamingOp({ loading: false, trackId: null });
                    }
                  }}
                  className="text-gray-400 hover:text-neon-cyan"
                  title="Add streams"
                >
                  ➕
                </button>
              )}
              <button
                onClick={() => handleDelete(track.id)}
                className="text-gray-400 hover:text-red-500"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
}
