import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import { getTeamName } from '@/lib/types';
import MatchupCard from '@/components/MatchupCard';
import AnimatedBackground from '@/components/AnimatedBackground';
import EditableTeamName from '@/components/EditableTeamName';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Calendar, Circle, Pencil, ChevronRight, Archive, Settings, Check, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ThisWeek() {
  const { 
    matchups, teams, currentWeek, weekDateRange, isPlayoffs, weekArchive,
    isCommissioner, addMatchup, getTeamById, updateTeam, 
    setCurrentWeek, setWeekDateRange, advanceWeek, getGroupNames
  } = useDPL();
  
  const groupNames = getGroupNames();
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [viewingWeek, setViewingWeek] = useState<number | null>(null);
  const [isEditingDateRange, setIsEditingDateRange] = useState(false);
  const [editDateRange, setEditDateRange] = useState(weekDateRange);
  const [editingTeam, setEditingTeam] = useState<{ id: string; field: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [savedIndicator, setSavedIndicator] = useState<string | null>(null);
  const [isWeekManagementOpen, setIsWeekManagementOpen] = useState(false);

  const [newMatchup, setNewMatchup] = useState({
    team1Id: '',
    team2Id: '',
    date: '',
    time: '',
    group: '',
  });

  // Get matchups based on viewing mode
  const displayWeek = viewingWeek ?? currentWeek;
  const isViewingArchive = viewingWeek !== null && weekArchive[viewingWeek];
  
  const weekMatchups = isViewingArchive 
    ? weekArchive[viewingWeek!].matchups 
    : matchups.filter(m => m.week === currentWeek);
  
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

  const showSaved = (id: string) => {
    setSavedIndicator(id);
    setTimeout(() => setSavedIndicator(null), 1500);
  };

  const handleSaveDateRange = () => {
    setWeekDateRange(editDateRange);
    setIsEditingDateRange(false);
    showSaved('dateRange');
  };

  const handleSaveTeamField = (teamId: string, field: string) => {
    const value = parseInt(editValue) || 0;
    updateTeam(teamId, { [field]: value });
    setEditingTeam(null);
    showSaved(`team-${teamId}-${field}`);
  };

  const startEditTeam = (id: string, field: string, currentValue: number) => {
    setEditingTeam({ id, field });
    setEditValue(currentValue.toString());
  };

  // Group standings
  const groupStandings = groupNames.map(group => {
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

  const archivedWeeks = Object.keys(weekArchive).map(Number).sort();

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
              <div className="flex items-center gap-3">
                <h1 className="text-4xl md:text-5xl font-bold">
                  <span className="text-gradient">
                    {isPlayoffs ? 'Playoffs' : `Week ${displayWeek}`}
                  </span>
                </h1>
                {isViewingArchive && (
                  <span className="px-2 py-1 rounded bg-muted text-muted-foreground text-sm">Archived</span>
                )}
                {!isPlayoffs && (
                  <span className="text-sm text-muted-foreground">
                    Week {currentWeek} of 3
                  </span>
                )}
              </div>
              
              {/* Date Range - Editable */}
              <div className="mt-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                {isCommissioner && isEditingDateRange && !isViewingArchive ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={editDateRange}
                      onChange={(e) => setEditDateRange(e.target.value)}
                      className="w-48 h-8"
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveDateRange()}
                      autoFocus
                    />
                    <Button size="sm" className="h-8" onClick={handleSaveDateRange}>Save</Button>
                    <Button size="sm" variant="outline" className="h-8" onClick={() => setIsEditingDateRange(false)}>Cancel</Button>
                  </div>
                ) : (
                  <span 
                    className={cn(
                      "text-muted-foreground",
                      isCommissioner && !isViewingArchive && "cursor-pointer hover:text-foreground"
                    )}
                    onClick={() => {
                      if (isCommissioner && !isViewingArchive) {
                        setEditDateRange(weekDateRange);
                        setIsEditingDateRange(true);
                      }
                    }}
                  >
                    {isViewingArchive ? weekArchive[viewingWeek!].dateRange : weekDateRange}
                    {isCommissioner && !isViewingArchive && <Pencil className="w-3 h-3 inline ml-1 opacity-50" />}
                    {savedIndicator === 'dateRange' && <Check className="w-4 h-4 inline ml-1 text-success" />}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* View Archive */}
              {archivedWeeks.length > 0 && (
                <Select 
                  value={viewingWeek?.toString() || 'current'} 
                  onValueChange={(v) => setViewingWeek(v === 'current' ? null : parseInt(v))}
                >
                  <SelectTrigger className="w-40 glass">
                    <Archive className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="View Week" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">Current Week</SelectItem>
                    {archivedWeeks.map(w => (
                      <SelectItem key={w} value={w.toString()}>Week {w} (Archived)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {/* Filters */}
              <Select value={filterGroup} onValueChange={setFilterGroup}>
                <SelectTrigger className="w-32 glass">
                  <SelectValue placeholder="Group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Groups</SelectItem>
                  {groupNames.map(g => (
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

              {isCommissioner && !isViewingArchive && (
                <>
                  {/* Week Management */}
                  <Dialog open={isWeekManagementOpen} onOpenChange={setIsWeekManagementOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <Settings className="w-4 h-4" />
                        Week Management
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-strong">
                      <DialogHeader>
                        <DialogTitle>Week Management</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6">
                        {/* Current Week Selector */}
                        <div className="space-y-2">
                          <Label>Current Week</Label>
                          <Select 
                            value={isPlayoffs ? 'playoffs' : currentWeek.toString()} 
                            onValueChange={(v) => {
                              if (v === 'playoffs') {
                                // Handle playoffs
                              } else {
                                setCurrentWeek(parseInt(v));
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Week 1</SelectItem>
                              <SelectItem value="2">Week 2</SelectItem>
                              <SelectItem value="3">Week 3</SelectItem>
                              <SelectItem value="playoffs">Playoffs</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Advance Week */}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button className="w-full gradient-primary gap-2">
                              <ChevronRight className="w-4 h-4" />
                              Advance to {currentWeek >= 3 ? 'Playoffs' : `Week ${currentWeek + 1}`}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Advance Week?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will archive Week {currentWeek}'s results and advance to {currentWeek >= 3 ? 'Playoffs' : `Week ${currentWeek + 1}`}. 
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => {
                                advanceWeek();
                                setIsWeekManagementOpen(false);
                              }}>
                                Advance Week
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {/* Add Matchup */}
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
                              {groupNames.map(g => (
                                <SelectItem key={g} value={g}>Group {g}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button onClick={handleAddMatchup} className="w-full gradient-primary">Add Matchup</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </>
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
                <MatchupCard key={m.id} matchupId={m.id} isArchived={!!isViewingArchive} />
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
                <MatchupCard key={m.id} matchupId={m.id} isArchived={!!isViewingArchive} />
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
                <MatchupCard key={m.id} matchupId={m.id} isArchived={!!isViewingArchive} />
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
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Group Standings</h2>
            {isCommissioner && !isViewingArchive && (
              <span className="text-xs text-muted-foreground">Click records to edit</span>
            )}
          </div>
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
                        'flex items-center justify-between p-2 rounded-lg text-sm group',
                        idx < 2 && 'bg-success/10 border border-success/20'
                      )}
                    >
                      <span className="truncate font-medium flex-1"><EditableTeamName team={team} showEditIcon={false} /></span>
                      <div className="flex flex-col items-end ml-2">
                        {/* Match Record */}
                        {isCommissioner && !isViewingArchive && editingTeam?.id === team.id && (editingTeam?.field === 'wins' || editingTeam?.field === 'losses') ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-12 h-6 text-xs text-center p-1"
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveTeamField(team.id, editingTeam.field)}
                              autoFocus
                            />
                            <Button size="sm" className="h-6 px-2 text-xs" onClick={() => handleSaveTeamField(team.id, editingTeam.field)}>✓</Button>
                          </div>
                        ) : (
                          <span 
                            className={cn(
                              "font-bold",
                              isCommissioner && !isViewingArchive && "cursor-pointer hover:text-primary"
                            )}
                            onClick={() => isCommissioner && !isViewingArchive && startEditTeam(team.id, 'wins', team.wins)}
                          >
                            {team.wins}-{team.losses}
                            {savedIndicator === `team-${team.id}-wins` && <Check className="w-3 h-3 inline ml-1 text-success" />}
                          </span>
                        )}
                        {/* Game Record */}
                        {isCommissioner && !isViewingArchive && editingTeam?.id === team.id && (editingTeam?.field === 'gamesWon' || editingTeam?.field === 'gamesLost') ? (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-12 h-5 text-xs text-center p-1"
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveTeamField(team.id, editingTeam.field)}
                              autoFocus
                            />
                            <Button size="sm" className="h-5 px-2 text-xs" onClick={() => handleSaveTeamField(team.id, editingTeam.field)}>✓</Button>
                          </div>
                        ) : (
                          <span 
                            className={cn(
                              "text-xs text-muted-foreground",
                              isCommissioner && !isViewingArchive && "cursor-pointer hover:text-primary"
                            )}
                            onClick={() => isCommissioner && !isViewingArchive && startEditTeam(team.id, 'gamesWon', team.gamesWon || 0)}
                          >
                            ({team.gamesWon || 0}-{team.gamesLost || 0})
                            {savedIndicator === `team-${team.id}-gamesWon` && <Check className="w-3 h-3 inline ml-1 text-success" />}
                          </span>
                        )}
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
