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
import { AlertCircle, Plus, Pencil, Trash2, Sparkles, TrendingUp, Check, X, GripVertical, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { supabase } from '@/integrations/supabase/client';

// System config IDs for storing JSON in promos table
const SYSTEM_FUTURES_ID = '__SYSTEM_FUTURES__';
const SYSTEM_WEEKLY_LINES_ID = '__SYSTEM_WEEKLY_LINES__';
const BOOK_ANNOUNCEMENT_KEY = 'dpl_book_announcement';

interface WeeklyLineEntry {
  id: string;
  team1: string;
  team2: string;
  team1Odds: string;
  team2Odds: string;
  hidden?: boolean;
  week: number;
}

const DEFAULT_WEEKLY_LINES: WeeklyLineEntry[] = [
  { id: '1', team1: 'Somolly Zukerman', team2: 'Roth/Fardon', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '2', team1: 'Hart/Ape', team2: 'Austin/Fran', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '3', team1: 'Saif/Stevo', team2: 'Londono/Devan', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '4', team1: 'Adi/Bena', team2: 'Niklas/Rohin', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '5', team1: "Bl'cracka", team2: 'Stiefel/Sheward', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '6', team1: 'Saul/Klineman', team2: 'Beckett/Sean', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '7', team1: 'Will/Lesinski', team2: 'Meretsky/Arizpe', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '8', team1: 'Isaac/Hamlin', team2: 'Truman/Jeb', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '9', team1: 'Jews', team2: 'Harrison/Ellis', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '10', team1: 'Tal/Hakan', team2: 'Nate/Matthew', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '11', team1: 'NarcChuckBerk', team2: 'Jaisal/Nico', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '12', team1: 'Ryan/Domingo', team2: 'Kishan/Leo', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '13', team1: 'Zach/David', team2: 'Dominic/Pratham', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '14', team1: 'BMa/Bola', team2: 'Titty/Saahil', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '15', team1: 'Max/Stadt', team2: 'Trussler/Gomez', team1Odds: '', team2Odds: '', week: 1, hidden: false },
  { id: '16', team1: 'Pashby/Cox', team2: 'Lanier/Stein', team1Odds: '', team2Odds: '', week: 1, hidden: false },
];

interface FuturesEntry {
  id: string;
  team: string;
  odds: number;
}

// Default futures data - separate from power rankings
const DEFAULT_FUTURES_DATA: FuturesEntry[] = [
  { id: '1', team: "Gayer / Kamenetz D", odds: -125 },
  { id: '2', team: "Tateosian / Zoller", odds: 140 },
  { id: '3', team: "Laitinen / Lesinski", odds: 145 },
  { id: '4', team: "Harkavy / Zuckerman", odds: 145 },
  { id: '5', team: "Garon / Rosenstadt", odds: 230 },
  { id: '6', team: "Hoag / Zukerman", odds: 240 },
  { id: '7', team: "Berkowitz / Lambert", odds: 250 },
  { id: '8', team: "Prabhu / Levitt", odds: 260 },
  { id: '9', team: "Teitelbaum / Chunduri", odds: 350 },
  { id: '10', team: "Khabie / Necheles", odds: 350 },
  { id: '11', team: "Kruger / Hamlin", odds: 350 },
  { id: '12', team: "Stiefel / Sheward", odds: 400 },
  { id: '13', team: "Hofmann / Kotain", odds: 450 },
  { id: '14', team: "Pashby / Cox", odds: 450 },
  { id: '15', team: "Trussler / Gomez", odds: 600 },
  { id: '16', team: "Merestsky / Arizpe", odds: 650 },
  { id: '17', team: "Londono / Harrison", odds: 700 },
  { id: '18', team: "Kulish / Kamenetz", odds: 750 },
  { id: '19', team: "Aizenberg / Mahmutogluu", odds: 800 },
  { id: '20', team: "Roth / Fardon", odds: 850 },
  { id: '21', team: "Toulouse / Contreras", odds: 850 },
  { id: '22', team: "Truman / Scipio Del Campo", odds: 850 },
  { id: '23', team: "Okada / Boccuzzi", odds: 850 },
  { id: '24', team: "Berman / Smith", odds: 900 },
  { id: '25', team: "Bryner / Pramer", odds: 900 },
  { id: '26', team: "Hartig / Jeng", odds: 1000 },
  { id: '27', team: "Lanier / Stein", odds: 1000 },
  { id: '28', team: "Kalapatapu / Bers", odds: 1200 },
  { id: '29', team: "Malhotra / Weller", odds: 1250 },
  { id: '30', team: "Ma / Eros", odds: 1450 },
  { id: '31', team: "Rosenstock / Benarroch", odds: 1750 },
  { id: '32', team: "Bazer / Klineman", odds: 1750 },
];

// Sortable row component for futures
interface SortableFuturesRowProps {
  entry: FuturesEntry;
  index: number;
  isCommissioner: boolean;
  editingFutures: { id: string; field: 'team' | 'odds' } | null;
  editValue: string;
  setEditValue: (v: string) => void;
  onStartEdit: (id: string, field: 'team' | 'odds', value: string) => void;
  onSaveEdit: (id: string, field: 'team' | 'odds') => void;
  onCancelEdit: () => void;
}

function SortableFuturesRow({
  entry, index, isCommissioner, editingFutures, editValue,
  setEditValue, onStartEdit, onSaveEdit, onCancelEdit
}: SortableFuturesRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.id, disabled: !isCommissioner });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      className={cn("hover:bg-primary/5", isDragging && "bg-primary/10")}
    >
      {isCommissioner && (
        <TableCell className="w-8 p-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground"
          >
            <GripVertical className="w-4 h-4" />
          </div>
        </TableCell>
      )}
      <TableCell className="font-mono text-muted-foreground w-12">{index + 1}</TableCell>
      <TableCell className="font-medium">
        {isCommissioner && editingFutures?.id === entry.id && editingFutures.field === 'team' ? (
          <div className="flex items-center gap-2">
            <Input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-8"
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSaveEdit(entry.id, 'team');
                if (e.key === 'Escape') onCancelEdit();
              }}
              autoFocus
            />
            <Button size="sm" className="h-8" onClick={() => onSaveEdit(entry.id, 'team')}>
              <Check className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span
            className={cn(isCommissioner && "cursor-pointer hover:text-primary")}
            onClick={() => isCommissioner && onStartEdit(entry.id, 'team', entry.team)}
          >
            {entry.team}
          </span>
        )}
      </TableCell>
      <TableCell className="text-right">
        {isCommissioner && editingFutures?.id === entry.id && editingFutures.field === 'odds' ? (
          <div className="flex items-center justify-end gap-2">
            <Input
              type="number"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="w-24 h-8 text-right"
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSaveEdit(entry.id, 'odds');
                if (e.key === 'Escape') onCancelEdit();
              }}
              autoFocus
            />
            <Button size="sm" className="h-8" onClick={() => onSaveEdit(entry.id, 'odds')}>
              <Check className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span
            className={cn(isCommissioner && "cursor-pointer hover:text-primary")}
            onClick={() => isCommissioner && onStartEdit(entry.id, 'odds', entry.odds.toString())}
          >
            <OddsDisplay odds={entry.odds} size="sm" />
          </span>
        )}
      </TableCell>
    </TableRow>
  );
}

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
  const [futuresData, setFuturesData] = useState<FuturesEntry[]>(DEFAULT_FUTURES_DATA);
  const [editingFutures, setEditingFutures] = useState<{ id: string; field: 'team' | 'odds' } | null>(null);
  const [futuresEditValue, setFuturesEditValue] = useState('');
  const [weeklyLinesData, setWeeklyLinesData] = useState<WeeklyLineEntry[]>(DEFAULT_WEEKLY_LINES);
  const [editingWeeklyLine, setEditingWeeklyLine] = useState<{ id: string; field: 'team1Odds' | 'team2Odds' } | null>(null);
  const [weeklyLineEditValue, setWeeklyLineEditValue] = useState('');
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [isAddLineOpen, setIsAddLineOpen] = useState(false);
  const [newLine, setNewLine] = useState({ team1: '', team2: '', team1Odds: '', team2Odds: '' });

  // Dnd-kit sensors for futures drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    // Load announcement from localStorage
    const saved = localStorage.getItem(BOOK_ANNOUNCEMENT_KEY);
    if (saved) setAnnouncement(saved);

    // Load futures and weekly lines from Supabase
    const loadFromSupabase = async () => {
      try {
        const { data: futuresRecord } = await supabase
          .from('promos')
          .select('description')
          .eq('id', SYSTEM_FUTURES_ID)
          .single();
        if (futuresRecord?.description) {
          setFuturesData(JSON.parse(futuresRecord.description));
        }
      } catch (e) {
        // Use defaults if not found
      }

      try {
        const { data: linesRecord } = await supabase
          .from('promos')
          .select('description')
          .eq('id', SYSTEM_WEEKLY_LINES_ID)
          .single();
        if (linesRecord?.description) {
          const loadedData = JSON.parse(linesRecord.description);
          // Migrate old data without week property
          const migratedData = loadedData.map((line: any) => ({
            ...line,
            week: line.week || 1,
          }));
          setWeeklyLinesData(migratedData);
        }
      } catch (e) {
        // Use defaults if not found
      }
    };

    loadFromSupabase();
  }, []);

  // Save weekly lines to Supabase
  const saveWeeklyLines = async (data: WeeklyLineEntry[]) => {
    setWeeklyLinesData(data);
    try {
      await supabase
        .from('promos')
        .upsert({
          id: SYSTEM_WEEKLY_LINES_ID,
          title: 'SYSTEM_CONFIG',
          description: JSON.stringify(data),
          active: false,
        });
    } catch (e) {
      console.error('Failed to save weekly lines:', e);
    }
  };

  // Handle weekly line edit
  const handleStartWeeklyLineEdit = (id: string, field: 'team1Odds' | 'team2Odds', value: string) => {
    setEditingWeeklyLine({ id, field });
    setWeeklyLineEditValue(value);
  };

  const handleSaveWeeklyLineEdit = (id: string, field: 'team1Odds' | 'team2Odds') => {
    const newData = weeklyLinesData.map(line => {
      if (line.id === id) {
        return { ...line, [field]: weeklyLineEditValue };
      }
      return line;
    });
    saveWeeklyLines(newData);
    setEditingWeeklyLine(null);
    showSaved(`weekly-${id}-${field}`);
  };

  const handleCancelWeeklyLineEdit = () => {
    setEditingWeeklyLine(null);
  };

  // Hide/unhide weekly line matchups
  const handleHideWeeklyLine = (id: string) => {
    const newData = weeklyLinesData.map(line =>
      line.id === id ? { ...line, hidden: true } : line
    );
    saveWeeklyLines(newData);
  };

  const handleUnhideWeeklyLine = (id: string) => {
    const newData = weeklyLinesData.map(line =>
      line.id === id ? { ...line, hidden: false } : line
    );
    saveWeeklyLines(newData);
  };

  const handleAddLine = () => {
    const newId = String(Math.max(...weeklyLinesData.map(l => parseInt(l.id) || 0), 0) + 1);
    const newLineEntry: WeeklyLineEntry = {
      id: newId,
      team1: newLine.team1,
      team2: newLine.team2,
      team1Odds: newLine.team1Odds,
      team2Odds: newLine.team2Odds,
      week: selectedWeek,
      hidden: false,
    };
    saveWeeklyLines([...weeklyLinesData, newLineEntry]);
    setIsAddLineOpen(false);
    setNewLine({ team1: '', team2: '', team1Odds: '', team2Odds: '' });
  };

    const visibleWeeklyLines = weeklyLinesData.filter(line => !line.hidden && line.week === selectedWeek);
  const hiddenWeeklyLines = weeklyLinesData.filter(line => line.hidden && line.week === selectedWeek);

  // Save futures to Supabase
  const saveFutures = async (data: FuturesEntry[]) => {
    setFuturesData(data);
    try {
      await supabase
        .from('promos')
        .upsert({
          id: SYSTEM_FUTURES_ID,
          title: 'SYSTEM_CONFIG',
          description: JSON.stringify(data),
          active: false,
        });
    } catch (e) {
      console.error('Failed to save futures:', e);
    }
  };

  // Handle futures drag end
  const handleFuturesDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = futuresData.findIndex(f => f.id === active.id);
      const newIndex = futuresData.findIndex(f => f.id === over.id);
      const newData = arrayMove(futuresData, oldIndex, newIndex);
      saveFutures(newData);
    }
  };

  // Handle futures edit
  const handleStartFuturesEdit = (id: string, field: 'team' | 'odds', value: string) => {
    setEditingFutures({ id, field });
    setFuturesEditValue(value);
  };

  const handleSaveFuturesEdit = (id: string, field: 'team' | 'odds') => {
    const newData = futuresData.map(f => {
      if (f.id === id) {
        if (field === 'team') {
          return { ...f, team: futuresEditValue };
        } else {
          return { ...f, odds: parseInt(futuresEditValue) || 0 };
        }
      }
      return f;
    });
    saveFutures(newData);
    setEditingFutures(null);
  };

  const handleCancelFuturesEdit = () => {
    setEditingFutures(null);
  };

  const filteredBets = bets.filter(b => {
    if (filterBetStatus === 'all') return true;
    return b.hit === filterBetStatus;
  });

  const activePromos = promos.filter(p => p.active && !p.id.startsWith('__SYSTEM_'));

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
                {isCommissioner && <span className="text-xs text-muted-foreground ml-2">(drag to reorder, click to edit)</span>}
              </div>
              <div className="overflow-x-auto">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleFuturesDragEnd}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {isCommissioner && <TableHead className="w-8"></TableHead>}
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead className="text-right">Odds</TableHead>
                      </TableRow>
                    </TableHeader>
                    <SortableContext items={futuresData.map(f => f.id)} strategy={verticalListSortingStrategy}>
                      <TableBody>
                        {futuresData.map((entry, idx) => (
                          <SortableFuturesRow
                            key={entry.id}
                            entry={entry}
                            index={idx}
                            isCommissioner={isCommissioner}
                            editingFutures={editingFutures}
                            editValue={futuresEditValue}
                            setEditValue={setFuturesEditValue}
                            onStartEdit={handleStartFuturesEdit}
                            onSaveEdit={handleSaveFuturesEdit}
                            onCancelEdit={handleCancelFuturesEdit}
                          />
                        ))}
                      </TableBody>
                    </SortableContext>
                  </Table>
                </DndContext>
              </div>
            </motion.div>
          </TabsContent>

          {/* Weekly Lines */}
          <TabsContent value="weekly">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-xl overflow-hidden"
            >
              <div className="p-4 border-b border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold">Week {selectedWeek} Lines</h2>
                  <Select value={String(selectedWeek)} onValueChange={(val) => setSelectedWeek(parseInt(val))}>
                    <SelectTrigger className="w-28 h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Week 1</SelectItem>
                      <SelectItem value="2">Week 2</SelectItem>
                      <SelectItem value="3">Week 3</SelectItem>
                    </SelectContent>
                  </Select>
                  {isCommissioner && <span className="text-xs text-muted-foreground">(click odds to edit)</span>}
                </div>
                <div className="flex items-center gap-2">
                  {isCommissioner && (
                    <Dialog open={isAddLineOpen} onOpenChange={setIsAddLineOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="h-9">
                          <Plus className="w-4 h-4 mr-1" />
                          Add Line
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Week {selectedWeek} Line</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="team1">Team 1</Label>
                            <Input
                              id="team1"
                              value={newLine.team1}
                              onChange={(e) => setNewLine({ ...newLine, team1: e.target.value })}
                              placeholder="Team 1 name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="team2">Team 2</Label>
                            <Input
                              id="team2"
                              value={newLine.team2}
                              onChange={(e) => setNewLine({ ...newLine, team2: e.target.value })}
                              placeholder="Team 2 name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="team1Odds">Team 1 Odds</Label>
                            <Input
                              id="team1Odds"
                              value={newLine.team1Odds}
                              onChange={(e) => setNewLine({ ...newLine, team1Odds: e.target.value })}
                              placeholder="e.g., -150"
                            />
                          </div>
                          <div>
                            <Label htmlFor="team2Odds">Team 2 Odds</Label>
                            <Input
                              id="team2Odds"
                              value={newLine.team2Odds}
                              onChange={(e) => setNewLine({ ...newLine, team2Odds: e.target.value })}
                              placeholder="e.g., +130"
                            />
                          </div>
                          <Button onClick={handleAddLine} className="w-full">
                            Add Line
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                  {isCommissioner && hiddenWeeklyLines.length > 0 && (
                    <Select onValueChange={(id) => handleUnhideWeeklyLine(id)}>
                      <SelectTrigger className="w-56 h-9">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          <span>Unhide ({hiddenWeeklyLines.length} hidden)</span>
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {hiddenWeeklyLines.map(line => (
                          <SelectItem key={line.id} value={line.id}>
                            {line.team1} vs {line.team2}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Team 1</TableHead>
                      <TableHead className="text-center w-24">Odds</TableHead>
                      <TableHead className="text-center w-16">vs</TableHead>
                      <TableHead className="text-center w-24">Odds</TableHead>
                      <TableHead>Team 2</TableHead>
                      {isCommissioner && <TableHead className="w-12"></TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleWeeklyLines.map((line, idx) => (
                      <TableRow key={line.id} className="hover:bg-primary/5">
                        <TableCell className="font-mono text-muted-foreground">{idx + 1}</TableCell>
                        <TableCell className="font-medium">{line.team1}</TableCell>
                        <TableCell className="text-center">
                          {isCommissioner && editingWeeklyLine?.id === line.id && editingWeeklyLine.field === 'team1Odds' ? (
                            <div className="flex items-center gap-1 justify-center">
                              <Input
                                value={weeklyLineEditValue}
                                onChange={(e) => setWeeklyLineEditValue(e.target.value)}
                                className="w-20 h-8 text-center"
                                placeholder="+100"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveWeeklyLineEdit(line.id, 'team1Odds');
                                  if (e.key === 'Escape') handleCancelWeeklyLineEdit();
                                }}
                                autoFocus
                              />
                              <Button size="sm" className="h-8 px-2" onClick={() => handleSaveWeeklyLineEdit(line.id, 'team1Odds')}>
                                <Check className="w-4 h-4" />
                              </Button>
                            </div>
                          ) : (
                            <span
                              className={cn(
                                "font-mono",
                                line.team1Odds ? (line.team1Odds.startsWith('-') ? 'text-destructive' : 'text-success') : 'text-muted-foreground',
                                isCommissioner && "cursor-pointer hover:text-primary"
                              )}
                              onClick={() => isCommissioner && handleStartWeeklyLineEdit(line.id, 'team1Odds', line.team1Odds)}
                            >
                              {line.team1Odds || '—'}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground text-xs">vs</TableCell>
                        <TableCell className="text-center">
                          {isCommissioner && editingWeeklyLine?.id === line.id && editingWeeklyLine.field === 'team2Odds' ? (
                            <div className="flex items-center gap-1 justify-center">
                              <Input
                                value={weeklyLineEditValue}
                                onChange={(e) => setWeeklyLineEditValue(e.target.value)}
                                className="w-20 h-8 text-center"
                                placeholder="+100"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveWeeklyLineEdit(line.id, 'team2Odds');
                                  if (e.key === 'Escape') handleCancelWeeklyLineEdit();
                                }}
                                autoFocus
                              />
                              <Button size="sm" className="h-8 px-2" onClick={() => handleSaveWeeklyLineEdit(line.id, 'team2Odds')}>
                                <Check className="w-4 h-4" />
                              </Button>
                            </div>
                          ) : (
                            <span
                              className={cn(
                                "font-mono",
                                line.team2Odds ? (line.team2Odds.startsWith('-') ? 'text-destructive' : 'text-success') : 'text-muted-foreground',
                                isCommissioner && "cursor-pointer hover:text-primary"
                              )}
                              onClick={() => isCommissioner && handleStartWeeklyLineEdit(line.id, 'team2Odds', line.team2Odds)}
                            >
                              {line.team2Odds || '—'}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{line.team2}</TableCell>
                        {isCommissioner && (
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => handleHideWeeklyLine(line.id)}
                              title="Hide this matchup"
                            >
                              <EyeOff className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {visibleWeeklyLines.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No visible matchups. {isCommissioner && hiddenWeeklyLines.length > 0 && "Use the dropdown above to unhide matchups."}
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
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-gold/20 to-transparent pointer-events-none" />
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
