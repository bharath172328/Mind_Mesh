import { useEffect, useMemo, useState } from "react";
import {
  ReactFlow, Background, Controls, MiniMap,
  addEdge, useNodesState, useEdgesState,
  MarkerType
} from "@xyflow/react";
import {
  BrainCircuit, LayoutDashboard, Network, Plus, Search,
  Save, Trash2, FileText, Settings, Sparkles, ArrowLeft,
  Download, Upload, PanelRight, X, BookOpen,
  ChevronRight, Moon, Check, CircleHelp
} from "lucide-react";

const colors = ["#9b8cff", "#55d6be", "#ffbc70", "#ff78a9", "#69b8ff"];

const templates = [
  {
    id: "dbms",
    title: "Database Management",
    category: "Computer Science",
    description: "Explore databases, SQL, keys and normalization.",
    nodes: [
      { id: "a", position: { x: 300, y: 210 }, data: { label: "DBMS", description: "Database Management System", color: colors[0], tag: "Core concept" } },
      { id: "b", position: { x: 80, y: 80 }, data: { label: "SQL", description: "A language for querying and managing relational data.", color: colors[1], tag: "Language" } },
      { id: "c", position: { x: 520, y: 80 }, data: { label: "Keys", description: "Primary, foreign, candidate and super keys.", color: colors[2], tag: "Concept" } },
      { id: "d", position: { x: 80, y: 350 }, data: { label: "Normalization", description: "Organizes data to reduce redundancy.", color: colors[3], tag: "Technique" } },
      { id: "e", position: { x: 520, y: 350 }, data: { label: "Transactions", description: "ACID properties and reliable database operations.", color: colors[4], tag: "Concept" } }
    ],
    edges: [
      { id: "ab", source: "a", target: "b", label: "uses" },
      { id: "ac", source: "a", target: "c", label: "includes" },
      { id: "ad", source: "a", target: "d", label: "organizes" },
      { id: "ae", source: "a", target: "e", label: "supports" }
    ]
  },
  {
    id: "os",
    title: "Operating Systems",
    category: "Computer Science",
    description: "Understand processes, memory and file systems.",
    nodes: [
      { id: "a", position: { x: 300, y: 210 }, data: { label: "Operating System", description: "Manages hardware and software resources.", color: colors[0], tag: "Core concept" } },
      { id: "b", position: { x: 60, y: 80 }, data: { label: "Processes", description: "Program execution and process states.", color: colors[1], tag: "Module" } },
      { id: "c", position: { x: 540, y: 80 }, data: { label: "Memory", description: "Allocation, paging and virtual memory.", color: colors[2], tag: "Module" } },
      { id: "d", position: { x: 60, y: 350 }, data: { label: "File System", description: "Organizes and stores files.", color: colors[3], tag: "Module" } },
      { id: "e", position: { x: 540, y: 350 }, data: { label: "Scheduling", description: "Chooses which process gets CPU time.", color: colors[4], tag: "Algorithm" } }
    ],
    edges: [
      { id: "ab", source: "a", target: "b", label: "manages" },
      { id: "ac", source: "a", target: "c", label: "allocates" },
      { id: "ad", source: "a", target: "d", label: "organizes" },
      { id: "be", source: "b", target: "e", label: "uses" }
    ]
  },
  {
    id: "web",
    title: "Web Development",
    category: "Development",
    description: "Map frontend, backend, APIs and databases.",
    nodes: [
      { id: "a", position: { x: 300, y: 210 }, data: { label: "Web Development", description: "Building interactive websites and web applications.", color: colors[0], tag: "Core concept" } },
      { id: "b", position: { x: 60, y: 80 }, data: { label: "HTML & CSS", description: "Structure and presentation.", color: colors[1], tag: "Frontend" } },
      { id: "c", position: { x: 540, y: 80 }, data: { label: "JavaScript", description: "Programming language for web interactivity.", color: colors[2], tag: "Language" } },
      { id: "d", position: { x: 60, y: 350 }, data: { label: "React", description: "Component-based user interfaces.", color: colors[3], tag: "Library" } },
      { id: "e", position: { x: 540, y: 350 }, data: { label: "APIs", description: "Communication between software systems.", color: colors[4], tag: "Integration" } }
    ],
    edges: [
      { id: "ab", source: "a", target: "b", label: "structures" },
      { id: "ac", source: "a", target: "c", label: "powers" },
      { id: "cd", source: "c", target: "d", label: "enables" },
      { id: "ae", source: "a", target: "e", label: "connects" }
    ]
  }
];

