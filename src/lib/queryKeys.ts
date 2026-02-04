export const queryKeys = {
  teams: {
    all: ['teams'] as const,
    byId: (id: string) => ['teams', id] as const,
    byGroup: (group: string) => ['teams', 'group', group] as const,
  },
  matchups: {
    all: ['matchups'] as const,
    byWeek: (week: number) => ['matchups', 'week', week] as const,
    byId: (id: string) => ['matchups', id] as const,
  },
  rankings: {
    all: ['rankings'] as const,
  },
  bets: {
    all: ['bets'] as const,
    byStatus: (status: string) => ['bets', 'status', status] as const,
  },
  promos: {
    all: ['promos'] as const,
    active: ['promos', 'active'] as const,
  },
  weeklyLines: {
    all: ['weeklyLines'] as const,
  },
  leyjEntries: {
    all: ['leyjEntries'] as const,
  },
  appConfig: {
    all: ['appConfig'] as const,
  },
  weekArchive: {
    all: ['weekArchive'] as const,
    byWeek: (week: number) => ['weekArchive', week] as const,
  },
  bracketMatchups: {
    all: ['bracketMatchups'] as const,
  },
};
