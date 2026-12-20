// Coordinates are in meters: x increases east, z increases south.
// Each room outline is an ordered list of boundary vertices (CCW in x-z).
window.FLOOR_PLAN = {
  units: 'm',
  source: 'floor_plan_with_measures.jpg',
  scale: '1:50',
  ceilingHeight: 3.0,
  measurementNotes: 'Derived from floor_plan_with_measures.jpg dimensions; big balcony preserved verbatim.',
  rooms: [
    {
      id: 'big balcony',
      dimensionsLabel: '1.3 × 3.3 m',
      measuredEdges: [{ edge: 0, length: 3.20 }, { edge: 1, length: 1.32 }],
      points: [[0, 6.38], [0, 5.08], [3.3, 5.08], [3.3, 5.76], [2.72, 6.38]]
    },
    {
      id: 'studio',
      dimensionsLabel: '3.49 × 4.68 m',
      measuredEdges: [{ edge: 0, length: 3.49 }, { edge: 1, length: 4.68 }],
      points: [
        [0, 0], [3.49, 0], [3.49, 4.68], [2.79, 4.68],
        [2.79, 4.48], [1.39, 4.48], [1.39, 4.68], [0, 4.68]
      ]
    },
    {
      id: 'bedroom',
      dimensionsLabel: '3.30 × 4.44 m',
      measuredEdges: [{ edge: 0, length: 3.30 }, { edge: 1, length: 4.44 }],
      points: [[3.49, 0.24], [6.79, 0.24], [6.79, 4.68], [3.49, 4.68]]
    },
    {
      id: 'living_room',
      dimensionsLabel: '3.45 × 4.65 m',
      measuredEdges: [{ edge: 0, length: 3.45 }, { edge: 1, length: 1.39 }, { edge: 2, length: 0.60 }, { edge: 3, length: 3.26 }],
      points: [
        [6.79, 0.03], [10.24, 0.03], [10.24, 1.42], [9.64, 1.42],
        [9.64, 4.68], [6.79, 4.68]
      ]
    },
    {
      id: 'corridoio',
      dimensionsLabel: '6.56 × 1.20 m',
      measuredEdges: [{ edge: 0, length: 6.56 }],
      points: [
        [1.95, 4.68], [8.51, 4.68], [8.51, 5.88], [6.79, 5.88],
        [6.79, 5.64], [3.49, 5.64], [3.49, 5.88], [1.95, 5.88]
      ]
    },
    {
      id: 'entrance',
      dimensionsLabel: '2.75 × 1.62 m (rotated)',
      measuredEdges: [{ edge: 0, length: 2.75 }, { edge: 1, length: 1.62 }],
      points: [[1.39, 5.88], [4.14, 5.88], [4.14, 7.5], [1.39, 7.5]]
    },
    {
      id: 'ripostiglio',
      dimensionsLabel: '0.94 × 2.20 m',
      measuredEdges: [{ edge: 0, length: 0.94 }, { edge: 1, length: 2.20 }],
      points: [[3.34, 6.7], [4.28, 6.7], [4.28, 8.9], [3.34, 8.9]]
    },
    {
      id: 'bagno',
      dimensionsLabel: '3.11 × 1.70 m',
      measuredEdges: [{ edge: 0, length: 3.11 }, { edge: 1, length: 1.70 }],
      points: [[4.28, 5.88], [7.39, 5.88], [7.39, 7.58], [4.28, 7.58]]
    },
    {
      id: 'cucina',
      dimensionsLabel: '2.81 × 2.14 m + alcove',
      measuredEdges: [{ edge: 0, length: 2.81 }, { edge: 1, length: 2.14 }, { edge: 4, length: 0.67 }],
      points: [
        [7.43, 6.76], [10.24, 6.76], [10.24, 8.9], [8.2, 8.9],
        [8.2, 7.73], [7.53, 7.73], [7.53, 8.9], [7.43, 8.9]
      ]
    }
  ]
};
