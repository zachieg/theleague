import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Input } from '@/components/ui/input';
import { Search, Clock, GripVertical, ChevronUp, ChevronDown, Minus, Trophy, Medal, Pencil, RotateCcw, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RankingEntry } from '@/lib/types';
import { getTeamName, getMovement } from '@/lib/types';
import EditableTeamName from '@/components/EditableTeamName';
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

interface SortableRankingCardProps {
  teamId: string;
  index: number;
}

function SortableRankingCard({ teamId, index }: SortableRankingCardProps) {
  const { rankings, getTeamById, isCommissioner, updateRanking, getSeriesScoreForTeam } = useDPL();
  const ranking = rankings.find(r => r.teamId === teamId);
  const team = getTeamById(teamId);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState('');

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: teamId, disabled: !isCommissioner });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.8 : 1,
  };

  if (!ranking || !team) return null;

  const movement = getMovement(ranking.rank, ranking.previousRank);
  const movementDiff = Math.abs(ranking.rank - ranking.previousRank);

  const isTop3 = ranking.rank <= 3;

  const getMedalColor = () => {
    if (ranking.rank === 1) return 'text-gold';
    if (ranking.rank === 2) return 'text-silver';
    if (ranking.rank === 3) return 'text-bronze';
    return '';
  };

  const handleSaveNotes = () => {
    updateRanking(teamId, { notes });
    setIsEditingNotes(false);
  };

  const handleEditNotes = () => {
    setNotes(ranking.notes);
    setIsEditingNotes(true);
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02 }}
      className={cn(
        'glass rounded-xl p-4 flex items-center gap-4 transition-all duration-300 group',
        isTop3 && 'border-gold/30',
        isDragging && 'shadow-2xl'
      )}
    >
      {/* Drag Handle - Commissioner Only */}
      {isCommissioner && (
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="w-5 h-5" />
        </div>
      )}

      {/* Rank */}
      <div className={cn(
        'w-12 h-12 flex items-center justify-center rounded-lg font-bold text-xl shrink-0',
        isTop3 ? 'gradient-primary text-white' : 'bg-card border border-border'
      )}>
        {isTop3 ? (
          <Trophy className={cn('w-6 h-6', getMedalColor())} />
        ) : (
          ranking.rank
        )}
      </div>

      {/* Team Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-lg truncate">
            <EditableTeamName team={team} />
          </h3>
          {isTop3 && <Medal className={cn('w-4 h-4 shrink-0', getMedalColor())} />}
        </div>
        {isEditingNotes ? (
          <div className="flex gap-2 mt-1">
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-7 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleSaveNotes()}
              autoFocus
            />
            <button onClick={handleSaveNotes} className="text-xs text-primary hover:underline">Save</button>
          </div>
        ) : ranking.notes ? (
          <p 
            className={cn(
              'text-sm text-muted-foreground truncate',
              isCommissioner && 'cursor-pointer hover:text-foreground'
            )}
            onClick={isCommissioner ? handleEditNotes : undefined}
          >
            {ranking.notes}
            {isCommissioner && <Pencil className="w-3 h-3 inline ml-1 opacity-0 group-hover:opacity-100" />}
          </p>
        ) : isCommissioner ? (
          <p 
            className="text-sm text-muted-foreground/50 truncate cursor-pointer hover:text-foreground"
            onClick={handleEditNotes}
          >
            <Pencil className="w-3 h-3 inline opacity-50" />
          </p>
        ) : null}
      </div>

      {/* Record */}
      <div className="text-right shrink-0">
        <p className="text-sm font-medium">{getSeriesScoreForTeam(team) || `${team.wins}-${team.losses}`}</p>
        <p className="text-xs text-muted-foreground">Record</p>
      </div>

      {/* Movement */}
      <div className={cn(
        'w-12 flex flex-col items-center justify-center shrink-0',
        movement === 'up' && 'text-success',
        movement === 'down' && 'text-destructive',
        movement === 'same' && 'text-muted-foreground'
      )}>
        {movement === 'up' && (
          <>
            <ChevronUp className="w-5 h-5" />
            <span className="text-xs font-medium">+{movementDiff}</span>
          </>
        )}
        {movement === 'down' && (
          <>
            <ChevronDown className="w-5 h-5" />
            <span className="text-xs font-medium">-{movementDiff}</span>
          </>
        )}
        {movement === 'same' && (
          <Minus className="w-5 h-5" />
        )}
      </div>
    </motion.div>
  );
}

export default function Rankings() {
  const { rankings, getTeamById, isCommissioner, reorderRankings } = useDPL();
  const [search, setSearch] = useState('');
  const [previousRankBackup, setPreviousRankBackup] = useState<Record<string, number> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedRankings = [...rankings].sort((a, b) => a.rank - b.rank);

  const filteredRankings = sortedRankings.filter(r => {
    const team = getTeamById(r.teamId);
    if (!team) return false;
    const name = getTeamName(team).toLowerCase();
    return name.includes(search.toLowerCase());
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = sortedRankings.findIndex(r => r.teamId === active.id);
      const newIndex = sortedRankings.findIndex(r => r.teamId === over.id);
      
      const newRankings = arrayMove(sortedRankings, oldIndex, newIndex).map((r, idx) => ({
        ...r,
        // Keep previousRank unchanged - it's the baseline for the season
        rank: idx + 1,
      }));
      
      reorderRankings(newRankings);
    }
  };

  const handleResetMovement = () => {
    // Backup current previousRank values before reset
    const backup: Record<string, number> = {};
    rankings.forEach(r => {
      backup[r.teamId] = r.previousRank;
    });
    setPreviousRankBackup(backup);

    // Set previousRank = rank for all teams (clears movement indicators)
    const resetRankings = rankings.map(r => ({
      ...r,
      previousRank: r.rank,
    }));
    reorderRankings(resetRankings);
  };

  const handleUndoReset = () => {
    if (!previousRankBackup) return;

    // Restore previousRank values from backup
    const restoredRankings = rankings.map(r => ({
      ...r,
      previousRank: previousRankBackup[r.teamId] ?? r.previousRank,
    }));
    reorderRankings(restoredRankings);
    setPreviousRankBackup(null);
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <AnimatedBackground />

      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="text-gradient">Power Rankings</span>
          </h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>Last updated: January 5, 2026</span>
          </div>
          {isCommissioner && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <p className="text-sm text-primary">Drag teams to reorder rankings</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetMovement}
                  className="gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Movement
                </Button>
                {previousRankBackup && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUndoReset}
                    className="gap-1"
                  >
                    <Undo2 className="w-3 h-3" />
                    Undo Reset
                  </Button>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search teams..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-12 h-12 glass text-lg"
            />
          </div>
        </motion.div>

        {/* Rankings List */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={filteredRankings.map(r => r.teamId)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-3">
                {filteredRankings.map((r, idx) => (
                  <SortableRankingCard key={r.teamId} teamId={r.teamId} index={idx} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </motion.section>

        {filteredRankings.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-muted-foreground text-lg">No teams found matching "{search}"</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
