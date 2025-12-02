"use client";
import { createContext, useContext, useState, useEffect } from 'react';
import { trackAPI, walletAPI, payoutAPI, royaltyAPI } from '@/services/api';
import { useAuth } from './AuthContext';

const AppDataContext = createContext();

export const AppDataProvider = ({ children }) => {
  const { user } = useAuth();
  
  // State for backend data
  const [tracks, setTracks] = useState([]);
  const [balance, setBalance] = useState(0);
  const [payouts, setPayouts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch wallet data from backend
  useEffect(() => {
    if (!user) {
      setBalance(0);
      setPayouts([]);
      return;
    }

    const fetchWalletData = async () => {
      try {
        setLoading(true);
        const wallet = await walletAPI.getMyWallet();
        if (wallet && wallet.balance !== undefined) {
          setBalance(parseFloat(wallet.balance) || 0);
        } else {
          setBalance(0);
        }
        
        // Get payouts
        const payoutsData = await payoutAPI.getMyPayouts();
        if (Array.isArray(payoutsData)) {
          setPayouts(payoutsData);
        } else if (payoutsData && payoutsData.results && Array.isArray(payoutsData.results)) {
          setPayouts(payoutsData.results);
        } else {
          setPayouts([]);
        }
      } catch (err) {
        console.error('Error fetching wallet data:', err);
        setError(err.message);
        // Don't crash - set defaults
        setBalance(0);
        setPayouts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWalletData();
    
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchWalletData, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Fetch tracks from backend
  useEffect(() => {
    if (!user) {
      setTracks([]);
      return;
    }

    const fetchTracks = async () => {
      try {
        console.log('Fetching tracks for user:', user?.email);
        const tracksData = await trackAPI.getUserTracks();
        console.log('Fetched tracks:', tracksData);
        
        // Handle paginated or direct array response
        if (Array.isArray(tracksData)) {
          setTracks(tracksData);
        } else if (tracksData && tracksData.results && Array.isArray(tracksData.results)) {
          setTracks(tracksData.results);
        } else {
          setTracks([]);
        }
      } catch (err) {
        console.error('Error fetching tracks:', err);
        setError(err.message);
        setTracks([]);
      }
    };

    fetchTracks();
    
    // Poll every 60 seconds for new tracks
    const interval = setInterval(fetchTracks, 60000);
    return () => clearInterval(interval);
  }, [user]);

  // Add a new track
  const addTrack = async (trackData) => {
    try {
      // If caller passed an already-created track object (e.g. after upload), just add it to state
      if (trackData && typeof trackData === 'object' && trackData.id) {
        setTracks(prev => [trackData, ...prev]);
        return trackData;
      }

      const newTrack = await trackAPI.createTrack(trackData);
      // Refetch tracks to ensure we have the latest data with splits
      const tracksData = await trackAPI.getUserTracks();
      setTracks(Array.isArray(tracksData) ? tracksData : (tracksData?.results || []));
      return newTrack;
    } catch (err) {
      console.error('Error adding track:', err);
      throw err;
    }
  };

  // Delete a track
  const deleteTrack = async (trackId) => {
    try {
      await trackAPI.deleteTrack(trackId);
      setTracks(prev => prev.filter(t => t.id !== trackId));
    } catch (err) {
      console.error('Error deleting track:', err);
      throw err;
    }
  };

  // Add a transaction manually
  const addTransaction = async (transaction) => {
    try {
      // Create payout via API
      const newPayout = await payoutAPI.createPayout(transaction);
      setPayouts(prev => [newPayout, ...prev]);
      return newPayout;
    } catch (err) {
      console.error('Error adding transaction:', err);
      throw err;
    }
  };

  // Add live event
  const addLiveEvent = (event) => {
    const newEvent = {
      ...event,
      id: Date.now(),
      time: "Just now"
    };
    setLiveEvents(prev => [newEvent, ...prev.slice(0, 4)]);
    return newEvent;
  };

  // Get dashboard stats
  const getDashboardStats = () => {
    const totalStreams = payouts.reduce((sum, p) => sum + 1, 0);
    const activeCollaborators = tracks.reduce((acc, track) => {
      return acc + (track.splits?.length || 0) - 1;
    }, 0);

    return {
      totalBalance: balance,
      totalStreams: totalStreams,
      activeTracks: tracks.length,
      collaborators: activeCollaborators,
    };
  };

  // Refetch wallet data manually
  const refetchWalletData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const wallet = await walletAPI.getMyWallet();
      setBalance(parseFloat(wallet.balance) || 0);
      
      const payoutsData = await payoutAPI.getMyPayouts();
      setPayouts(Array.isArray(payoutsData) ? payoutsData : (payoutsData?.results || []));
    } catch (err) {
      console.error('Error refetching wallet data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppDataContext.Provider
      value={{
        tracks,
        transactions,
        balance,
        liveEvents,
        payouts,
        loading,
        error,
        addTrack,
        deleteTrack,
        addTransaction,
        addLiveEvent,
        getDashboardStats,
        refetchWalletData,
        setBalance,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return context;
};
