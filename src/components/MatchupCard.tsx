import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import { getTeamName } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Circle, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import EditableTeamName from '@/components/EditableTeamName';

interface MatchupCardProps {
  matchupId: string;
  className?: string;
  isArchived?: boolean;
}

export default function MatchupCard({ matchupId, className, isArchived = false }: MatchupCardProps) {
  const { matchups, teams, getTeamById, isCommissioner, updateMatchup, deleteMatchup } = useDPL();
  const matchup = matchups.find(m => m.id === matchupId);
  const [isEditing, setIsEditing] = useState(false);
  const [editScore1, setEditScore1] = useState('');
  const [editScore2, setEditScore2] = useState('');
  const [editStatus, setEditStatus] = useState<'upcoming' | 'live' | 'final'>('upcoming');

  if (!matchup) return null;

  const team1 = getTeamById(matchup.team1Id);
  const team2 = getTeamById(matchup.team2Id);

  if (!team1 || !team2) return null;

  const isLive = matchup.status === 'live';
  const isFinal = matchup.status === 'final';
  const isUpcoming = matchup.status === 'upcoming';

  const team1Winning = matchup.score1 > matchup.score2;
  const team2Winning = matchup.score2 > matchup.score1;

  const handleSave = () => {
    updateMatchup(matchup.id, {
      score1: parseInt(editScore1) || 0,
      score2: parseInt(editScore2) || 0,
      status: editStatus,
    });
    setIsEditing(false);
  };

  const handleEdit = () => {
    setEditScore1(matchup.score1.toString());
    setEditScore2(matchup.score2.toString());
    setEditStatus(matchup.status);
    setIsEditing(true);
  };

  // Format for display: series scores only (2-1, 2-0, 1-0, etc.)
  const getDisplayContent = () => {
    if (isUpcoming) {
      return (
        <div className="text-center py-4">
          <span className="font-medium"><EditableTeamName team={team1} showEditIcon={false} /></span>
          <span className="mx-3 text-muted-foreground">vs</span>
          <span className="font-medium"><EditableTeamName team={team2} showEditIcon={false} /></span>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {/* Team 1 */}
        <div className={cn(
          'flex items-center justify-between p-3 rounded-lg transition-colors',
          isFinal && team1Winning && 'bg-success/10 border border-success/30'
        )}>
          <span className={cn(
            'font-medium',
            isFinal && team1Winning && 'text-success'
          )}>
            <EditableTeamName team={team1} showEditIcon={false} />
          </span>
          {isEditing ? (
            <Input
              type="number"
              min="0"
              max="2"
              value={editScore1}
              onChange={(e) => setEditScore1(e.target.value)}
              className="w-16 h-8 text-center"
            />
          ) : (
            <span className={cn(
              'text-2xl font-bold tabular-nums',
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
            {isLive ? 'SERIES' : isFinal ? 'FINAL' : ''}
          </span>
          <div className="flex-1 h-px bg-border/50" />
        </div>

        {/* Team 2 */}
        <div className={cn(
          'flex items-center justify-between p-3 rounded-lg transition-colors',
          isFinal && team2Winning && 'bg-success/10 border border-success/30'
        )}>
          <span className={cn(
            'font-medium',
            isFinal && team2Winning && 'text-success'
          )}>
            <EditableTeamName team={team2} showEditIcon={false} />
          </span>
          {isEditing ? (
            <Input
              type="number"
              min="0"
              max="2"
              value={editScore2}
              onChange={(e) => setEditScore2(e.target.value)}
              className="w-16 h-8 text-center"
            />
          ) : (
            <span className={cn(
              'text-2xl font-bold tabular-nums',
              isFinal && team2Winning && 'text-success',
              isLive && 'animate-pulse-glow'
            )}>
              {matchup.score2}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: '0 10px 40px -10px hsl(267 52% 34% / 0.3)' }}
      className={cn(
        'glass rounded-xl p-6 transition-all duration-300',
        isLive && 'border-live/50 glow-primary',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {matchup.group && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/20 text-primary">
              Group {matchup.group}
            </span>
          )}
          <span className="text-xs text-muted-foreground">Week {matchup.week}</span>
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
          {isUpcoming && matchup.time && (
            <span className="text-xs text-muted-foreground">{matchup.time}</span>
          )}
          {isCommissioner && !isArchived && (
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleEdit}>
                <Pencil className="w-3 h-3" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => deleteMatchup(matchup.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {getDisplayContent()}

      {/* Status editor for commissioners */}
      {isEditing && (
        <div className="mt-4 space-y-3">
          <Select value={editStatus} onValueChange={(v) => setEditStatus(v as 'upcoming' | 'live' | 'final')}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="final">Final</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave} className="flex-1">Save</Button>
            <Button size="sm" variant="outline" onClick={() => setIsEditing(false)} className="flex-1">Cancel</Button>
          </div>
        </div>
      )}

      {/* Date */}
      <p className="text-xs text-center text-muted-foreground mt-4">
        {new Date(matchup.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
      </p>
    </motion.div>
  );
}
