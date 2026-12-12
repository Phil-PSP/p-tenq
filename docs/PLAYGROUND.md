# Playground

Each experiment has its own route and client chunk. The index is at `/playground`. Sample inputs and simulated devices are educational examples.

| Experiment | Route suffix | What it calculates |
| --- | --- | --- |
| Sorting | `/sorting` | Bubble, insertion, merge and quick sort operation traces |
| Pathfinding | `/pathfinding` | BFS, Dijkstra and A* over an editable grid |
| Networks | `/network` | Reachable shortest hop paths over simulated device connections |
| Databases | `/database` | A local relational model with primary, foreign and junction keys |
| HTTP | `/api` | JSON requests and real status codes on a fixed local API endpoint |
| Number systems | `/binary` | Exact integer conversion with arbitrary precision and digit steps |
| Design | `/color` | Color contrast ratios and copyable gradient CSS |
| Typing | `/typing` | Words per minute, accuracy, time and a browser-local best |
| Circuit Snake | `/snake` | A scored original browser game with keyboard and touch controls |

The experiments use fixed logic, local inputs and bounded controls. They do not run visitor code or make requests to arbitrary destinations. Sorting and pathfinding support pause and reduced-motion results. Publish a `playground` entry with an experiment slug to customize its listing or set its stage to `Disabled`.
