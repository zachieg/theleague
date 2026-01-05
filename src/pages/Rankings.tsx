import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import TeamRankingCard from '@/components/TeamRankingCard';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Input } from '@/components/ui/input';
import { Search, Clock } from 'lucide-react';
import { getTeamName } from '@/lib/types';

export default function Rankings() {
  const { rankings, getTeamById } = useDPL();
  const [search, setSearch] = useState('');

  const sortedRankings = [...rankings].sort((a, b) => a.rank - b.rank);

  const filteredRankings = sortedRankings.filter(r => {
    const team = getTeamById(r.teamId);
    if (!team) return false;
    const name = getTeamName(team).toLowerCase();
    return name.includes(search.toLowerCase());
  });

  const top5 = filteredRankings.filter(r => r.rank <= 5);
  const mid = filteredRankings.filter(r => r.rank > 5 && r.rank <= 16);
  const bottom = filteredRankings.filter(r => r.rank > 16);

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

        {/* Top 5 */}
        {top5.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-8 rounded-full bg-gradient-to-b from-gold to-bronze" />
              <h2 className="text-xl font-bold">Championship Contenders</h2>
            </div>
            <div className="space-y-3">
              {top5.map((r, idx) => (
                <TeamRankingCard key={r.teamId} teamId={r.teamId} index={idx} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Middle Tier */}
        {mid.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-8 rounded-full bg-gradient-to-b from-primary to-accent" />
              <h2 className="text-xl font-bold">Playoff Hopefuls</h2>
            </div>
            <div className="space-y-3">
              {mid.map((r, idx) => (
                <TeamRankingCard key={r.teamId} teamId={r.teamId} index={idx + 5} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Bottom Tier */}
        {bottom.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-8 rounded-full bg-gradient-to-b from-muted-foreground to-border" />
              <h2 className="text-xl font-bold">The Rest</h2>
            </div>
            <div className="space-y-3">
              {bottom.map((r, idx) => (
                <TeamRankingCard key={r.teamId} teamId={r.teamId} index={idx + 16} />
              ))}
            </div>
          </motion.section>
        )}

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
