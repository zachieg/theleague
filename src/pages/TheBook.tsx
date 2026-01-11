import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import { getTeamName, formatOdds } from '@/lib/types';
import OddsDisplay from '@/components/OddsDisplay';
import StatusBadge from '@/components/StatusBadge';
import AnimatedBackground from '@/components/AnimatedBackground';
import EditableTeamName from '@/components/EditableTeamName';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Plus, Pencil, Trash2, Sparkles, TrendingUp, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const BOOK_ANNOUNCEMENT_KEY = 'dpl_book_announcement';

export default function TheBook() {
  const { 
    teams, bets, promos, weeklyLines, matchups, 
    isCommissioner, addBet, updateBet, deleteBet,
    addPromo, updatePromo, deletePromo, getTeamById,
    updateTeam, updateWeeklyLine
  } = useDPL();

  const [isAddBetOpen, setIsAddBetOpen] = useState(false);
  const [isAddPromoOpen, setIsAddPromoOpen] = useState(false);
  const [filterBetStatus, setFilterBetStatus] = useState<string>('all');
  const [newBet, setNewBet] = useState({ bettor: '', description: '', odds: 0, stake: 0 });
  const [newPromo, setNewPromo] = useState({ title: '', description: '', odds: '' });
  const [editingOdds, setEditingOdds] = useState<{ id: string; field: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editingBet, setEditingBet] = useState<{ id: string; field: string } | null>(null);
  const [savedIndicator, setSavedIndicator] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [isEditingAnnouncement, setIsEditingAnnouncement] = useState(false);
  const [announcementDraft, setAnnouncementDraft] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(BOOK_ANNOUNCEMENT_KEY);
    if (saved) setAnnouncement(saved);
  }, []);

  const sortedTeams = [...teams].sort((a, b) => a.odds - b.odds);

  const filteredBets = bets.filter(b => {
    if (filterBetStatus === 'all') return true;
    return b.hit === filterBetStatus;
  });

  const activePromos = promos.filter(p => p.active);

  const handleAddBet = () => {
    if (newBet.bettor && newBet.description) {
      const payout = newBet.odds < 0 
        ? (newBet.stake / Math.abs(newBet.odds)) * 100 + newBet.stake
        : (newBet.stake * newBet.odds / 100) + newBet.stake;
      addBet({ ...newBet, payout, hit: 'pending' });
      setNewBet({ bettor: '', description: '', odds: 0, stake: 0 });
      setIsAddBetOpen(false);
    }
  };

  const handleAddPromo = () => {
    if (newPromo.title) {
      addPromo({ ...newPromo, active: true });
      setNewPromo({ title: '', description: '', odds: '' });
      setIsAddPromoOpen(false);
    }
  };

  const showSaved = (id: string) => {
    setSavedIndicator(id);
    setTimeout(() => setSavedIndicator(null), 1500);
  };

  const handleSaveOdds = (teamId: string) => {
    const odds = parseInt(editValue) || 0;
    updateTeam(teamId, { odds });
    setEditingOdds(null);
    showSaved(teamId);
  };

  const handleSaveWeeklyLine = (lineId: string, field: 'team1Odds' | 'team2Odds') => {
    const odds = parseInt(editValue) || 0;
    updateWeeklyLine(lineId, { [field]: odds });
    setEditingOdds(null);
    showSaved(`${lineId}-${field}`);
  };

  const handleSaveBetField = (betId: string, field: string) => {
    let value: any = editValue;
    if (field === 'odds' || field === 'stake' || field === 'payout') {
      value = parseFloat(editValue) || 0;
    }
    updateBet(betId, { [field]: value });
    setEditingBet(null);
    showSaved(`bet-${betId}-${field}`);
  };

  const startEditOdds = (id: string, field: string, currentValue: number) => {
    setEditingOdds({ id, field });
    setEditValue(currentValue.toString());
  };

  const startEditBet = (id: string, field: string, currentValue: any) => {
    setEditingBet({ id, field });
    setEditValue(currentValue.toString());
  };

  const startEditAnnouncement = () => {
    setAnnouncementDraft(announcement);
    setIsEditingAnnouncement(true);
  };

  const saveAnnouncement = () => {
    setAnnouncement(announcementDraft);
    localStorage.setItem(BOOK_ANNOUNCEMENT_KEY, announcementDraft);
    setIsEditingAnnouncement(false);
  };

  const cancelEditAnnouncement = () => {
    setAnnouncementDraft('');
    setIsEditingAnnouncement(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <AnimatedBackground />

      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gradient">The Book</span>
          </h1>

          {/* Contact Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-xl p-6 flex items-center gap-4 border-2 border-gold/30"
          >
            <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6 text-gold" />
            </div>
            <div>
              <p className="text-xl font-bold">He's the goat. Welcome back, Titty.</p>
              <p className="text-muted-foreground">Please direct all bets to Titty</p>
            </div>
          </motion.div>

          {/* Editable Announcement */}
          {(announcement || isCommissioner) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-4"
            >
              {isEditingAnnouncement ? (
                <div className="glass rounded-xl p-4 space-y-3">
                  <Textarea
                    value={announcementDraft}
                    onChange={(e) => setAnnouncementDraft(e.target.value)}
                    placeholder="Enter announcement text..."
                    className="min-h-[100px] resize-none"
                    autoFocus
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <Button size="sm" variant="ghost" onClick={cancelEditAnnouncement}>
                      <X className="w-4 h-4 mr-1" />
                      Cancel
                    </Button>
                    <Button size="sm" onClick={saveAnnouncement}>
                      <Check className="w-4 h-4 mr-1" />
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  className={cn(
                    "glass rounded-xl p-4 group relative",
                    isCommissioner && "cursor-pointer hover:bg-card/60 transition-colors"
                  )}
                  onClick={() => isCommissioner && startEditAnnouncement()}
                >
                  {announcement ? (
                    <p className="text-muted-foreground whitespace-pre-wrap">{announcement}</p>
                  ) : (
                    isCommissioner && (
                      <p className="text-muted-foreground/50 italic">Click to add an announcement...</p>
                    )
                  )}
                  {isCommissioner && (
                    <Pencil className="w-4 h-4 absolute top-4 right-4 opacity-0 group-hover:opacity-50 transition-opacity text-muted-foreground" />
                  )}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="futures" className="space-y-6">
          <TabsList className="glass w-full justify-start overflow-x-auto">
            <TabsTrigger value="futures" className="flex-1 sm:flex-none">Futures</TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1 sm:flex-none">Weekly Lines</TabsTrigger>
            <TabsTrigger value="bets" className="flex-1 sm:flex-none">Active Bets</TabsTrigger>
            <TabsTrigger value="promos" className="flex-1 sm:flex-none">Promos</TabsTrigger>
          </TabsList>

          {/* Futures */}
          <TabsContent value="futures">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-xl overflow-hidden"
            >
              <div className="p-4 border-b border-border/50 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">Championship Futures</h2>
                {isCommissioner && <span className="text-xs text-muted-foreground ml-2">(click odds to edit)</span>}
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Team</TableHead>
                      <TableHead className="text-right">Odds</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedTeams.map((team, idx) => (
                      <TableRow key={team.id} className="group hover:bg-primary/5">
                        <TableCell className="font-mono text-muted-foreground">{idx + 1}</TableCell>
                        <TableCell className="font-medium"><EditableTeamName team={team} /></TableCell>
                        <TableCell className="text-right">
                          {isCommissioner && editingOdds?.id === team.id ? (
                            <div className="flex items-center justify-end gap-2">
                              <Input
                                type="number"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="w-24 h-8 text-right"
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveOdds(team.id)}
                                autoFocus
                              />
                              <Button size="sm" className="h-8" onClick={() => handleSaveOdds(team.id)}>Save</Button>
                            </div>
                          ) : (
                            <div 
                              className={cn(
                                "inline-flex items-center gap-2",
                                isCommissioner && "cursor-pointer hover:opacity-70"
                              )}
                              onClick={() => isCommissioner && startEditOdds(team.id, 'odds', team.odds)}
                            >
                              <OddsDisplay odds={team.odds} size="sm" />
                              {savedIndicator === team.id && <Check className="w-4 h-4 text-success" />}
                              {isCommissioner && <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-50" />}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          </TabsContent>

          {/* Weekly Lines */}
          <TabsContent value="weekly">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-2 gap-4"
            >
              {weeklyLines.map(line => {
                const matchup = matchups.find(m => m.id === line.matchupId);
                if (!matchup) return null;
                const team1 = getTeamById(matchup.team1Id);
                const team2 = getTeamById(matchup.team2Id);
                if (!team1 || !team2) return null;

                return (
                  <motion.div
                    key={line.id}
                    whileHover={{ y: -4 }}
                    className="glass rounded-xl p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-muted-foreground">
                        {matchup.group ? `Group ${matchup.group}` : 'Matchup'}
                      </span>
                      <span className="text-xs text-muted-foreground">{matchup.time}</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-card/50 group">
                        <span className="font-medium"><EditableTeamName team={team1} /></span>
                        {isCommissioner && editingOdds?.id === line.id && editingOdds?.field === 'team1Odds' ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-20 h-8 text-right"
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveWeeklyLine(line.id, 'team1Odds')}
                              autoFocus
                            />
                            <Button size="sm" className="h-8" onClick={() => handleSaveWeeklyLine(line.id, 'team1Odds')}>Save</Button>
                          </div>
                        ) : (
                          <div 
                            className={cn("inline-flex items-center gap-2", isCommissioner && "cursor-pointer")}
                            onClick={() => isCommissioner && startEditOdds(line.id, 'team1Odds', line.team1Odds)}
                          >
                            <OddsDisplay odds={line.team1Odds} />
                            {savedIndicator === `${line.id}-team1Odds` && <Check className="w-4 h-4 text-success" />}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-card/50 group">
                        <span className="font-medium"><EditableTeamName team={team2} /></span>
                        {isCommissioner && editingOdds?.id === line.id && editingOdds?.field === 'team2Odds' ? (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-20 h-8 text-right"
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveWeeklyLine(line.id, 'team2Odds')}
                              autoFocus
                            />
                            <Button size="sm" className="h-8" onClick={() => handleSaveWeeklyLine(line.id, 'team2Odds')}>Save</Button>
                          </div>
                        ) : (
                          <div 
                            className={cn("inline-flex items-center gap-2", isCommissioner && "cursor-pointer")}
                            onClick={() => isCommissioner && startEditOdds(line.id, 'team2Odds', line.team2Odds)}
                          >
                            <OddsDisplay odds={line.team2Odds} />
                            {savedIndicator === `${line.id}-team2Odds` && <Check className="w-4 h-4 text-success" />}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              {weeklyLines.length === 0 && (
                <div className="col-span-2 text-center py-12 text-muted-foreground">
                  No weekly lines set yet
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* Active Bets */}
          <TabsContent value="bets">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <Select value={filterBetStatus} onValueChange={setFilterBetStatus}>
                  <SelectTrigger className="w-40 glass">
                    <SelectValue placeholder="Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Bets</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="yes">Hits</SelectItem>
                    <SelectItem value="no">Misses</SelectItem>
                  </SelectContent>
                </Select>

                {isCommissioner && (
                  <Dialog open={isAddBetOpen} onOpenChange={setIsAddBetOpen}>
                    <DialogTrigger asChild>
                      <Button className="gradient-primary">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Bet
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-strong">
                      <DialogHeader>
                        <DialogTitle>Add New Bet</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Bettor</Label>
                          <Input value={newBet.bettor} onChange={e => setNewBet(p => ({ ...p, bettor: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Input value={newBet.description} onChange={e => setNewBet(p => ({ ...p, description: e.target.value }))} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Odds</Label>
                            <Input type="number" value={newBet.odds} onChange={e => setNewBet(p => ({ ...p, odds: parseInt(e.target.value) || 0 }))} />
                          </div>
                          <div className="space-y-2">
                            <Label>Stake ($)</Label>
                            <Input type="number" value={newBet.stake} onChange={e => setNewBet(p => ({ ...p, stake: parseInt(e.target.value) || 0 }))} />
                          </div>
                        </div>
                        <Button onClick={handleAddBet} className="w-full gradient-primary">Add Bet</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              <div className="glass rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Bettor</TableHead>
                        <TableHead>Bet</TableHead>
                        <TableHead>Odds</TableHead>
                        <TableHead>Stake</TableHead>
                        <TableHead>Payout</TableHead>
                        <TableHead>Status</TableHead>
                        {isCommissioner && <TableHead></TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBets.map(bet => (
                        <TableRow key={bet.id} className="group">
                          <TableCell className="font-medium">
                            {isCommissioner && editingBet?.id === bet.id && editingBet?.field === 'bettor' ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-24 h-7"
                                  onKeyDown={(e) => e.key === 'Enter' && handleSaveBetField(bet.id, 'bettor')}
                                  autoFocus
                                />
                                <Button size="sm" className="h-7 px-2" onClick={() => handleSaveBetField(bet.id, 'bettor')}>✓</Button>
                              </div>
                            ) : (
                              <span 
                                className={cn(isCommissioner && "cursor-pointer hover:text-primary")}
                                onClick={() => isCommissioner && startEditBet(bet.id, 'bettor', bet.bettor)}
                              >
                                {bet.bettor}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            {isCommissioner && editingBet?.id === bet.id && editingBet?.field === 'description' ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-40 h-7"
                                  onKeyDown={(e) => e.key === 'Enter' && handleSaveBetField(bet.id, 'description')}
                                  autoFocus
                                />
                                <Button size="sm" className="h-7 px-2" onClick={() => handleSaveBetField(bet.id, 'description')}>✓</Button>
                              </div>
                            ) : (
                              <span 
                                className={cn("truncate block", isCommissioner && "cursor-pointer hover:text-primary")}
                                onClick={() => isCommissioner && startEditBet(bet.id, 'description', bet.description)}
                              >
                                {bet.description}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            {isCommissioner && editingBet?.id === bet.id && editingBet?.field === 'odds' ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  type="number"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-20 h-7"
                                  onKeyDown={(e) => e.key === 'Enter' && handleSaveBetField(bet.id, 'odds')}
                                  autoFocus
                                />
                                <Button size="sm" className="h-7 px-2" onClick={() => handleSaveBetField(bet.id, 'odds')}>✓</Button>
                              </div>
                            ) : (
                              <span 
                                className={cn(isCommissioner && "cursor-pointer")}
                                onClick={() => isCommissioner && startEditBet(bet.id, 'odds', bet.odds)}
                              >
                                <OddsDisplay odds={bet.odds} size="sm" />
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            {isCommissioner && editingBet?.id === bet.id && editingBet?.field === 'stake' ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  type="number"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-20 h-7"
                                  onKeyDown={(e) => e.key === 'Enter' && handleSaveBetField(bet.id, 'stake')}
                                  autoFocus
                                />
                                <Button size="sm" className="h-7 px-2" onClick={() => handleSaveBetField(bet.id, 'stake')}>✓</Button>
                              </div>
                            ) : (
                              <span 
                                className={cn("font-mono", isCommissioner && "cursor-pointer hover:text-primary")}
                                onClick={() => isCommissioner && startEditBet(bet.id, 'stake', bet.stake)}
                              >
                                ${bet.stake}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            {isCommissioner && editingBet?.id === bet.id && editingBet?.field === 'payout' ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  type="number"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-20 h-7"
                                  onKeyDown={(e) => e.key === 'Enter' && handleSaveBetField(bet.id, 'payout')}
                                  autoFocus
                                />
                                <Button size="sm" className="h-7 px-2" onClick={() => handleSaveBetField(bet.id, 'payout')}>✓</Button>
                              </div>
                            ) : (
                              <span 
                                className={cn("font-mono text-success", isCommissioner && "cursor-pointer hover:opacity-70")}
                                onClick={() => isCommissioner && startEditBet(bet.id, 'payout', bet.payout)}
                              >
                                ${bet.payout.toFixed(2)}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            {isCommissioner ? (
                              <Select value={bet.hit} onValueChange={v => updateBet(bet.id, { hit: v as 'yes' | 'no' | 'pending' })}>
                                <SelectTrigger className="w-28 h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="yes">Hit</SelectItem>
                                  <SelectItem value="no">Miss</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <StatusBadge status={bet.hit} />
                            )}
                          </TableCell>
                          {isCommissioner && (
                            <TableCell>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteBet(bet.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {filteredBets.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No bets found
                  </div>
                )}
              </div>
            </motion.div>
          </TabsContent>

          {/* Promos */}
          <TabsContent value="promos">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {isCommissioner && (
                <div className="flex justify-end">
                  <Dialog open={isAddPromoOpen} onOpenChange={setIsAddPromoOpen}>
                    <DialogTrigger asChild>
                      <Button className="gradient-primary">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Promo
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass-strong">
                      <DialogHeader>
                        <DialogTitle>Add New Promo</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input value={newPromo.title} onChange={e => setNewPromo(p => ({ ...p, title: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Input value={newPromo.description} onChange={e => setNewPromo(p => ({ ...p, description: e.target.value }))} />
                        </div>
                        <div className="space-y-2">
                          <Label>Odds (optional)</Label>
                          <Input placeholder="+500" value={newPromo.odds} onChange={e => setNewPromo(p => ({ ...p, odds: e.target.value }))} />
                        </div>
                        <Button onClick={handleAddPromo} className="w-full gradient-primary">Add Promo</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                {activePromos.map(promo => (
                  <motion.div
                    key={promo.id}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="glass rounded-xl p-6 border-2 border-gold/20 relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-gold/20 to-transparent" />
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-5 h-5 text-gold" />
                        <h3 className="text-lg font-bold">{promo.title}</h3>
                      </div>
                      {isCommissioner && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => deletePromo(promo.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-muted-foreground mb-3">{promo.description}</p>
                    {promo.odds && (
                      <span className="inline-block px-3 py-1 rounded-full bg-gold/20 text-gold font-mono text-sm">
                        {promo.odds}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
              {activePromos.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No active promos
                </div>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
