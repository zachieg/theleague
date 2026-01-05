import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Team, Matchup, RankingEntry, Bet, Promo, WeeklyLine, LeyjEntry } from '@/lib/types';
import { 
  initialTeams, 
  initialMatchups, 
  initialRankings, 
  initialBets, 
  initialPromos,
  initialWeeklyLines,
  initialLeyjEntries,
  currentWeek 
} from '@/lib/data';

interface DPLContextType {
  // Data
  teams: Team[];
  matchups: Matchup[];
  rankings: RankingEntry[];
  bets: Bet[];
  promos: Promo[];
  weeklyLines: WeeklyLine[];
  leyjEntries: LeyjEntry[];
  currentWeek: number;
  
  // Theme
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  
  // Auth
  isCommissioner: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  
  // Team operations
  updateTeam: (id: string, updates: Partial<Team>) => void;
  addTeam: (team: Omit<Team, 'id'>) => void;
  deleteTeam: (id: string) => void;
  
  // Matchup operations
  updateMatchup: (id: string, updates: Partial<Matchup>) => void;
  addMatchup: (matchup: Omit<Matchup, 'id'>) => void;
  deleteMatchup: (id: string) => void;
  
  // Ranking operations
  updateRanking: (teamId: string, updates: Partial<RankingEntry>) => void;
  reorderRankings: (rankings: RankingEntry[]) => void;
  
  // Bet operations
  updateBet: (id: string, updates: Partial<Bet>) => void;
  addBet: (bet: Omit<Bet, 'id'>) => void;
  deleteBet: (id: string) => void;
  
  // Promo operations
  updatePromo: (id: string, updates: Partial<Promo>) => void;
  addPromo: (promo: Omit<Promo, 'id'>) => void;
  deletePromo: (id: string) => void;
  
  // Weekly lines
  updateWeeklyLine: (id: string, updates: Partial<WeeklyLine>) => void;
  addWeeklyLine: (line: Omit<WeeklyLine, 'id'>) => void;
  deleteWeeklyLine: (id: string) => void;
  
  // LEYJ operations
  updateLeyjEntry: (id: string, updates: Partial<LeyjEntry>) => void;
  addLeyjEntry: (entry: Omit<LeyjEntry, 'id'>) => void;
  deleteLeyjEntry: (id: string) => void;
  
  // Helpers
  getTeamById: (id: string) => Team | undefined;
}

const DPLContext = createContext<DPLContextType | undefined>(undefined);

const STORAGE_KEY = 'dpl_2026_data';
const AUTH_KEY = 'dpl_commissioner';
const THEME_KEY = 'dpl_theme';
const COMMISSIONER_PASSWORD = 'dpldrizzy';

interface StoredData {
  teams: Team[];
  matchups: Matchup[];
  rankings: RankingEntry[];
  bets: Bet[];
  promos: Promo[];
  weeklyLines: WeeklyLine[];
  leyjEntries: LeyjEntry[];
}

