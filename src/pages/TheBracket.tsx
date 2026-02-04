import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { useDPL } from '@/context/DPLContext';
import { useBracketMatchups, useUpdateBracketMatchup } from '@/hooks/useSupabase';
import BracketMatchupSlot from '@/components/BracketMatchupSlot';
import type { BracketMatchup } from '@/lib/types';

// Map: which pair of matchups (by round-position) feeds into which next-round matchup,
// and whether the winner fills team1 (top) or team2 (bottom) of the target.
const ADVANCEMENT_MAP: Record<string, { targetId: string; slot: 'team1Name' | 'team2Name' }> = {
  // R1 → QF
  '1-0': { targetId: 'br-r2-0', slot: 'team1Name' },
  '1-1': { targetId: 'br-r2-0', slot: 'team2Name' },
  '1-2': { targetId: 'br-r2-1', slot: 'team1Name' },
  '1-3': { targetId: 'br-r2-1', slot: 'team2Name' },
  '1-4': { targetId: 'br-r2-2', slot: 'team1Name' },
  '1-5': { targetId: 'br-r2-2', slot: 'team2Name' },
  '1-6': { targetId: 'br-r2-3', slot: 'team1Name' },
  '1-7': { targetId: 'br-r2-3', slot: 'team2Name' },
  // QF → SF
  '2-0': { targetId: 'br-r3-0', slot: 'team1Name' },
  '2-1': { targetId: 'br-r3-0', slot: 'team2Name' },
  '2-2': { targetId: 'br-r3-1', slot: 'team1Name' },
  '2-3': { targetId: 'br-r3-1', slot: 'team2Name' },
  // SF → Final
  '3-0': { targetId: 'br-r4-0', slot: 'team1Name' },
  '3-1': { targetId: 'br-r4-0', slot: 'team2Name' },
};

