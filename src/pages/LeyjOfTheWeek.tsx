import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Trophy, Crown, Star, Sparkles, Plus, Pencil, Trash2, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

// Confetti component
function Confetti({ isActive }: { isActive: boolean }) {
  const [confettiPieces, setConfettiPieces] = useState<Array<{ id: number; left: number; delay: number; color: string; size: number }>>([]);

  useEffect(() => {
    if (isActive) {
      const pieces = Array.from({ length: 100 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        color: ['#4E2A84', '#6E3AA4', '#B6A0D5', '#FFD700', '#FFFFFF'][Math.floor(Math.random() * 5)],
        size: Math.random() * 10 + 5,
      }));
      setConfettiPieces(pieces);

      const timeout = setTimeout(() => {
        setConfettiPieces([]);
      }, 5000);

      return () => clearTimeout(timeout);
    }
  }, [isActive]);

  return (
    <AnimatePresence>
      {confettiPieces.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{ y: -100, opacity: 1, rotate: 0 }}
          animate={{ y: '100vh', opacity: 0, rotate: 720 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 3 + Math.random() * 2, delay: piece.delay, ease: 'easeOut' }}
          style={{
            position: 'fixed',
            left: `${piece.left}%`,
            top: 0,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '0%',
            zIndex: 100,
            pointerEvents: 'none',
          }}
        />
      ))}
    </AnimatePresence>
  );
}

export default function LeyjOfTheWeek() {
  const { leyjEntries, isCommissioner, updateLeyjEntry, addLeyjEntry, deleteLeyjEntry } = useDPL();
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWinner, setEditWinner] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [newEntry, setNewEntry] = useState({ week: 2, winnerName: '', description: '' });

  // Sort by week descending
  const sortedEntries = [...leyjEntries].sort((a, b) => b.week - a.week);
  const currentWinner = sortedEntries[0];
  const pastWinners = sortedEntries.slice(1);

  // Trigger confetti on page load
  useEffect(() => {
    setShowConfetti(true);
  }, []);

  const handleEdit = useCallback((entry: typeof currentWinner) => {
    setEditingId(entry.id);
    setEditWinner(entry.winnerName);
    setEditDescription(entry.description);
  }, []);

  const handleSave = useCallback(() => {
    if (editingId) {
      updateLeyjEntry(editingId, { winnerName: editWinner, description: editDescription });
      setEditingId(null);
    }
  }, [editingId, editWinner, editDescription, updateLeyjEntry]);

  const handleAdd = useCallback(() => {
    if (newEntry.winnerName && newEntry.description) {
      addLeyjEntry({
        ...newEntry,
        date: new Date().toISOString().split('T')[0],
      });
      setNewEntry({ week: sortedEntries.length + 2, winnerName: '', description: '' });
      setIsAddOpen(false);
      setShowConfetti(true);
    }
  }, [newEntry, addLeyjEntry, sortedEntries.length]);

  return (
    <div className="min-h-screen pt-24 pb-12">
      <AnimatedBackground />
      <Confetti isActive={showConfetti} />

      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <Crown className="w-16 h-16 text-gold" />
            </motion.div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="text-gradient">Leyj of the Week</span>
          </h1>
          <p className="text-muted-foreground">There's a whole equation for this. We won't get into it.</p>
        </motion.div>

        {/* Current Winner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <div className="glass rounded-2xl p-8 md:p-12 relative overflow-hidden border-2 border-gold/30">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-gold/20 to-transparent" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-primary/20 to-transparent" />
            <div className="absolute top-4 left-4 flex gap-2">
              <Sparkles className="w-6 h-6 text-gold animate-pulse" />
              <Star className="w-5 h-5 text-gold/70" />
            </div>
            <div className="absolute top-4 right-4 flex gap-2">
              <Star className="w-5 h-5 text-gold/70" />
              <Sparkles className="w-6 h-6 text-gold animate-pulse" />
            </div>

            <div className="relative z-10 text-center">
              <p className="text-sm text-muted-foreground mb-2">Week 2 Winner</p>

              {currentWinner ? (
                editingId === currentWinner.id ? (
                  <div className="space-y-4 max-w-md mx-auto">
                    <Input
                      value={editWinner}
                      onChange={(e) => setEditWinner(e.target.value)}
                      className="text-center text-4xl font-bold"
                      placeholder="Winner name"
                    />
                    <Textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="min-h-[100px]"
                      placeholder="Description"
                    />
                    <div className="flex gap-2 justify-center">
                      <Button onClick={handleSave} className="gradient-primary">Save</Button>
                      <Button variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <motion.h2
                      className="text-5xl md:text-7xl font-bold text-gradient-gold mb-6"
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {currentWinner.winnerName}
                    </motion.h2>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                      {currentWinner.description}
                    </p>
                    {isCommissioner && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-4"
                        onClick={() => handleEdit(currentWinner)}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    )}
                  </>
                )
              ) : (
                <p className="text-2xl text-muted-foreground mt-4">TBD</p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Add New Entry - Commissioner Only */}
        {isCommissioner && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center mb-8"
          >
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button className="gradient-primary">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Winner
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-strong">
                <DialogHeader>
                  <DialogTitle>Add LEYJ of the Week</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Week</Label>
                    <Input
                      type="number"
                      value={newEntry.week}
                      onChange={(e) => setNewEntry(p => ({ ...p, week: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Winner Name</Label>
                    <Input
                      value={newEntry.winnerName}
                      onChange={(e) => setNewEntry(p => ({ ...p, winnerName: e.target.value }))}
                      placeholder="Enter winner name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newEntry.description}
                      onChange={(e) => setNewEntry(p => ({ ...p, description: e.target.value }))}
                      placeholder="Why did they win?"
                      className="min-h-[100px]"
                    />
                  </div>
                  <Button onClick={handleAdd} className="w-full gradient-primary">
                    Add Winner
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </motion.div>
        )}

        {/* Archive */}
        {pastWinners.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-bold">Hall of Legends</h2>
            </div>
            
            <div className="space-y-4">
              {pastWinners.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                  className={cn(
                    'glass rounded-xl p-6 group',
                    'hover:border-primary/50 transition-all duration-300'
                  )}
                >
                  {editingId === entry.id ? (
                    <div className="space-y-4">
                      <Input
                        value={editWinner}
                        onChange={(e) => setEditWinner(e.target.value)}
                        className="font-bold text-lg"
                      />
                      <Textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button onClick={handleSave} size="sm">Save</Button>
                        <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Week {entry.week}
                          </span>
                        </div>
                        <h3 className="text-2xl font-bold text-gradient mb-2">{entry.winnerName}</h3>
                        <p className="text-muted-foreground">{entry.description}</p>
                      </div>
                      {isCommissioner && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(entry)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteLeyjEntry(entry.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