export function DPLProvider({ children }: { children: ReactNode }) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matchups, setMatchups] = useState<Matchup[]>([]);
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [bets, setBets] = useState<Bet[]>([]);
  const [promos, setPromos] = useState<Promo[]>([]);
  const [weeklyLines, setWeeklyLines] = useState<WeeklyLine[]>([]);
  const [leyjEntries, setLeyjEntries] = useState<LeyjEntry[]>([]);
  const [isCommissioner, setIsCommissioner] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load data from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data: StoredData = JSON.parse(stored);
        setTeams(data.teams);
        setMatchups(data.matchups);
        setRankings(data.rankings);
        setBets(data.bets);
        setPromos(data.promos);
        setWeeklyLines(data.weeklyLines);
        setLeyjEntries(data.leyjEntries || initialLeyjEntries);
      } catch {
        // Initialize with default data
        setTeams(initialTeams);
        setMatchups(initialMatchups);
        setRankings(initialRankings);
        setBets(initialBets);
        setPromos(initialPromos);
        setWeeklyLines(initialWeeklyLines);
        setLeyjEntries(initialLeyjEntries);
      }
    } else {
      setTeams(initialTeams);
      setMatchups(initialMatchups);
      setRankings(initialRankings);
      setBets(initialBets);
      setPromos(initialPromos);
      setWeeklyLines(initialWeeklyLines);
      setLeyjEntries(initialLeyjEntries);
    }
    
    // Check auth
    const auth = sessionStorage.getItem(AUTH_KEY);
    if (auth === 'true') {
      setIsCommissioner(true);
    }
    
    // Load theme
    const savedTheme = localStorage.getItem(THEME_KEY) as 'dark' | 'light' | null;
    const preferredTheme = savedTheme || 'dark';
    setTheme(preferredTheme);
    document.documentElement.classList.toggle('dark', preferredTheme === 'dark');
  }, []);

  // Save data to localStorage when it changes
  useEffect(() => {
    if (teams.length > 0) {
      const data: StoredData = { teams, matchups, rankings, bets, promos, weeklyLines, leyjEntries };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [teams, matchups, rankings, bets, promos, weeklyLines, leyjEntries]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const login = (password: string): boolean => {
    if (password === COMMISSIONER_PASSWORD) {
      setIsCommissioner(true);
      sessionStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsCommissioner(false);
    sessionStorage.removeItem(AUTH_KEY);
  };

  const getTeamById = (id: string) => teams.find(t => t.id === id);

  // Team operations
  const updateTeam = (id: string, updates: Partial<Team>) => {
    setTeams(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const addTeam = (team: Omit<Team, 'id'>) => {
    const newId = (Math.max(...teams.map(t => parseInt(t.id))) + 1).toString();
    setTeams(prev => [...prev, { ...team, id: newId }]);
  };

  const deleteTeam = (id: string) => {
    setTeams(prev => prev.filter(t => t.id !== id));
    setRankings(prev => prev.filter(r => r.teamId !== id));
  };

  // Matchup operations
  const updateMatchup = (id: string, updates: Partial<Matchup>) => {
    setMatchups(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const addMatchup = (matchup: Omit<Matchup, 'id'>) => {
    const newId = `m${Date.now()}`;
    setMatchups(prev => [...prev, { ...matchup, id: newId }]);
  };

  const deleteMatchup = (id: string) => {
    setMatchups(prev => prev.filter(m => m.id !== id));
    setWeeklyLines(prev => prev.filter(wl => wl.matchupId !== id));
  };

  // Ranking operations
  const updateRanking = (teamId: string, updates: Partial<RankingEntry>) => {
    setRankings(prev => prev.map(r => r.teamId === teamId ? { ...r, ...updates } : r));
  };

  const reorderRankings = (newRankings: RankingEntry[]) => {
    setRankings(newRankings);
  };

  // Bet operations
  const updateBet = (id: string, updates: Partial<Bet>) => {
    setBets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const addBet = (bet: Omit<Bet, 'id'>) => {
    const newId = `b${Date.now()}`;
    setBets(prev => [...prev, { ...bet, id: newId }]);
  };

  const deleteBet = (id: string) => {
    setBets(prev => prev.filter(b => b.id !== id));
  };

  // Promo operations
  const updatePromo = (id: string, updates: Partial<Promo>) => {
    setPromos(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addPromo = (promo: Omit<Promo, 'id'>) => {
    const newId = `p${Date.now()}`;
    setPromos(prev => [...prev, { ...promo, id: newId }]);
  };

  const deletePromo = (id: string) => {
    setPromos(prev => prev.filter(p => p.id !== id));
  };

  // Weekly lines
  const updateWeeklyLine = (id: string, updates: Partial<WeeklyLine>) => {
    setWeeklyLines(prev => prev.map(wl => wl.id === id ? { ...wl, ...updates } : wl));
  };

  const addWeeklyLine = (line: Omit<WeeklyLine, 'id'>) => {
    const newId = `wl${Date.now()}`;
    setWeeklyLines(prev => [...prev, { ...line, id: newId }]);
  };

  const deleteWeeklyLine = (id: string) => {
    setWeeklyLines(prev => prev.filter(wl => wl.id !== id));
  };

  // LEYJ operations
  const updateLeyjEntry = (id: string, updates: Partial<LeyjEntry>) => {
    setLeyjEntries(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const addLeyjEntry = (entry: Omit<LeyjEntry, 'id'>) => {
    const newId = `l${Date.now()}`;
    setLeyjEntries(prev => [...prev, { ...entry, id: newId }]);
  };

  const deleteLeyjEntry = (id: string) => {
    setLeyjEntries(prev => prev.filter(l => l.id !== id));
  };

  return (
    <DPLContext.Provider value={{
      teams,
      matchups,
      rankings,
      bets,
      promos,
      weeklyLines,
      leyjEntries,
      currentWeek,
      theme,
      toggleTheme,
      isCommissioner,
      login,
      logout,
      updateTeam,
      addTeam,
      deleteTeam,
      updateMatchup,
      addMatchup,
      deleteMatchup,
      updateRanking,
      reorderRankings,
      updateBet,
      addBet,
      deleteBet,
      updatePromo,
      addPromo,
      deletePromo,
      updateWeeklyLine,
      addWeeklyLine,
      deleteWeeklyLine,
      updateLeyjEntry,
      addLeyjEntry,
      deleteLeyjEntry,
      getTeamById,
    }}>
      {children}
    </DPLContext.Provider>
  );
}

export function useDPL() {
  const context = useContext(DPLContext);
  if (context === undefined) {
    throw new Error('useDPL must be used within a DPLProvider');
  }
  return context;
}
