import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import { getMovement } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ChevronUp, ChevronDown, Minus, Trophy, Medal, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import EditableTeamName from '@/components/EditableTeamName';

interface TeamRankingCardProps {
  teamId: string;
  index: number;
}

export default function TeamRankingCard({ teamId, index }: TeamRankingCardProps) {
  const { rankings, getTeamById, isCommissioner, updateRanking } = useDPL();
  const ranking = rankings.find(r => r.teamId === teamId);
  const team = getTeamById(teamId);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState('');

  if (!ranking || !team) return null;

  const movement = getMovement(ranking.rank, ranking.previousRank);
  const movementDiff = Math.abs(ranking.rank - ranking.previousRank);

  const isTop3 = ranking.rank <= 3;
  const isTop5 = ranking.rank <= 5;
  const isBottom16 = ranking.rank > 16;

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
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ x: 8, boxShadow: '0 10px 40px -10px hsl(267 52% 34% / 0.3)' }}
      className={cn(
        'glass rounded-xl p-4 flex items-center gap-4 transition-all duration-300 group',
        isTop3 && 'border-gold/30',
        isTop5 && !isTop3 && 'border-primary/40',
        isBottom16 && 'opacity-80'
      )}
    >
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
            <Pencil className="w-3 h-3 inline mr-1 opacity-50" />
          </p>
        ) : null}
      </div>

      {/* Record */}
      <div className="text-right shrink-0">
        <p className="text-sm font-medium">{team.wins}-{team.losses}</p>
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
