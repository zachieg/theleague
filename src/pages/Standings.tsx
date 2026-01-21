import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDPL } from '@/context/DPLContext';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, TrendingUp, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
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

const SYSTEM_STANDINGS_DATA_ID = '__SYSTEM_STANDINGS_DATA__';
const SYSTEM_STANDINGS_ORDER_ID = '__SYSTEM_STANDINGS_ORDER__';

interface StandingsTeam {
  id: string;
  name: string;
  wins: string;
  losses: string;
  seriesScore: string;
}

interface StandingsGroup {
  name: string;
  teams: StandingsTeam[];
}

const DEFAULT_STANDINGS: StandingsGroup[] = [
  {
    name: 'Group A',
    teams: [
      { id: 'a1', name: 'Somolly Zukerman', wins: '', losses: '', seriesScore: '' },
      { id: 'a2', name: 'Hart/Ape', wins: '', losses: '', seriesScore: '' },
      { id: 'a3', name: 'Roth/Fardon', wins: '', losses: '', seriesScore: '' },
      { id: 'a4', name: 'Austin/Fran', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group B',
    teams: [
      { id: 'b1', name: 'Saif/Stevo', wins: '', losses: '', seriesScore: '' },
      { id: 'b2', name: 'Adi/Bena', wins: '', losses: '', seriesScore: '' },
      { id: 'b3', name: 'Londono/Devan', wins: '', losses: '', seriesScore: '' },
      { id: 'b4', name: 'Niklas/Rohin', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group C',
    teams: [
      { id: 'c1', name: "Bl'cracka", wins: '', losses: '', seriesScore: '' },
      { id: 'c2', name: 'Saul/Klineman', wins: '', losses: '', seriesScore: '' },
      { id: 'c3', name: 'Beckett/Sean', wins: '', losses: '', seriesScore: '' },
      { id: 'c4', name: 'Stiefel/Sheward', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group D',
    teams: [
      { id: 'd1', name: 'Will/Lesinski', wins: '', losses: '', seriesScore: '' },
      { id: 'd2', name: 'Isaac/Hamlin', wins: '', losses: '', seriesScore: '' },
      { id: 'd3', name: 'Meretsky/Arizpe', wins: '', losses: '', seriesScore: '' },
      { id: 'd4', name: 'Truman/Jeb', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group E',
    teams: [
      { id: 'e1', name: 'Jews', wins: '', losses: '', seriesScore: '' },
      { id: 'e2', name: 'Harrison/Ellis', wins: '', losses: '', seriesScore: '' },
      { id: 'e3', name: 'Black Bizzle/Matthew', wins: '', losses: '', seriesScore: '' },
      { id: 'e4', name: 'Tal/Hakan', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group F',
    teams: [
      { id: 'f1', name: 'NarcChuckBerk: The Charlie Kirkowitz Experience - Sponsored by The Phone', wins: '', losses: '', seriesScore: '' },
      { id: 'f2', name: 'Ryan/Domingo', wins: '', losses: '', seriesScore: '' },
      { id: 'f3', name: 'Jaisal/Nico', wins: '', losses: '', seriesScore: '' },
      { id: 'f4', name: 'Kishan/Leo', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group G',
    teams: [
      { id: 'g1', name: 'Zach/David', wins: '', losses: '', seriesScore: '' },
      { id: 'g2', name: 'Titty/Saahil', wins: '', losses: '', seriesScore: '' },
      { id: 'g3', name: 'BMa/Bola', wins: '', losses: '', seriesScore: '' },
      { id: 'g4', name: 'Dominic/Pratham', wins: '', losses: '', seriesScore: '' },
    ]
  },
  {
    name: 'Group H',
    teams: [
      { id: 'h1', name: 'Max/Stadt', wins: '', losses: '', seriesScore: '' },
      { id: 'h2', name: 'Trussler/Gomez', wins: '', losses: '', seriesScore: '' },
      { id: 'h3', name: 'Lanier/Stein', wins: '', losses: '', seriesScore: '' },
      { id: 'h4', name: 'Pashby/Cox', wins: '', losses: '', seriesScore: '' },
    ]
  },
];

interface SortableTableRowProps {
  team: StandingsTeam;
  isCommissioner: boolean;
  editingStanding: { teamId: string; field: 'name' | 'wins' | 'losses' | 'seriesScore' } | null;
  standingEditValue: string;
  setStandingEditValue: (value: string) => void;
  handleStartStandingEdit: (teamId: string, field: 'name' | 'wins' | 'losses' | 'seriesScore', value: string) => void;
  handleSaveStandingEdit: (teamId: string, field: 'name' | 'wins' | 'losses' | 'seriesScore') => void;
  handleCancelStandingEdit: () => void;
}

function SortableTableRow({
  team,
  isCommissioner,
  editingStanding,
  standingEditValue,
  setStandingEditValue,
  handleStartStandingEdit,
  handleSaveStandingEdit,
  handleCancelStandingEdit,
}: SortableTableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: team.id, disabled: !isCommissioner });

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
      className={cn("hover:bg-primary/5", isDragging && "bg-primary/10 shadow-lg")}
    >
      {isCommissioner && (
        <TableCell className="w-8 px-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground"
          >
            <GripVertical className="w-4 h-4" />
          </div>
        </TableCell>
      )}
      <TableCell>
        {isCommissioner && editingStanding?.teamId === team.id && editingStanding.field === 'name' ? (
          <div className="flex items-center gap-1">
            <Input
              value={standingEditValue}
              onChange={(e) => setStandingEditValue(e.target.value)}
              className="h-8"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveStandingEdit(team.id, 'name');
                if (e.key === 'Escape') handleCancelStandingEdit();
              }}
              autoFocus
            />
            <Button size="sm" className="h-8 px-2" onClick={() => handleSaveStandingEdit(team.id, 'name')}>
              <Check className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span
            className={cn("font-medium", isCommissioner && "cursor-pointer hover:text-primary")}
            onClick={() => isCommissioner && handleStartStandingEdit(team.id, 'name', team.name)}
          >
            {team.name}
          </span>
        )}
      </TableCell>
      <TableCell className="text-center">
        {isCommissioner && editingStanding?.teamId === team.id && editingStanding.field === 'wins' ? (
          <div className="flex items-center gap-1 justify-center">
            <Input
              value={standingEditValue}
              onChange={(e) => setStandingEditValue(e.target.value)}
              className="w-12 h-8 text-center"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveStandingEdit(team.id, 'wins');
                if (e.key === 'Escape') handleCancelStandingEdit();
              }}
              autoFocus
            />
            <Button size="sm" className="h-8 px-2" onClick={() => handleSaveStandingEdit(team.id, 'wins')}>
              <Check className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span
            className={cn("font-mono", isCommissioner && "cursor-pointer hover:text-primary")}
            onClick={() => isCommissioner && handleStartStandingEdit(team.id, 'wins', team.wins)}
          >
            {team.wins || '—'}
          </span>
        )}
      </TableCell>
      <TableCell className="text-center">
        {isCommissioner && editingStanding?.teamId === team.id && editingStanding.field === 'losses' ? (
          <div className="flex items-center gap-1 justify-center">
            <Input
              value={standingEditValue}
              onChange={(e) => setStandingEditValue(e.target.value)}
              className="w-12 h-8 text-center"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveStandingEdit(team.id, 'losses');
                if (e.key === 'Escape') handleCancelStandingEdit();
              }}
              autoFocus
            />
            <Button size="sm" className="h-8 px-2" onClick={() => handleSaveStandingEdit(team.id, 'losses')}>
              <Check className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span
            className={cn("font-mono", isCommissioner && "cursor-pointer hover:text-primary")}
            onClick={() => isCommissioner && handleStartStandingEdit(team.id, 'losses', team.losses)}
          >
            {team.losses || '—'}
          </span>
        )}
      </TableCell>
      <TableCell className="text-center">
        {isCommissioner && editingStanding?.teamId === team.id && editingStanding.field === 'seriesScore' ? (
          <div className="flex items-center gap-1 justify-center">
            <Input
              value={standingEditValue}
              onChange={(e) => setStandingEditValue(e.target.value)}
              className="w-16 h-8 text-center"
              placeholder="0-0"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveStandingEdit(team.id, 'seriesScore');
                if (e.key === 'Escape') handleCancelStandingEdit();
              }}
              autoFocus
            />
            <Button size="sm" className="h-8 px-2" onClick={() => handleSaveStandingEdit(team.id, 'seriesScore')}>
              <Check className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <span
            className={cn("font-mono", isCommissioner && "cursor-pointer hover:text-primary")}
            onClick={() => isCommissioner && handleStartStandingEdit(team.id, 'seriesScore', team.seriesScore)}
          >
            {team.seriesScore || '—'}
          </span>
        )}
      </TableCell>
    </TableRow>
  );
}

export default function Standings() {
  const { isCommissioner } = useDPL();
  const [standingsData, setStandingsData] = useState<StandingsGroup[]>(DEFAULT_STANDINGS);
  const [editingStanding, setEditingStanding] = useState<{ teamId: string; field: 'name' | 'wins' | 'losses' | 'seriesScore' } | null>(null);
  const [standingEditValue, setStandingEditValue] = useState('');
  const [groupOrders, setGroupOrders] = useState<Record<string, string[]>>({});

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load standings data from Supabase
  useEffect(() => {
    const loadStandingsData = async () => {
      try {
        const { data } = await supabase
          .from('promos')
          .select('description')
          .eq('id', SYSTEM_STANDINGS_DATA_ID)
          .single();

        if (data?.description) {
          setStandingsData(JSON.parse(data.description));
        }
      } catch (e) {
        console.log('No saved standings data found, using defaults');
      }
    };
    loadStandingsData();
  }, []);

  // Load group orders from Supabase
  useEffect(() => {
    const loadGroupOrders = async () => {
      try {
        const { data } = await supabase
          .from('promos')
          .select('description')
          .eq('id', SYSTEM_STANDINGS_ORDER_ID)
          .single();

        if (data?.description) {
          setGroupOrders(JSON.parse(data.description));
        }
      } catch (e) {
        console.log('No saved group orders found');
      }
    };
    loadGroupOrders();
  }, []);

  const saveGroupOrders = async (orders: Record<string, string[]>) => {
    setGroupOrders(orders);
    try {
      await supabase
        .from('promos')
        .upsert({
          id: SYSTEM_STANDINGS_ORDER_ID,
          title: 'SYSTEM_CONFIG',
          description: JSON.stringify(orders),
          active: false,
        });
    } catch (e) {
      console.error('Failed to save group orders:', e);
    }
  };

  const handleDragEnd = (groupIndex: number) => (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const group = standingsData[groupIndex];
      const orderedTeams = getOrderedTeams(group);

      const oldIndex = orderedTeams.findIndex(t => t.id === active.id);
      const newIndex = orderedTeams.findIndex(t => t.id === over.id);

      const newTeamOrder = arrayMove(orderedTeams, oldIndex, newIndex).map(t => t.id);

      const newOrders = {
        ...groupOrders,
        [group.name]: newTeamOrder,
      };
      saveGroupOrders(newOrders);
    }
  };

  // Get teams sorted by wins (default), then apply custom order if exists
  const getOrderedTeams = (group: StandingsGroup): StandingsTeam[] => {
    const customOrder = groupOrders[group.name];

    if (customOrder && customOrder.length > 0) {
      // Use custom order
      return [...group.teams].sort((a, b) => {
        const aIndex = customOrder.indexOf(a.id);
        const bIndex = customOrder.indexOf(b.id);
        // If not in custom order, put at end
        if (aIndex === -1 && bIndex === -1) return 0;
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
      });
    }

    // Default: sort by wins (descending)
    return [...group.teams].sort((a, b) => {
      const aWins = parseInt(a.wins) || 0;
      const bWins = parseInt(b.wins) || 0;
      return bWins - aWins;
    });
  };

  const saveStandings = async (data: StandingsGroup[]) => {
    setStandingsData(data);
    try {
      await supabase
        .from('promos')
        .upsert({
          id: SYSTEM_STANDINGS_DATA_ID,
          title: 'SYSTEM_CONFIG',
          description: JSON.stringify(data),
          active: false,
        });
    } catch (e) {
      console.error('Failed to save standings data:', e);
    }
  };

  const handleStartStandingEdit = (teamId: string, field: 'name' | 'wins' | 'losses' | 'seriesScore', value: string) => {
    setEditingStanding({ teamId, field });
    setStandingEditValue(value);
  };

  const handleSaveStandingEdit = (teamId: string, field: 'name' | 'wins' | 'losses' | 'seriesScore') => {
    const newData = standingsData.map(group => ({
      ...group,
      teams: group.teams.map(team => {
        if (team.id === teamId) {
          return { ...team, [field]: standingEditValue };
        }
        return team;
      })
    }));
    saveStandings(newData);
    setEditingStanding(null);
  };

  const handleCancelStandingEdit = () => {
    setEditingStanding(null);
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
            <span className="text-gradient">Standings</span>
          </h1>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="text-muted-foreground">Group Standings</span>
            {isCommissioner && <span className="text-xs text-muted-foreground ml-2">(drag to reorder, click any field to edit)</span>}
          </div>
        </motion.div>

        {/* Groups displayed in pairs: A/E, B/F, C/G, D/H */}
        <div className="space-y-6">
          {[0, 1, 2, 3].map(pairIndex => {
            const leftGroup = standingsData[pairIndex];
            const rightGroup = standingsData[pairIndex + 4];
            return (
              <motion.div
                key={pairIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: pairIndex * 0.1 }}
                className="grid md:grid-cols-2 gap-6"
              >
                {/* Left Group (A, B, C, D) */}
                <div className="glass rounded-xl overflow-hidden">
                  <div className="p-3 border-b border-border/50 bg-primary/5">
                    <h3 className="font-bold text-lg">{leftGroup.name}</h3>
                  </div>
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd(pairIndex)}
                  >
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {isCommissioner && <TableHead className="w-8"></TableHead>}
                          <TableHead>Team</TableHead>
                          <TableHead className="text-center w-16">W</TableHead>
                          <TableHead className="text-center w-16">L</TableHead>
                          <TableHead className="text-center w-20">Series</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <SortableContext
                          items={getOrderedTeams(leftGroup).map(t => t.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {getOrderedTeams(leftGroup).map(team => (
                            <SortableTableRow
                              key={team.id}
                              team={team}
                              isCommissioner={isCommissioner}
                              editingStanding={editingStanding}
                              standingEditValue={standingEditValue}
                              setStandingEditValue={setStandingEditValue}
                              handleStartStandingEdit={handleStartStandingEdit}
                              handleSaveStandingEdit={handleSaveStandingEdit}
                              handleCancelStandingEdit={handleCancelStandingEdit}
                            />
                          ))}
                        </SortableContext>
                      </TableBody>
                    </Table>
                  </DndContext>
                </div>

                {/* Right Group (E, F, G, H) */}
                <div className="glass rounded-xl overflow-hidden">
                  <div className="p-3 border-b border-border/50 bg-primary/5">
                    <h3 className="font-bold text-lg">{rightGroup.name}</h3>
                  </div>
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd(pairIndex + 4)}
                  >
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {isCommissioner && <TableHead className="w-8"></TableHead>}
                          <TableHead>Team</TableHead>
                          <TableHead className="text-center w-16">W</TableHead>
                          <TableHead className="text-center w-16">L</TableHead>
                          <TableHead className="text-center w-20">Series</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <SortableContext
                          items={getOrderedTeams(rightGroup).map(t => t.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {getOrderedTeams(rightGroup).map(team => (
                            <SortableTableRow
                              key={team.id}
                              team={team}
                              isCommissioner={isCommissioner}
                              editingStanding={editingStanding}
                              standingEditValue={standingEditValue}
                              setStandingEditValue={setStandingEditValue}
                              handleStartStandingEdit={handleStartStandingEdit}
                              handleSaveStandingEdit={handleSaveStandingEdit}
                              handleCancelStandingEdit={handleCancelStandingEdit}
                            />
                          ))}
                        </SortableContext>
                      </TableBody>
                    </Table>
                  </DndContext>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
