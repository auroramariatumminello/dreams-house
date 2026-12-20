// Coordinates are in meters: x increases east, z increases south.
// Each room outline is an ordered list of boundary vertices.
window.FLOOR_PLAN = {
  units: 'm',
  source: 'floor_plan_with_measures.jpg',
  scale: '1:50',
  ceilingHeight: 3.0,
  measurementNotes: 'MeasuredEdges are transcribed from dimension labels. Other vertices are traced from the raster plan and should be checked against the original drawing.',
  rooms: [
    {
      id: 'studio',
      dimensionsLabel: '3.49 × 4.68 m',
      measuredEdges: [{ edge: 0, length: 3.49 }, { edge: 1, length: 4.68 }],
      points: [[0, 3.31], [3.49, 3.31], [3.49, 7.99], [0, 7.99]]
    },
    {
      id: 'bedroom',
      dimensionsLabel: '3.30 × 4.44 m',
      measuredEdges: [{ edge: 0, length: 3.30 }, { edge: 1, length: 4.44 }],
      points: [[3.49, 3.55], [6.79, 3.55], [6.79, 7.99], [3.49, 7.99]]
    },
    {
      id: 'living_room',
      dimensionsLabel: '3.45 × 4.65 m',
      measuredEdges: [{ edge: 0, length: 3.45 }, { edge: 1, length: 1.39 }, { edge: 2, length: 0.60 }, { edge: 3, length: 3.26 }],
      points: [[6.79, 3.31], [10.24, 3.31], [10.24, 4.70], [9.64, 4.70], [9.64, 7.96], [6.79, 7.96]]
    },
    {
      id: 'corridoio',
      dimensionsLabel: '6.56 m (irregular)',
      measuredEdges: [{ edge: 0, length: 6.56 }],
      points: [[1.95, 2.11], [8.51, 2.11], [8.51, 3.31], [6.79, 3.31], [6.79, 3.55], [3.49, 3.55], [3.49, 3.31], [1.95, 3.31]]
    },
    {
      id: 'entrance',
      dimensionsLabel: '1.62 × 2.75 m',
      measuredEdges: [{ edge: 0, length: 2.75 }, { edge: 1, length: 1.62 }],
      points: [[1.39, 1.69], [4.14, 1.69], [4.14, 3.31], [1.39, 3.31]]
    },
    {
      id: 'ripostiglio',
      dimensionsLabel: '0.94 × 2.20 m',
      measuredEdges: [{ edge: 0, length: 0.94 }, { edge: 1, length: 2.20 }],
      points: [[3.34, 0], [4.28, 0], [4.28, 2.20], [3.34, 2.20]]
    },
    {
      id: 'bagno',
      dimensionsLabel: '3.11 × 1.70 m',
      measuredEdges: [{ edge: 0, length: 3.11 }, { edge: 1, length: 1.70 }],
      points: [[4.28, 0.41], [7.39, 0.41], [7.39, 2.11], [4.28, 2.11]]
    },
    {
      id: 'cucina',
      dimensionsLabel: '2.81 × 2.14 m + alcove',
      measuredEdges: [{ edge: 0, length: 2.81 }, { edge: 1, length: 2.14 }, { edge: 4, length: 0.67 }],
      points: [[7.43, 0], [10.24, 0], [10.24, 2.14], [8.20, 2.14], [8.20, 3.31], [7.53, 3.31], [7.53, 2.14], [7.43, 2.14]]
    }
  ]
};
