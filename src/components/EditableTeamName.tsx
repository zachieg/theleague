import { useState } from 'react';
import { useDPL } from '@/context/DPLContext';
import { Team, getTeamName } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Pencil, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditableTeamNameProps {
  team: Team;
  className?: string;
  showEditIcon?: boolean;
}

export default function EditableTeamName({ team, className, showEditIcon = true }: EditableTeamNameProps) {
  const { isCommissioner, updateTeam } = useDPL();
  const [isEditing, setIsEditing] = useState(false);
  const [player1, setPlayer1] = useState(team.player1);
  const [player2, setPlayer2] = useState(team.player2);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (player1.trim() && player2.trim()) {
      updateTeam(team.id, { player1: player1.trim(), player2: player2.trim() });
      setIsEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    }
  };

  const handleCancel = () => {
    setPlayer1(team.player1);
    setPlayer2(team.player2);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  if (!isCommissioner) {
    return <span className={className}>{getTeamName(team)}</span>;
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-1 flex-wrap">
        <Input
          value={player1}
          onChange={(e) => setPlayer1(e.target.value)}
          className="w-20 h-7 text-sm px-2"
          onKeyDown={handleKeyDown}
          autoFocus
        />
        <span className="text-muted-foreground">/</span>
        <Input
          value={player2}
          onChange={(e) => setPlayer2(e.target.value)}
          className="w-20 h-7 text-sm px-2"
          onKeyDown={handleKeyDown}
        />
        <Button size="sm" className="h-7 px-2" onClick={handleSave}>
          <Check className="w-3 h-3" />
        </Button>
        <Button size="sm" variant="ghost" className="h-7 px-2" onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <span
      className={cn(
        "cursor-pointer hover:text-primary inline-flex items-center gap-1 group",
        className
      )}
      onClick={() => setIsEditing(true)}
    >
      {getTeamName(team)}
      {saved && <Check className="w-3 h-3 text-success" />}
      {showEditIcon && !saved && (
        <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity" />
      )}
    </span>
  );
}
