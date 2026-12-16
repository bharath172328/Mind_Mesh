# MindMesh

MindMesh is a visual knowledge-mapping workspace for turning notes and concepts into connected, interactive graphs. Create a map from scratch or start with a subject template, then organize ideas and explore how they relate.

## Features

- Create, edit, move, and delete concepts on an interactive graph canvas.
- Add labeled connections between concepts by dragging between node handles.
- Edit each concept's title, notes, category tag, and color in the inspector.
- Search concept titles, notes, and tags to highlight matching nodes.
- Start from templates for Database Management, Operating Systems, and Web Development.
- Save maps to a personal library and reopen them later.
- Import and export maps as JSON files.
- Switch between dark and light appearance.
- Automatically preserve the active map and saved library in browser local storage.
- Zoom, pan, and use the minimap and canvas controls to navigate larger graphs.
- View concept and relationship counts from the overview and graph workspace.
- View an individual concept's details, including its category and number of connections.

## Explore the workspace

MindMesh is organized around three areas:

- **Overview** provides a summary of the active map and saved library, along with quick access to the starter templates.
- **Graph Studio** is the interactive canvas for arranging concepts and relationships. Select a concept to open its details and editing controls.
- **Templates** offers example maps that can be used as starting points and then edited like any other map.

### Tips for building a map

- Give concepts short, recognizable titles so the graph stays easy to scan.
- Use notes for definitions or context, and category tags to group related concepts.
- Label connections with a relationship such as “depends on,” “includes,” or “supports.”
- Use the search field to highlight matching concepts while keeping the rest of the map in view.
- Save important work to the library, and export a JSON copy for a portable backup.

## Getting started

### Requirements

- Node.js and npm

### Install and run

From the project directory:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Using MindMesh

1. Choose **Create knowledge map** for a blank map, or open **Templates** to begin with example concepts.
2. In **Graph Studio**, add concepts and select one to edit its details in the inspector.
3. Drag a connection handle from one concept to another and enter a label for the relationship.
4. Use the search field to find concepts, and **Save map** to add the current map to your library.
5. Use the import and export buttons to exchange maps as JSON files.

The current map and library are stored in the browser's local storage for the active browser profile. Export maps you want to back up or move to another browser.

### Import and export

Use the **Export JSON** control in Graph Studio to download the active map, or **Import JSON** to load a map from a file. An exported map contains its title, concepts (nodes), and relationships (edges). Keep the JSON file intact when moving or backing up a map.

Imported files must be valid JSON and include `nodes` and `edges` arrays. MindMesh reports an error in the app if the file cannot be parsed or does not include those arrays.

### Local storage and privacy

MindMesh stores the active map and saved library in the browser's local storage. This lets you return to your work in the same browser profile without setting up an account. Local storage is specific to the browser and device; it is not a cloud backup and may be cleared by browser settings. Export maps you want to keep or transfer.

## Project structure

```text
mindmesh/
├── index.html          # Vite HTML entry point
├── package.json        # Dependencies and npm scripts
├── public/             # Static public assets
└── src/
    ├── App.jsx         # Main application and graph interactions
    ├── App.css         # Application layout and component styles
    ├── index.css       # Global styles
    ├── main.jsx        # React entry point
    └── assets/         # Images and bundled assets
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint across the project. |

To verify a production build, run:

```bash
npm run build
```

Vite writes the generated site to `dist/`. To serve that build locally, run `npm run preview`.

## Built with

- React
- Vite
- [@xyflow/react](https://reactflow.dev/) for the interactive graph canvas
- [Lucide](https://lucide.dev/) icons
