import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { BracketMatchup } from '@/lib/types';

interface BracketMatchupSlotProps {
  matchup: BracketMatchup | undefined;
  isCommissioner: boolean;
  onUpdate: (id: string, updates: Partial<BracketMatchup>) => void;
  side?: 'left' | 'right' | 'center';
}

export default function BracketMatchupSlot({ matchup, isCommissioner, onUpdate, side = 'left' }: BracketMatchupSlotProps) {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  if (!matchup) {
    return <div className="w-40 h-[60px]" />;
  }

  const team1Won = matchup.score1 === 2;
  const team2Won = matchup.score2 === 2;
  const isComplete = team1Won || team2Won;
  const mirrored = side === 'right';

  const handleStartEdit = (field: string, currentValue: string) => {
    if (!isCommissioner) return;
    setEditingField(field);
    setEditValue(currentValue);
  };

  const handleSave = (field: string) => {
    const updates: Partial<BracketMatchup> = {};
    if (field === 'team1Name') updates.team1Name = editValue;
    if (field === 'team2Name') updates.team2Name = editValue;
    if (field === 'score1') updates.score1 = Math.min(2, Math.max(0, parseInt(editValue) || 0));
    if (field === 'score2') updates.score2 = Math.min(2, Math.max(0, parseInt(editValue) || 0));
    onUpdate(matchup.id, updates);
    setEditingField(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, field: string) => {
    if (e.key === 'Enter') handleSave(field);
    if (e.key === 'Escape') setEditingField(null);
  };

  const renderSeed = (seed: number | null) =>
    seed != null ? (
      <span className="text-xs font-bold text-muted-foreground w-5 text-center shrink-0">
        {seed}
      </span>
    ) : null;

  const renderName = (nameField: 'team1Name' | 'team2Name', name: string, isWinner: boolean) =>
    editingField === nameField ? (
      <Input
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={(e) => handleKeyDown(e, nameField)}
        onBlur={() => handleSave(nameField)}
        className="h-6 text-sm px-1 py-0"
        autoFocus
      />
    ) : (
      <span
        className={cn(
          'text-sm font-medium truncate',
          isWinner && 'text-success font-bold',
          !name && 'text-muted-foreground/50 italic',
          isCommissioner && 'cursor-pointer hover:text-primary',
        )}
        onClick={() => handleStartEdit(nameField, name)}
      >
        {name || 'TBD'}
      </span>
    );

  const renderScore = (scoreField: 'score1' | 'score2', score: number, isWinner: boolean) =>
    editingField === scoreField ? (
      <Input
        type="number"
        min={0}
        max={2}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={(e) => handleKeyDown(e, scoreField)}
        onBlur={() => handleSave(scoreField)}
        className="w-8 h-6 text-sm text-center px-0 py-0"
        autoFocus
      />
    ) : (
      <span
        className={cn(
          'text-sm font-bold tabular-nums w-5 text-center shrink-0',
          isWinner && 'text-success',
          isCommissioner && 'cursor-pointer hover:text-primary',
        )}
        onClick={() => handleStartEdit(scoreField, score.toString())}
      >
        {score}
      </span>
    );

  const renderTeamRow = (
    nameField: 'team1Name' | 'team2Name',
    scoreField: 'score1' | 'score2',
    name: string,
    score: number,
    seed: number | null,
    isWinner: boolean,
    isLoser: boolean,
  ) => (
    <div
      className={cn(
        'flex items-center px-2 py-2 gap-2 transition-colors',
        isWinner && 'bg-success/10',
        isLoser && isComplete && 'opacity-50',
      )}
    >
      {mirrored ? (
        <>
          {renderScore(scoreField, score, isWinner)}
          <div className="flex-1 min-w-0 text-right">
            {renderName(nameField, name, isWinner)}
          </div>
          {renderSeed(seed)}
        </>
      ) : (
        <>
          {renderSeed(seed)}
          <div className="flex-1 min-w-0">
            {renderName(nameField, name, isWinner)}
          </div>
          {renderScore(scoreField, score, isWinner)}
        </>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        'w-40 glass rounded-md overflow-hidden border border-border/50',
        isComplete && 'border-success/30',
      )}
    >
      {renderTeamRow('team1Name', 'score1', matchup.team1Name, matchup.score1, matchup.seed1, team1Won, team2Won)}
      <div className="h-px bg-border/30" />
      {renderTeamRow('team2Name', 'score2', matchup.team2Name, matchup.score2, matchup.seed2, team2Won, team1Won)}
    </div>
  );
}