export default function TheBracket() {
  const { isCommissioner } = useDPL();
  const { data: matchups = [], isLoading } = useBracketMatchups();
  const updateMutation = useUpdateBracketMatchup();

  const getMatchup = useCallback(
    (round: number, position: number) => matchups.find(m => m.round === round && m.position === position),
    [matchups],
  );

  const handleUpdate = useCallback(
    (id: string, updates: Partial<BracketMatchup>) => {
      updateMutation.mutate({ id, updates });

      // Auto-advance: if a score update completes the series, push winner to next round
      const matchup = matchups.find(m => m.id === id);
      if (!matchup) return;

      const merged = { ...matchup, ...updates };
      const winnerName = merged.score1 === 2 ? merged.team1Name : merged.score2 === 2 ? merged.team2Name : null;

      if (winnerName) {
        const key = `${merged.round}-${merged.position}`;
        const target = ADVANCEMENT_MAP[key];
        if (target) {
          updateMutation.mutate({ id: target.targetId, updates: { [target.slot]: winnerName } });
        }
      }
    },
    [matchups, updateMutation],
  );

  // Determine champion
  const finalMatchup = getMatchup(4, 0);
  const champion =
    finalMatchup?.score1 === 2 ? finalMatchup.team1Name
    : finalMatchup?.score2 === 2 ? finalMatchup.team2Name
    : null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <div className="text-muted-foreground">Loading bracket...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-center"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="text-gradient">The Bracket</span>
          </h1>
          <p className="text-muted-foreground flex items-center justify-center gap-2 text-sm">
            <Trophy className="w-4 h-4 text-gold" />
            16-Team Single Elimination &middot; Best of 3
          </p>
          {isCommissioner && (
            <p className="text-xs text-muted-foreground/60 mt-1">Click any name or score to edit</p>
          )}
        </motion.div>

        {/* Bracket */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="pb-4"
        >
          <div className="flex items-center justify-center">
            {/* LEFT HALF */}
            {/* R1 Left: positions 0-3 */}
            <RoundColumn
              matchups={[0, 1, 2, 3].map(p => getMatchup(1, p))}
              isCommissioner={isCommissioner}
              onUpdate={handleUpdate}
              side="left"
              gap="gap-3"
            />
            <ConnectorColumn count={4} spacingClass="h-[84px]" />

            {/* QF Left: positions 0-1 */}
            <RoundColumn
              matchups={[0, 1].map(p => getMatchup(2, p))}
              isCommissioner={isCommissioner}
              onUpdate={handleUpdate}
              side="left"
              gap="gap-[104px]"
            />
            <ConnectorColumn count={2} spacingClass="h-[188px]" />

            {/* SF Left: position 0 */}
            <RoundColumn
              matchups={[getMatchup(3, 0)]}
              isCommissioner={isCommissioner}
              onUpdate={handleUpdate}
              side="left"
              gap="gap-0"
            />
            <ConnectorSingle />

            {/* FINAL + CHAMPION */}
            <div className="flex flex-col items-center mx-2">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground/60 mb-2 font-semibold">
                Finals
              </div>
              <BracketMatchupSlot
                matchup={getMatchup(4, 0)}
                isCommissioner={isCommissioner}
                onUpdate={handleUpdate}
                side="center"
              />
              {champion && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 flex flex-col items-center"
                >
                  <Trophy className="w-8 h-8 text-gold mb-1" />
                  <span className="text-sm font-bold text-gradient">Champion</span>
                  <span className="text-base font-bold mt-0.5">{champion}</span>
                </motion.div>
              )}
              {!champion && (
                <div className="mt-4 flex flex-col items-center opacity-30">
                  <Trophy className="w-8 h-8 text-muted-foreground mb-1" />
                  <span className="text-xs text-muted-foreground">Champion</span>
                </div>
              )}
            </div>

            <ConnectorSingle side="right" />
            {/* SF Right: position 1 */}
            <RoundColumn
              matchups={[getMatchup(3, 1)]}
              isCommissioner={isCommissioner}
              onUpdate={handleUpdate}
              side="right"
              gap="gap-0"
            />

            <ConnectorColumn count={2} spacingClass="h-[188px]" side="right" />
            {/* QF Right: positions 2-3 */}
            <RoundColumn
              matchups={[2, 3].map(p => getMatchup(2, p))}
              isCommissioner={isCommissioner}
              onUpdate={handleUpdate}
              side="right"
              gap="gap-[104px]"
            />

            <ConnectorColumn count={4} spacingClass="h-[84px]" side="right" />
            {/* R1 Right: positions 4-7 */}
            <RoundColumn
              matchups={[4, 5, 6, 7].map(p => getMatchup(1, p))}
              isCommissioner={isCommissioner}
              onUpdate={handleUpdate}
              side="right"
              gap="gap-3"
            />
          </div>

          {/* Round labels — widths mirror the bracket columns + connectors above */}
          <div className="flex items-start justify-center mt-6">
            <span className="w-40 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Round of 16</span>
            <span className="w-[36px]" />
            <span className="w-40 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Quarterfinals</span>
            <span className="w-[36px]" />
            <span className="w-40 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Semifinals</span>
            <span className="w-[24px]" />
            <span className="w-40 mx-2 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Finals</span>
            <span className="w-[24px]" />
            <span className="w-40 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Semifinals</span>
            <span className="w-[36px]" />
            <span className="w-40 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Quarterfinals</span>
            <span className="w-[36px]" />
            <span className="w-40 text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium text-center">Round of 16</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────

/** A vertical column of BracketMatchupSlots */
function RoundColumn({
  matchups,
  isCommissioner,
  onUpdate,
  side,
  gap,
}: {
  matchups: (BracketMatchup | undefined)[];
  isCommissioner: boolean;
  onUpdate: (id: string, updates: Partial<BracketMatchup>) => void;
  side: 'left' | 'right' | 'center';
  gap: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center ${gap}`}>
      {matchups.map((m, i) => (
        <BracketMatchupSlot
          key={m?.id ?? `empty-${i}`}
          matchup={m}
          isCommissioner={isCommissioner}
          onUpdate={onUpdate}
          side={side}
        />
      ))}
    </div>
  );
}

/** Connector lines between two rounds (left side by default) */
function ConnectorColumn({
  count,
  spacingClass,
  side = 'left',
}: {
  count: number;
  spacingClass: string;
  side?: 'left' | 'right';
}) {
  const pairs = count / 2;
  return (
    <div className="flex flex-col items-center justify-center gap-3 mx-1">
      {Array.from({ length: pairs }).map((_, i) => (
        <div key={i} className={`flex items-center ${side === 'right' ? 'flex-row-reverse' : ''}`}>
          <div className="flex flex-col w-3">
            <div className={`${spacingClass} border-t-2 ${side === 'left' ? 'border-r-2 rounded-tr' : 'border-l-2 rounded-tl'} border-border/30`} />
            <div className={`${spacingClass} border-b-2 ${side === 'left' ? 'border-r-2 rounded-br' : 'border-l-2 rounded-bl'} border-border/30`} />
          </div>
          <div className="w-4 border-t-2 border-border/30" />
        </div>
      ))}
    </div>
  );
}

/** Single connector line going into the finals */
function ConnectorSingle({ side = 'left' }: { side?: 'left' | 'right' }) {
  return (
    <div className={`w-4 mx-1 flex items-center ${side === 'right' ? 'flex-row-reverse' : ''}`}>
      <div className="w-full border-t-2 border-border/30" />
    </div>
  );
}
