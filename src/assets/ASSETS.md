# Assets

The assets section defines:

- picture or pdf document with the floor plan, either with or without measures
- Documents coming from the agency about the house (to create the info section)

The floor plan document is required to start with this project. In case measures are not visible, please write for each room the dimension or edit the photo/document in order to provide a measure for every room.

## Floor-plan geometry

`floor-plan.js` stores each room as ordered `[x, z]` boundary points in meters. The final point connects back to the first, so rectangles and irregular outlines use the same format. `measuredEdges` identifies edges whose lengths are explicitly dimensioned on the source drawing; other vertices are traced estimates and should be checked against the original plan. The 2D and 3D prototype reads these polygons to draw floors, place labels, and select rooms.
