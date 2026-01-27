import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import AnimatedBackground from '@/components/AnimatedBackground';
import { cn } from '@/lib/utils';
import { Circle, Pencil, Calendar, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';

const SYSTEM_THIS_WEEK_ID = '__SYSTEM_THIS_WEEK__'; // Legacy key for migration
const getWeekStorageId = (week: number) => `__SYSTEM_WEEK_${week}_ID`;

const weekDateRanges: Record<number, string> = {
  1: "January 20-27, 2026",
  2: "January 22nd - January 26th, 2026",
  3: "January 29th - February 1st, 2026"
};

interface WeekMatchup {
  id: string;
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  status: 'upcoming' | 'live' | 'final';
  time?: string;
  location?: string;
}

const week1Matchups: WeekMatchup[] = [
  { id: '1', team1: 'Somolly Zukerman', team2: 'Roth/Fardon', score1: 0, score2: 0, status: 'upcoming' },
  { id: '2', team1: 'Hart/Ape', team2: 'Austin/Fran', score1: 0, score2: 0, status: 'upcoming' },
  { id: '3', team1: 'Saif/Stevo', team2: 'Londono/Devan', score1: 0, score2: 0, status: 'upcoming' },
  { id: '4', team1: 'Adi/Bena', team2: 'Niklas/Rohin', score1: 0, score2: 0, status: 'upcoming' },
  { id: '5', team1: "Bl'cracka", team2: 'Stiefel/Sheward', score1: 0, score2: 0, status: 'upcoming' },
  { id: '6', team1: 'Saul/Klineman', team2: 'Beckett/Sean', score1: 0, score2: 0, status: 'upcoming' },
  { id: '7', team1: 'Will/Lesinski', team2: 'Meretsky/Arizpe', score1: 0, score2: 0, status: 'upcoming' },
  { id: '8', team1: 'Isaac/Hamlin', team2: 'Truman/Jeb', score1: 0, score2: 0, status: 'upcoming' },
  { id: '9', team1: 'Jews', team2: 'Harrison/Ellis', score1: 0, score2: 0, status: 'upcoming' },
  { id: '10', team1: 'Tal/Hakan', team2: 'Nate/Matthew', score1: 0, score2: 0, status: 'upcoming' },
  { id: '11', team1: 'NarcChuckBerk', team2: 'Jaisal/Nico', score1: 0, score2: 0, status: 'upcoming' },
  { id: '12', team1: 'Ryan/Domingo', team2: 'Kishan/Leo', score1: 0, score2: 0, status: 'upcoming' },
  { id: '13', team1: 'Zach/David', team2: 'Dominic/Pratham', score1: 0, score2: 0, status: 'upcoming' },
  { id: '14', team1: 'BMa/Bola', team2: 'Titty/Saahil', score1: 0, score2: 0, status: 'upcoming' },
  { id: '15', team1: 'Max/Stadt', team2: 'Trussler/Gomez', score1: 0, score2: 0, status: 'upcoming' },
  { id: '16', team1: 'Pashby/Cox', team2: 'Lanier/Stein', score1: 0, score2: 0, status: 'upcoming' },
];

const week2Matchups: WeekMatchup[] = [
  { id: '1', team1: 'Somolly Zukerman', team2: 'Austin/Fran', score1: 0, score2: 0, status: 'upcoming' },
  { id: '2', team1: 'Hart/Ape', team2: 'Roth/Fardon', score1: 0, score2: 0, status: 'upcoming' },
  { id: '3', team1: 'Saif/Stevo', team2: 'Niklas/Rohin', score1: 0, score2: 0, status: 'upcoming' },
  { id: '4', team1: 'Adi/Bena', team2: 'Londono/Devan', score1: 0, score2: 0, status: 'upcoming' },
  { id: '5', team1: "Bl'cracka", team2: 'Saul/Klineman', score1: 0, score2: 0, status: 'upcoming' },
  { id: '6', team1: 'Stiefel/Sheward', team2: 'Beckett/Sean', score1: 0, score2: 0, status: 'upcoming' },
  { id: '7', team1: 'Will/Lesinski', team2: 'Isaac/Hamlin', score1: 0, score2: 0, status: 'upcoming' },
  { id: '8', team1: 'Meretsky/Arizpe', team2: 'Truman/Jeb', score1: 0, score2: 0, status: 'upcoming' },
  { id: '9', team1: 'Jews', team2: 'Nate/Matthew', score1: 0, score2: 0, status: 'upcoming' },
  { id: '10', team1: 'Harrison/Ellis', team2: 'Tal/Hakan', score1: 0, score2: 0, status: 'upcoming' },
  { id: '11', team1: 'NarcChuckBerk', team2: 'Kishan/Leo', score1: 0, score2: 0, status: 'upcoming' },
  { id: '12', team1: 'Ryan/Domingo', team2: 'Jaisal/Nico', score1: 0, score2: 0, status: 'upcoming' },
  { id: '13', team1: 'Zach/David', team2: 'Titty/Saahil', score1: 0, score2: 0, status: 'upcoming' },
  { id: '14', team1: 'BMa/Bola', team2: 'Dominic/Pratham', score1: 0, score2: 0, status: 'upcoming' },
  { id: '15', team1: 'Max/Stadt', team2: 'Pashby/Cox', score1: 0, score2: 0, status: 'upcoming' },
  { id: '16', team1: 'Trussler/Gomez', team2: 'Lanier/Stein', score1: 0, score2: 0, status: 'upcoming' },
];

const week3Matchups: WeekMatchup[] = [
  { id: '1', team1: 'Somolly Zukerman', team2: 'Jart/Ape', score1: 0, score2: 0, status: 'upcoming' },
  { id: '2', team1: 'Austin/Fran', team2: 'Roth/Fardon', score1: 0, score2: 0, status: 'upcoming' },
  { id: '3', team1: 'Saif/Stevo', team2: 'Adi/Bena', score1: 0, score2: 0, status: 'upcoming' },
  { id: '4', team1: 'Londono/Devan', team2: 'Niklas/Rohin', score1: 0, score2: 0, status: 'upcoming' },
  { id: '5', team1: "Bl'cracka", team2: 'Beckett/Sean', score1: 0, score2: 0, status: 'upcoming' },
  { id: '6', team1: 'Saul/Klineman', team2: 'Stiefel/Sheward', score1: 0, score2: 0, status: 'upcoming' },
  { id: '7', team1: 'Will/Lesinski', team2: 'Truman/Jeb', score1: 0, score2: 0, status: 'upcoming' },
  { id: '8', team1: 'Isaac/Hamlin', team2: 'Meretsky/Arizpe', score1: 0, score2: 0, status: 'upcoming' },
  { id: '9', team1: 'Jews', team2: 'Tal/Hakan', score1: 0, score2: 0, status: 'upcoming' },
  { id: '10', team1: 'Harrison/Ellis', team2: 'Nate/Matthew', score1: 0, score2: 0, status: 'upcoming' },
  { id: '11', team1: 'NarcChuckBerk', team2: 'Ryan/Domingo', score1: 0, score2: 0, status: 'upcoming' },
  { id: '12', team1: 'Kishan/Leo', team2: 'Jaisal/Nico', score1: 0, score2: 0, status: 'upcoming' },
  { id: '13', team1: 'Zach/David', team2: 'BMa/Bola', score1: 0, score2: 0, status: 'upcoming' },
  { id: '14', team1: 'Titty/Saahil', team2: 'Dominic/Pratham', score1: 0, score2: 0, status: 'upcoming' },
  { id: '15', team1: 'Max/Stadt', team2: 'Lanier/Stein', score1: 0, score2: 0, status: 'upcoming' },
  { id: '16', team1: 'Trussler/Gomez', team2: 'Pashby/Cox', score1: 0, score2: 0, status: 'upcoming' },
];

const getInitialMatchups = (week: number): WeekMatchup[] => {
  if (week === 1) return week1Matchups;
  if (week === 2) return week2Matchups;
  return week3Matchups;
};
interface MatchupCardProps {
  matchup: WeekMatchup;
  onUpdate: (id: string, updates: Partial<WeekMatchup>) => void;
  isCommissioner: boolean;
  index: number;
}

function MatchupCard({ matchup, onUpdate, isCommissioner, index }: MatchupCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editScore1, setEditScore1] = useState(matchup.score1.toString());
  const [editScore2, setEditScore2] = useState(matchup.score2.toString());
  const [editStatus, setEditStatus] = useState(matchup.status);
  const [editTime, setEditTime] = useState(matchup.time || '');
  const [editLocation, setEditLocation] = useState(matchup.location || '');

  const isLive = matchup.status === 'live';
  const isFinal = matchup.status === 'final';
  const isUpcoming = matchup.status === 'upcoming';

  const team1Winning = matchup.score1 > matchup.score2;
  const team2Winning = matchup.score2 > matchup.score1;

  const handleSave = () => {
    onUpdate(matchup.id, {
      score1: parseInt(editScore1) || 0,
      score2: parseInt(editScore2) || 0,
      status: editStatus,
      time: editTime || undefined,
      location: editLocation || undefined,
    });
    setIsEditing(false);
  };

  const handleEdit = () => {
    setEditScore1(matchup.score1.toString());
    setEditScore2(matchup.score2.toString());
    setEditStatus(matchup.status);
    setEditTime(matchup.time || '');
    setEditLocation(matchup.location || '');
    setIsEditing(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ y: -4, boxShadow: '0 10px 40px -10px hsl(267 52% 34% / 0.3)' }}
      className={cn(
        'glass rounded-xl p-5 transition-all duration-300',
        isLive && 'border-live/50 glow-primary'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">Match {matchup.id}</span>
          {(matchup.time || matchup.location) && (
            <span className="text-xs text-muted-foreground/70">
              {matchup.time}{matchup.time && matchup.location ? ' - ' : ''}{matchup.location}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isLive && (
            <motion.div
              className="flex items-center gap-1.5"
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Circle className="w-2 h-2 fill-live text-live" />
              <span className="text-xs font-bold text-live">LIVE</span>
            </motion.div>
          )}
          {isFinal && (
            <span className="text-xs font-medium text-muted-foreground">FINAL</span>
          )}
          {isUpcoming && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/30">
              Pending
            </span>
          )}
          {isCommissioner && (
            <Button variant="ghost" size="icon" className="h-6 w-6 ml-1" onClick={handleEdit}>
              <Pencil className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>
      {/* Matchup Display */}
      {isUpcoming && !isEditing ? (
        <div className="text-center py-3">
          <span className="font-medium">{matchup.team1}</span>
          <span className="mx-3 text-muted-foreground">vs</span>
          <span className="font-medium">{matchup.team2}</span>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Team 1 */}
          <div className={cn(
            'flex items-center justify-between p-3 rounded-lg transition-colors',
            isFinal && team1Winning && 'bg-success/10 border border-success/30'
          )}>
            <span className={cn(
              'font-medium text-sm',
              isFinal && team1Winning && 'text-success'
            )}>
              {matchup.team1}
            </span>
            {isEditing ? (
              <Input
                type="number"
                min="0"
                max="2"
                value={editScore1}
                onChange={(e) => setEditScore1(e.target.value)}
                className="w-14 h-7 text-center text-sm"
              />
            ) : (
              <span className={cn(
                'text-xl font-bold tabular-nums',
                isFinal && team1Winning && 'text-success',
                isLive && 'animate-pulse-glow'
              )}>
                {matchup.score1}
              </span>
            )}
          </div>

          {/* VS Divider */}
          <div className="flex items-center justify-center">
            <div className="flex-1 h-px bg-border/50" />
            <span className="px-3 text-xs font-bold text-muted-foreground">
              {isLive ? 'SERIES' : isFinal ? 'FINAL' : 'VS'}
            </span>
            <div className="flex-1 h-px bg-border/50" />
          </div>

          {/* Team 2 */}
          <div className={cn(
            'flex items-center justify-between p-3 rounded-lg transition-colors',
            isFinal && team2Winning && 'bg-success/10 border border-success/30'
          )}>
            <span className={cn(
              'font-medium text-sm',
              isFinal && team2Winning && 'text-success'
            )}>
              {matchup.team2}
            </span>
            {isEditing ? (
              <Input
                type="number"
                min="0"
                max="2"
                value={editScore2}
                onChange={(e) => setEditScore2(e.target.value)}
                className="w-14 h-7 text-center text-sm"
              />
            ) : (
              <span className={cn(
                'text-xl font-bold tabular-nums',
                isFinal && team2Winning && 'text-success',
                isLive && 'animate-pulse-glow'
              )}>
                {matchup.score2}
              </span>
            )}
          </div>
        </div>
      )}
      {/* Editing Controls */}
      {isEditing && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="text"
              placeholder="Time (e.g. 7:00 PM)"
              value={editTime}
              onChange={(e) => setEditTime(e.target.value)}
              className="h-8 text-sm"
            />
            <Input
              type="text"
              placeholder="Location"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              className="h-8 text-sm"
            />
          </div>
          <Select value={editStatus} onValueChange={(v) => setEditStatus(v as 'upcoming' | 'live' | 'final')}>
            <SelectTrigger className="w-full h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="upcoming">Pending</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="final">Final</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave} className="flex-1 h-8 text-sm">Save</Button>
            <Button size="sm" variant="outline" onClick={() => setIsEditing(false)} className="flex-1 h-8 text-sm">Cancel</Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function ThisWeek() {
  const { isCommissioner } = useDPL();
  const [matchups, setMatchups] = useState<WeekMatchup[]>(week3Matchups);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState(3); // Default to Week 3

  // Load matchups from Supabase based on selected week
  useEffect(() => {
    const loadMatchups = async () => {
      setIsLoaded(false);
      const weekStorageId = getWeekStorageId(selectedWeek);

      try {
        // First, try to load from week-specific storage
        const { data } = await supabase
          .from('promos')
          .select('description')
          .eq('id', weekStorageId)
          .single();

        const weekMatchups = getInitialMatchups(selectedWeek);
        if (data?.description) {
          const saved = JSON.parse(data.description) as WeekMatchup[];
          const merged = weekMatchups.map(initial => {
            const saved_matchup = saved.find(s => s.id === initial.id);
            return saved_matchup ? { ...initial, ...saved_matchup } : initial;
          });
          setMatchups(merged);
        } else {
          // For Week 1, try to migrate from legacy storage if no week-specific data exists
          if (selectedWeek === 1) {
            const { data: legacyData } = await supabase
              .from('promos')
              .select('description')
              .eq('id', SYSTEM_THIS_WEEK_ID)
              .single();

            if (legacyData?.description) {
              const saved = JSON.parse(legacyData.description) as WeekMatchup[];
              const merged = weekMatchups.map(initial => {
                const saved_matchup = saved.find(s => s.id === initial.id);
                return saved_matchup ? { ...initial, ...saved_matchup } : initial;
              });
              setMatchups(merged);
              // Migrate to new storage key
              await saveMatchupsToWeek(merged, 1);
            } else {
              setMatchups(weekMatchups);
            }
          } else {
            // No data for this week yet, use initial matchups
            setMatchups(weekMatchups);
          }
        }
      } catch (e) {
        // For Week 1, try legacy storage as fallback
        const weekMatchups = getInitialMatchups(selectedWeek);
        if (selectedWeek === 1) {
          try {
            const { data: legacyData } = await supabase
              .from('promos')
              .select('description')
              .eq('id', SYSTEM_THIS_WEEK_ID)
              .single();

            if (legacyData?.description) {
              const saved = JSON.parse(legacyData.description) as WeekMatchup[];
              const merged = weekMatchups.map(initial => {
                const saved_matchup = saved.find(s => s.id === initial.id);
                return saved_matchup ? { ...initial, ...saved_matchup } : initial;
              });
              setMatchups(merged);
              // Migrate to new storage key
              await saveMatchupsToWeek(merged, 1);
            } else {
              setMatchups(weekMatchups);
            }
          } catch {
            setMatchups(weekMatchups);
          }
        } else {
          setMatchups(weekMatchups);
        }
      }
      setIsLoaded(true);
    };
    loadMatchups();
  }, [selectedWeek]);

  // Save matchups to Supabase for a specific week
  const saveMatchupsToWeek = async (data: WeekMatchup[], week: number) => {
    try {
      await supabase
        .from('promos')
        .upsert({
          id: getWeekStorageId(week),
          title: 'SYSTEM_CONFIG',
          description: JSON.stringify(data),
          active: false,
        });
    } catch (e) {
      console.error('Failed to save matchups:', e);
    }
  };

  // Save matchups to the currently selected week
  const saveMatchups = async (data: WeekMatchup[]) => {
    await saveMatchupsToWeek(data, selectedWeek);
  };

  const handleUpdateMatchup = (id: string, updates: Partial<WeekMatchup>) => {
    const updated = matchups.map(m => m.id === id ? { ...m, ...updates } : m);
    setMatchups(updated);
    saveMatchups(updated);
  };

  const liveCount = matchups.filter(m => m.status === 'live').length;
  const finalCount = matchups.filter(m => m.status === 'final').length;
  const upcomingCount = matchups.filter(m => m.status === 'upcoming').length;

  return (
    <div className="min-h-screen pt-24 pb-12">
      <AnimatedBackground />

      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="text-gradient">Week {selectedWeek}</span>
          </h1>

          {/* Week Selector */}
          <div className="flex gap-2 mb-4">
            <Button
              variant={selectedWeek === 1 ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedWeek(1)}
            >
              Week 1
            </Button>
            <Button
              variant={selectedWeek === 2 ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedWeek(2)}
            >
              Week 2
            </Button>
            <Button
              variant={selectedWeek === 3 ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedWeek(3)}
            >
              Week 3
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{weekDateRanges[selectedWeek]}</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="px-2 py-0.5 rounded-full bg-gold/20 text-gold">{upcomingCount} Pending</span>
              {liveCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-live/20 text-live">{liveCount} Live</span>
              )}
              {finalCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-muted/20 text-muted-foreground">{finalCount} Final</span>
              )}
            </div>
          </div>
          {isCommissioner && (
            <p className="mt-3 text-sm text-primary">Commissioner mode: Click the pencil icon to edit matchups</p>
          )}
        </motion.div>
        {/* Matchups Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {matchups.map((matchup, index) => (
            <MatchupCard
              key={matchup.id}
              matchup={matchup}
              onUpdate={handleUpdateMatchup}
              isCommissioner={isCommissioner}
              index={index}
            />
          ))}
        </motion.div>

        {/* Footer info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center text-muted-foreground text-sm"
        >
          <p>16 matchups - Best of 3 series format</p>
        </motion.div>
      </div>
    </div>
  );
}
