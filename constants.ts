export const INITIAL_GRAPH_DATA = {
  nodes: [
    { id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' },
    { id: 'E' }, { id: 'F' }, { id: 'G' }, { id: 'H' }, { id: 'I'},
  ],
  links: [
    { source: 'A', target: 'B', weight: 4 },
    { source: 'A', target: 'C', weight: 6 },
    { source: 'B', target: 'D', weight: 7 },
    { source: 'C', target: 'D', weight: 2 },
    { source: 'C', target: 'E', weight: 5 },
    { source: 'D', target: 'F', weight: 8 },
    { source: 'E', target: 'G', weight: 3 },
    { source: 'F', target: 'G', weight: 1 },
    { source: 'F', target: 'H', weight: 4 },
    { source: 'G', target: 'H', weight: 9 },
    { source: 'E', target: 'I', weight: 10 },
    { source: 'I', target: 'H', weight: 3 },
  ],
};