const starter = () => ({
  id: crypto.randomUUID(),
  title: "My Knowledge Map",
  nodes: templates[0].nodes.map(n => ({ ...n, id: crypto.randomUUID(), position: { ...n.position }, data: { ...n.data } })),
  edges: []
});

function normalizeEdges(edges) {
  return edges.map(edge => ({
    ...edge,
    type: "smoothstep",
    animated: true,
    style: { stroke: "#7773c8", strokeWidth: 1.8 },
    labelStyle: { fill: "#ffffff", fontSize: 12, fontWeight: 600 },
    labelBgStyle: { fill: "#111426", fillOpacity: 0.95 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 4,
    markerEnd: { type: MarkerType.ArrowClosed, color: "#7773c8" }
  }));
}

function freshTemplate(template) {
  const ids = new Map(template.nodes.map(n => [n.id, crypto.randomUUID()]));
  return {
    id: crypto.randomUUID(),
    title: template.title,
    nodes: template.nodes.map(n => ({
      ...n,
      id: ids.get(n.id),
      position: { ...n.position },
      data: { ...n.data }
    })),
    edges: template.edges.map(e => ({
      ...e,
      id: crypto.randomUUID(),
      source: ids.get(e.source),
      target: ids.get(e.target)
    }))
  };
}

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const initial = useMemo(
    () => readStorage("mindmesh-current", starter()),
    []
  );
  const [title, setTitle] = useState(initial.title || "My Knowledge Map");
  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes || []);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges || []);
  const [page, setPage] = useState("dashboard");
  const [library, setLibrary] = useState(() => readStorage("mindmesh-library", []));
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [dark, setDark] = useState(true);
  const [showInspector, setShowInspector] = useState(true);

  const selectedNode = nodes.find(n => n.id === selectedId);
  const count = nodes.length;
  const connections = edges.length;

  useEffect(() => {
    localStorage.setItem("mindmesh-current", JSON.stringify({ title, nodes, edges }));
  }, [title, nodes, edges]);

  useEffect(() => {
    localStorage.setItem("mindmesh-library", JSON.stringify(library));
  }, [library]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  
const visibleNodes = useMemo(() => nodes.map(node => {
  const matched = query.trim() &&
    (
      (node.data.label || "") + " " +
      (node.data.description || "") + " " +
      (node.data.tag || "")
    ).toLowerCase().includes(query.toLowerCase());

  const color = node.data.color || "#9b8cff";

  return {
    ...node,
    style: {
      ...node.style,
      color: "#ffffff",
      border: `1px solid ${color}`,
      background: "linear-gradient(135deg, #201d3d, #121628)",
      boxShadow: `0 6px 24px #0005, 0 0 16px ${color}22`,
      opacity: query.trim() && !matched ? 0.18 : 1,
      transition: "opacity .25s ease"
    }
  };
}), [nodes, query]);


  const openGraph = (graph) => {
    setTitle(graph.title);
    setNodes(graph.nodes);
    setEdges(graph.edges);
    setSelectedId(null);
    setQuery("");
    setPage("editor");
  };

  const newMap = () => {
    const graph = {
      id: crypto.randomUUID(),
      title: "Untitled Knowledge Map",
      nodes: [{
        id: crypto.randomUUID(),
        position: { x: 280, y: 180 },
        data: { label: "Start here", description: "Add a note about your main idea.", color: colors[0], tag: "Main idea" }
      }],
      edges: []
    };
    openGraph(graph);
    setToast("New knowledge map created");
  };

  const loadTemplate = (template) => {
    openGraph(freshTemplate(template));
    setToast(`${template.title} template opened`);
  };

  const saveMap = () => {
    const snapshot = {
      id: crypto.randomUUID(),
      title: title.trim() || "Untitled Map",
      nodes: nodes.map(n => ({ ...n, style: undefined })),
      edges: edges.map(e => ({ ...e, style: undefined, labelStyle: undefined, labelBgStyle: undefined, markerEnd: undefined }))
    };
    setLibrary(old => {
      const existing = old.find(m => m.title === snapshot.title);
      return existing
        ? old.map(m => m.id === existing.id ? { ...snapshot, id: existing.id } : m)
        : [snapshot, ...old];
    });
    setToast("Knowledge map saved to your library");
  };

  const addNode = () => {
    const id = crypto.randomUUID();
    const node = {
      id,
      position: { x: 180 + Math.random() * 300, y: 120 + Math.random() * 260 },
      data: { label: "New concept", description: "", color: colors[nodes.length % colors.length], tag: "Concept" }
    };
    setNodes(old => [...old, node]);
    setSelectedId(id);
    setToast("Concept added — edit it in the inspector");
  };

  const updateSelected = (field, value) => {
    setNodes(old => old.map(n =>
      n.id === selectedId ? { ...n, data: { ...n.data, [field]: value } } : n
    ));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setNodes(old => old.filter(n => n.id !== selectedId));
    setEdges(old => old.filter(e => e.source !== selectedId && e.target !== selectedId));
    setSelectedId(null);
    setToast("Concept deleted");
  };

  const exportGraph = () => {
    const blob = new Blob([JSON.stringify({ title, nodes, edges }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, "-").toLowerCase() || "mindmesh"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast("Knowledge map exported");
  };

  const importGraph = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const graph = JSON.parse(reader.result);
        if (!Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
          throw new Error("Invalid graph");
        }
        openGraph({
          id: crypto.randomUUID(),
          title: graph.title || "Imported Knowledge Map",
          nodes: graph.nodes,
          edges: graph.edges
        });
        setToast("Knowledge map imported");
      } catch {
        setToast("Invalid JSON graph file");
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  };

  const navigation = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "editor", label: "Graph Studio", icon: Network },
    { id: "templates", label: "Templates", icon: BookOpen }
  ];

  return (
    <div className={`app-shell ${dark ? "dark" : "light"}`}>
      <aside className="sidebar">
        <button className="brand" onClick={() => setPage("dashboard")}>
          <span className="brand-mark"><BrainCircuit size={24} /></span>
          <span>mind<span className="brand-accent">mesh</span><small>KNOWLEDGE STUDIO</small></span>
        </button>

        <div className="side-label">WORKSPACE</div>
        <nav>
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => setPage(item.id)}>
                <Icon size={18} /> {item.label}
                {item.id === "editor" && <span className="nav-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="side-label library-label">YOUR LIBRARY</div>
        <button className="nav-item" onClick={() => setPage("editor")}>
          <FileText size={18} /> Current map
        </button>
        <div className="saved-list">
          {library.slice(0, 4).map(map => (
            <button className="saved-item" key={map.id} title={map.title} onClick={() => openGraph(map)}>
              <span className="saved-dot" /> <span>{map.title}</span>
            </button>
          ))}
          {!library.length && <p className="muted small side-empty">Saved maps appear here.</p>}
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={19} />
            <strong>Ideas, connected.</strong>
            <p>Turn scattered notes into a clear picture.</p>
          </div>
          <button className="nav-item" onClick={() => setDark(v => !v)}>
            <Moon size={18} /> {dark ? "Light appearance" : "Dark appearance"}
          </button>
          <div className="profile">
            <div className="avatar">M</div>
            <div><strong>My Workspace</strong><small>Personal account</small></div>
            <Settings size={16} className="profile-settings" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span><ChevronRight size={14} />
            <strong>{page === "dashboard" ? "Overview" : page === "templates" ? "Templates" : page === "concept" ? (selectedNode?.data.label || "Concept details") : "Graph Studio"}</strong>
          </div>
          <div className="top-actions">
            <div className="status"><span /> All changes saved</div>
            <button className="icon-button" title="Help" onClick={() => setToast("Tip: drag from a node handle to another node to connect concepts.")}><CircleHelp size={18} /></button>
            <div className="avatar top-avatar">M</div>
          </div>
        </header>

        {page === "dashboard" && (
          <section className="page-content fade-in">
            <div className="hero">
              <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
              <div className="hero-copy">
                <div className="eyebrow"><Sparkles size={14} /> YOUR IDEAS, IN A NEW DIMENSION</div>
                <h1>Think in connections.<br /><span>See the bigger picture.</span></h1>
                <p>Build a living map of your knowledge. Connect concepts, discover relationships, and make complex ideas feel simple.</p>
                <div className="hero-buttons">
                  <button className="primary-button" onClick={newMap}><Plus size={18} /> Create knowledge map</button>
                  <button className="secondary-button" onClick={() => setPage("templates")}>Explore templates <ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="hero-visual">
                <div className="visual-ring ring-one" /><div className="visual-ring ring-two" />
                <div className="visual-line line-a" /><div className="visual-line line-b" />
                <div className="visual-node central-node"><BrainCircuit size={26} /><span>IDEAS</span></div>
                <div className="visual-node node-a"><span className="tiny-dot" />Learn</div>
                <div className="visual-node node-b"><span className="tiny-dot mint" />Connect</div>
                <div className="visual-node node-c"><span className="tiny-dot orange" />Create</div>
                <div className="visual-node node-d"><span className="tiny-dot pink" />Discover</div>
              </div>
            </div>

            <div className="section-heading">
              <div><h2>Your knowledge space</h2><p>Everything starts with a single idea.</p></div>
              <button className="text-button" onClick={() => setPage("templates")}>Browse templates <ChevronRight size={15} /></button>
            </div>

            <div className="stats-grid">
              <div className="stat-card"><span className="stat-icon purple"><Network size={19} /></span><div><small>Current concepts</small><strong>{count}</strong><span className="stat-note">In your active map</span></div></div>
              <div className="stat-card"><span className="stat-icon mint"><PanelRight size={19} /></span><div><small>Relationships</small><strong>{connections}</strong><span className="stat-note">Connected ideas</span></div></div>
              <div className="stat-card"><span className="stat-icon orange"><Save size={19} /></span><div><small>Saved maps</small><strong>{library.length}</strong><span className="stat-note">In your library</span></div></div>
            </div>

            <div className="section-heading">
              <div><h2>Start with a template</h2><p>Jump into a subject and make it your own.</p></div>
            </div>
            <div className="template-grid">
              {templates.map((t, i) => (
                <button className="template-card" key={t.id} onClick={() => loadTemplate(t)}>
                  <div className={`template-art art-${i}`}>
                    <div className="art-center">{i === 0 ? "DBMS" : i === 1 ? "OS" : "WEB"}</div>
                    <span className="art-node an-1" /><span className="art-node an-2" /><span className="art-node an-3" />
                    <span className="art-connector ac-1" /><span className="art-connector ac-2" /><span className="art-connector ac-3" />
                  </div>
                  <div className="template-meta"><div><h3>{t.title}</h3><p>{t.description}</p></div><ChevronRight size={17} /></div>
                  <span className="category-pill">{t.category}</span>
                </button>
              ))}
            </div>

            {library.length > 0 && <>
              <div className="section-heading"><div><h2>Recently saved</h2><p>Pick up where you left off.</p></div></div>
              <div className="saved-grid">
                {library.map(map => (
                  <button className="saved-card" key={map.id} onClick={() => openGraph(map)}>
                    <span className="saved-card-icon"><Network size={20} /></span>
                    <span className="saved-card-text"><strong>{map.title}</strong><small>{map.nodes.length} concepts · {map.edges.length} connections</small></span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            </>}
          </section>
        )}

        {page === "templates" && (
          <section className="page-content fade-in">
            <div className="page-title-row">
              <div><div className="eyebrow"><Sparkles size={14} /> READY-MADE STARTING POINTS</div><h1>Template gallery</h1><p>Start with a map, then make the connections your own.</p></div>
              <button className="primary-button" onClick={newMap}><Plus size={17} /> Blank map</button>
            </div>
            <div className="template-grid template-grid-large">
              {templates.map((t, i) => (
                <button className="template-card" key={t.id} onClick={() => loadTemplate(t)}>
                  <div className={`template-art art-${i} large-art`}>
                    <div className="art-center">{i === 0 ? "DBMS" : i === 1 ? "OS" : "WEB"}</div>
                    <span className="art-node an-1" /><span className="art-node an-2" /><span className="art-node an-3" />
                    <span className="art-connector ac-1" /><span className="art-connector ac-2" /><span className="art-connector ac-3" />
                  </div>
                  <div className="template-meta"><div><h3>{t.title}</h3><p>{t.description}</p></div><ChevronRight size={17} /></div>
                  <span className="category-pill">{t.category}</span>
                  <span className="template-open">Use this template <ChevronRight size={14} /></span>
                </button>
              ))}
            </div>
          </section>
        )}

        {page === "concept" && selectedNode && (
          <section className="page-content concept-page fade-in">
            <div className="concept-page-toolbar">
              <button className="secondary-button" onClick={() => setPage("editor")}><ArrowLeft size={16} /> Back to knowledge map</button>
              <button className="primary-button" onClick={() => setPage("editor")}><FileText size={16} /> Edit concept</button>
            </div>

            <article className="concept-detail-card">
              <div className="concept-detail-topline">
                <span className="concept-detail-icon" style={{ "--node-color": selectedNode.data.color || colors[0] }}><Network size={26} /></span>
                <span className="category-pill">{selectedNode.data.tag || "Concept"}</span>
              </div>
              <p className="eyebrow"><BookOpen size={14} /> CONCEPT DETAILS</p>
              <h1>{selectedNode.data.label || "Untitled concept"}</h1>
              <div className="concept-detail-divider" />
              <h3>About this concept</h3>
              <p className="concept-description">
                {selectedNode.data.description?.trim() || "No information has been added to this concept yet. Open Edit concept to add your notes and description."}
              </p>
              <div className="concept-detail-meta">
                <div><span>Category</span><strong>{selectedNode.data.tag || "Not specified"}</strong></div>
                <div><span>Connections</span><strong>{edges.filter(e => e.source === selectedId || e.target === selectedId).length}</strong></div>
                <div><span>Concept ID</span><strong>{selectedId?.slice(0, 8) || "—"}</strong></div>
              </div>
              {(() => {
                const related = edges.filter(e => e.source === selectedId || e.target === selectedId).map(edge => {
                  const otherId = edge.source === selectedId ? edge.target : edge.source;
                  const otherNode = nodes.find(n => n.id === otherId);
                  return otherNode ? { edge, node: otherNode, relationship: edge.label || "related to" } : null;
                }).filter(Boolean);
                return related.length > 0 && (
                  <div className="concept-related-section">
                    <h3>Connected concepts</h3>
                    <div className="concept-related-list">
                      {related.map(({ edge, node, relationship }) => (
                        <button className="concept-related-item" key={edge.id} onClick={() => setSelectedId(node.id)}>
                          <span className="related-node-dot" style={{ "--node-color": node.data.color || colors[0] }} />
                          <span className="related-node-text"><strong>{node.data.label || "Untitled concept"}</strong><small>{relationship}</small></span>
                          <ChevronRight size={17} />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </article>
          </section>
        )}

        {page === "concept" && !selectedNode && (
          <section className="page-content fade-in">
            <h2>Concept not found</h2>
            <p>This concept may have been deleted.</p>
            <button className="primary-button" onClick={() => setPage("editor")}><ArrowLeft size={16} /> Back to knowledge map</button>
          </section>
        )}

        {page === "editor" && (
          <section className="editor-page fade-in">
            <div className="editor-toolbar">
              <div className="editor-title">
                <button className="icon-button" title="Back to overview" onClick={() => setPage("dashboard")}><ArrowLeft size={18} /></button>
                <input className="title-input" value={title} onChange={e => setTitle(e.target.value)} aria-label="Knowledge map title" />
                <span className="editing-badge"><span /> Editing</span>
              </div>
              <div className="editor-actions">
                <label className="search-box"><Search size={16} /><input placeholder="Find a concept..." value={query} onChange={e => setQuery(e.target.value)} /><kbd>⌘ K</kbd></label>
                <button className="icon-button" title="Export JSON" onClick={exportGraph}><Download size={17} /></button>
                <label className="icon-button upload-button" title="Import JSON"><Upload size={17} /><input type="file" accept=".json,application/json" onChange={importGraph} /></label>
                <button className="secondary-button save-button" onClick={saveMap}><Save size={16} /> Save map</button>
              </div>
            </div>

            <div className="editor-subbar">
              <div className="map-info"><span className="map-status-dot" /> Knowledge canvas <span className="subbar-divider">/</span> {count} concepts <span className="subbar-divider">·</span> {connections} connections</div>
              <div className="subbar-actions">
                <button className="subbar-button" onClick={addNode}><Plus size={15} /> Add concept</button>
                <button className={`subbar-button ${showInspector ? "subbar-active" : ""}`} onClick={() => setShowInspector(v => !v)}><PanelRight size={15} /> Inspector</button>
              </div>
            </div>

            <div className={`graph-workspace ${showInspector ? "" : "inspector-hidden"}`}>
              <div className="graph-canvas">
                {nodes.length === 0 && (
                  <div className="empty-canvas">
                    <div className="empty-icon"><Network size={30} /></div>
                    <h3>Your canvas is ready</h3><p>Add a concept to begin connecting ideas.</p>
                    <button className="primary-button" onClick={addNode}><Plus size={16} /> Add first concept</button>
                  </div>
                )}
                <ReactFlow
                  nodes={visibleNodes}
                  edges={normalizeEdges(edges)}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={(connection) => {
                    const label = window.prompt(
                      "Enter a name for this connection:",
                      "related to"
                    );

                    if (label === null) return;

                    setEdges(old => addEdge({
                      ...connection,
                      id: crypto.randomUUID(),
                      label: label.trim() || "related to",
                      type: "smoothstep",
                      animated: true,
                      style: { stroke: "#7773c8", strokeWidth: 1.8 },
                      labelStyle: {
                        fill: "#ffffff",
                        fontSize: 12,
                        fontWeight: 600
                      },
                      labelBgStyle: {
                        fill: "#111426",
                        fillOpacity: 0.95
                      },
                      labelBgPadding: [6, 3],
                      labelBgBorderRadius: 4,
                      markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color: "#7773c8"
                      }
                    }, old));
                  }}
                  onNodeClick={(_, node) => { setSelectedId(node.id); setPage("concept"); }}
                  onPaneClick={() => setSelectedId(null)}
                  onEdgeClick={(_, edge) => setToast(`Connection selected: ${edge.label || "related to"}. Select a concept to edit its details.`)}
                  fitView
                  fitViewOptions={{ padding: 0.25 }}
                  deleteKeyCode={["Backspace", "Delete"]}
                  nodesConnectable
                  elementsSelectable
                  snapToGrid
                  snapGrid={[16, 16]}
                  defaultEdgeOptions={{ type: "smoothstep", animated: true }}
                >
                  <Background color="#7773c8" gap={24} size={1} />
                  <Controls />
                  <MiniMap
                    nodeColor={node => node.data?.color || "#7773c8"}
                    maskColor="rgba(8, 10, 20, 0.76)"
                    pannable
                    zoomable
                  />
                </ReactFlow>
                <div className="canvas-hint"><span className="hint-dot" /> Drag nodes to organize <span>·</span> Connect handles to link ideas</div>
              </div>

              {showInspector && <aside className="inspector">
                <div className="inspector-heading"><div><PanelRight size={17} /><strong>Inspector</strong></div><button className="icon-button compact" onClick={() => setShowInspector(false)}><X size={16} /></button></div>
                {selectedNode ? (
                  <div className="inspector-content">
                    <div className="inspector-node-icon" style={{ "--node-color": selectedNode.data.color || colors[0] }}><Network size={23} /></div>
                    <label className="field-label">CONCEPT TITLE</label>
                    <input className="field-input" value={selectedNode.data.label || ""} onChange={e => updateSelected("label", e.target.value)} />
                    <label className="field-label">DESCRIPTION / NOTES</label>
                    <textarea className="field-input note-input" rows="5" placeholder="Write down what this concept means..." value={selectedNode.data.description || ""} onChange={e => updateSelected("description", e.target.value)} />
                    <label className="field-label">CATEGORY TAG</label>
                    <input className="field-input" value={selectedNode.data.tag || ""} onChange={e => updateSelected("tag", e.target.value)} placeholder="e.g. Important concept" />
                    <label className="field-label">NODE COLOR</label>
                    <div className="color-options">
                      {colors.map(color => <button key={color} className={`color-choice ${selectedNode.data.color === color ? "chosen" : ""}`} style={{ "--swatch": color }} onClick={() => updateSelected("color", color)} aria-label={`Choose ${color}`} />)}
                    </div>
                    <div className="node-detail-stats"><div><small>Connections</small><strong>{edges.filter(e => e.source === selectedId || e.target === selectedId).length}</strong></div><div><small>Node ID</small><strong>{selectedId.slice(0, 8)}</strong></div></div>
                    <button className="danger-button" onClick={deleteSelected}><Trash2 size={16} /> Delete concept</button>
                    <p className="inspector-tip"><Sparkles size={14} /> Tip: drag from a small handle on a node to connect it to another concept.</p>
                  </div>
                ) : (
                  <div className="inspector-empty">
                    <div className="inspector-empty-icon"><Network size={25} /></div>
                    <h3>No concept selected</h3>
                    <p>Select a node on the canvas to edit its title, notes, category, and color.</p>
                    <button className="secondary-button full-button" onClick={addNode}><Plus size={16} /> Add a concept</button>
                    <div className="inspector-tip"><Sparkles size={14} /> Create connections by dragging between node handles.</div>
                  </div>
                )}
              </aside>}
            </div>
          </section>
        )}
      </main>

      {toast && <div className="toast"><span className="toast-check"><Check size={15} /></span>{toast}</div>}
    </div>
  );
}