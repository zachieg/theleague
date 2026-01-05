import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import { getTeamName } from '@/lib/types';
import MatchupCard from '@/components/MatchupCard';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Calendar, Circle } from 'lucide-react';
import { groups } from '@/lib/data';
import { cn } from '@/lib/utils';

export default function ThisWeek() {
  const { matchups, teams, currentWeek, isCommissioner, addMatchup, getTeamById } = useDPL();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [newMatchup, setNewMatchup] = useState({
    team1Id: '',
    team2Id: '',
    date: '',
    time: '',
    group: '',
  });

  const weekMatchups = matchups.filter(m => m.week === currentWeek);
  
  const filteredMatchups = weekMatchups.filter(m => {
    if (filterGroup !== 'all' && m.group !== filterGroup) return false;
    if (filterStatus !== 'all' && m.status !== filterStatus) return false;
    return true;
  });

  const liveMatchups = filteredMatchups.filter(m => m.status === 'live');
  const upcomingMatchups = filteredMatchups.filter(m => m.status === 'upcoming');
  const finalMatchups = filteredMatchups.filter(m => m.status === 'final');

  const handleAddMatchup = () => {
    if (newMatchup.team1Id && newMatchup.team2Id && newMatchup.date) {
      addMatchup({
        ...newMatchup,
        score1: 0,
        score2: 0,
        gamesWon1: 0,
        gamesWon2: 0,
        status: 'upcoming',
        week: currentWeek,
      });
      setNewMatchup({ team1Id: '', team2Id: '', date: '', time: '', group: '' });
      setIsAddOpen(false);
    }
  };

  // Group standings
  const groupStandings = groups.map(group => {
    const groupTeams = teams
      .filter(t => t.group === group)
      .sort((a, b) => {
        const winDiffA = a.wins - a.losses;
        const winDiffB = b.wins - b.losses;
        if (winDiffB !== winDiffA) return winDiffB - winDiffA;
        return b.wins - a.wins;
      });
    return { group, teams: groupTeams };
  });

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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold">
                <span className="text-gradient">Week {currentWeek}</span>
              </h1>
              <p className="text-muted-foreground mt-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                January 5-12, 2026
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Filters */}
              <Select value={filterGroup} onValueChange={setFilterGroup}>
                <SelectTrigger className="w-32 glass">
                  <SelectValue placeholder="Group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Groups</SelectItem>
                  {groups.map(g => (
                    <SelectItem key={g} value={g}>Group {g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32 glass">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="final">Final</SelectItem>
                </SelectContent>
              </Select>

              {isCommissioner && (
                <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                  <DialogTrigger asChild>
                    <Button className="gradient-primary">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Matchup
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="glass-strong">
                    <DialogHeader>
                      <DialogTitle>Add New Matchup</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Team 1</Label>
                          <Select value={newMatchup.team1Id} onValueChange={v => setNewMatchup(p => ({ ...p, team1Id: v }))}>
                            <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                            <SelectContent>
                              {teams.map(t => (
                                <SelectItem key={t.id} value={t.id}>{getTeamName(t)}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Team 2</Label>
                          <Select value={newMatchup.team2Id} onValueChange={v => setNewMatchup(p => ({ ...p, team2Id: v }))}>
                            <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
                            <SelectContent>
                              {teams.map(t => (
                                <SelectItem key={t.id} value={t.id}>{getTeamName(t)}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Input type="date" value={newMatchup.date} onChange={e => setNewMatchup(p => ({ ...p, date: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <Label>Time</Label>
                          <Input placeholder="7:00 PM" value={newMatchup.time} onChange={e => setNewMatchup(p => ({ ...p, time: e.target.value }))} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Group</Label>
                        <Select value={newMatchup.group} onValueChange={v => setNewMatchup(p => ({ ...p, group: v }))}>
                          <SelectTrigger><SelectValue placeholder="Select group" /></SelectTrigger>
                          <SelectContent>
                            {groups.map(g => (
                              <SelectItem key={g} value={g}>Group {g}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={handleAddMatchup} className="w-full gradient-primary">Add Matchup</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        </motion.div>

        {/* Live Games */}
        {liveMatchups.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <div className="flex items-center gap-2 mb-6">
              <Circle className="w-3 h-3 fill-live text-live animate-pulse" />
              <h2 className="text-2xl font-bold">Live Now</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveMatchups.map(m => (
                <MatchupCard key={m.id} matchupId={m.id} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Upcoming Games */}
        {upcomingMatchups.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold mb-6">Upcoming</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingMatchups.map(m => (
                <MatchupCard key={m.id} matchupId={m.id} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Final Games */}
        {finalMatchups.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold mb-6">Results</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {finalMatchups.map(m => (
                <MatchupCard key={m.id} matchupId={m.id} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Group Standings */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold mb-6">Group Standings</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {groupStandings.map(({ group, teams: groupTeams }) => (
              <motion.div
                key={group}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-xl p-4"
              >
                <h3 className="text-lg font-bold mb-3 text-center">
                  <span className="px-3 py-1 rounded-full bg-primary/20">Group {group}</span>
                </h3>
                <div className="space-y-2">
                  {groupTeams.map((team, idx) => (
                    <div
                      key={team.id}
                      className={cn(
                        'flex items-center justify-between p-2 rounded-lg text-sm',
                        idx < 2 && 'bg-success/10 border border-success/20'
                      )}
                    >
                      <span className="truncate font-medium">{getTeamName(team)}</span>
                      <div className="flex flex-col items-end ml-2">
                        <span className="font-bold">{team.wins}-{team.losses}</span>
                        <span className="text-xs text-muted-foreground">({team.gamesWon || 0}-{team.gamesLost || 0})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
