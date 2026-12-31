"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Background, Controls, MiniMap, ReactFlow, ReactFlowProvider, useReactFlow, type NodeChange, type NodeTypes } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { layoutFamilyTree, type PersonNodeData } from "@/lib/layout-engine";
import { deriveGenerations } from "@/lib/family-graph";
import { useFamilyStore } from "@/stores/family-store";
import { PersonNode, JunctionNode } from "./nodes";
import { edgeTypes } from "./edges";
import Link from "next/link";
import { Search, RotateCcw } from "lucide-react";
import type { Person } from "@/types/family";
import { MemberDrawer } from "./member-drawer";
import { MemberDialog } from "./member-dialog";
import { useFamilySync } from "@/hooks/use-family-sync";
import { useShallow } from "zustand/react/shallow";

const nodeTypes: NodeTypes = { person: PersonNode, junction: JunctionNode };

type TreeViewportProps = {
  canEdit: boolean;
  search: string;
  generationFilter?: number;
  collapsedPersonIds: Set<string>;
  layoutEditMode: boolean;
};

function TreeViewport({ search, generationFilter, collapsedPersonIds, layoutEditMode, canEdit }: TreeViewportProps) {
  const { fitView, setCenter } = useReactFlow();
  const data = useFamilyStore(useShallow((state) => ({ persons: Array.isArray(state.persons) ? state.persons : [], familyUnits: Array.isArray(state.familyUnits) ? state.familyUnits : [], rootFamilyUnitId: state.rootFamilyUnitId ?? "", simulation: state.simulation })));
  const selectedPersonId = useFamilyStore((state) => state.selectedPersonId);
  const selectPerson = useFamilyStore((state) => state.selectPerson);
  const [dialog, setDialog] = useState<{ mode: "spouse" | "child" | "edit" | "relationship"; person?: Person }>();
  const [manualPositions, setManualPositions] = useState<Record<string, { x: number; y: number }>>({});
  const shellRef = useRef<HTMLDivElement>(null);
  const layout = useMemo(() => layoutFamilyTree(data), [data]);
  const hiddenByCollapse = useMemo(() => {
    const hidden = new Set<string>();
    const visit = (personId: string, seen = new Set<string>()) => {
      if (seen.has(personId)) return;
      seen.add(personId);
      data.familyUnits.filter((unit) => unit.partnerIds.includes(personId)).forEach((unit) => unit.childIds.forEach((childId) => { hidden.add(childId); visit(childId, seen); }));
    };
    collapsedPersonIds.forEach((personId) => visit(personId));
    return hidden;
  }, [collapsedPersonIds, data.familyUnits]);
  const nodes = useMemo(() => layout.nodes.map((node) => {
    if (node.type !== "person") return node;
    const personData = node.data as PersonNodeData;
    const searchTerm = search.toLocaleLowerCase();
    const matchesSearch = !search || personData.fullName.toLocaleLowerCase().includes(searchTerm) || Boolean(personData.nickname?.toLocaleLowerCase().includes(searchTerm));
    const matchesGeneration = !generationFilter || personData.generation === generationFilter;
    return { ...node, position: manualPositions[node.id] ?? node.position, data: { ...personData, selected: node.id === selectedPersonId }, hidden: !matchesSearch || !matchesGeneration || hiddenByCollapse.has(node.id) };
  }), [generationFilter, hiddenByCollapse, layout.nodes, manualPositions, search, selectedPersonId]);
  const selected = data.persons.find((person) => person.id === selectedPersonId);
  const onNodeClick = useCallback((_: React.MouseEvent, node: { id: string; type?: string }) => { if (node.type === "person") selectPerson(node.id); }, [selectPerson]);
  const onNodesChange = useCallback((changes: NodeChange[]) => { setManualPositions((current) => { const next = { ...current }; changes.forEach((change) => { if (change.type === "position" && change.position) next[change.id] = change.position; }); return next; }); }, []);
  useEffect(() => { const timer = setTimeout(() => fitView({ padding: .08, minZoom: .42, maxZoom: 1.3, duration: 320 }), 50); return () => clearTimeout(timer); }, [layout.nodes.length, fitView]);
  useEffect(() => { const target = nodes.find((node) => node.id === selectedPersonId); if (target) setCenter(target.position.x + 72, target.position.y + 78, { zoom: .8, duration: 450 }); }, [nodes, selectedPersonId, setCenter]);
  const focusSelected = () => { const target = nodes.find((node) => node.id === selectedPersonId); if (target) setCenter(target.position.x + 72, target.position.y + 78, { zoom: .8, duration: 450 }); };
  const toggleFullscreen = () => { if (!document.fullscreenElement) void shellRef.current?.requestFullscreen(); else void document.exitFullscreen(); };
  const resetPositions = () => { setManualPositions({}); fitView({ padding: .08, minZoom: .42, maxZoom: 1.3, duration: 350 }); };
  return <div ref={shellRef} className="tree-shell tree-shell-wide"><ReactFlow nodes={nodes} edges={layout.edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} fitView fitViewOptions={{ padding: .08, minZoom: .42, maxZoom: 1.3 }} minZoom={.18} maxZoom={1.6} nodesDraggable={layoutEditMode} onNodesChange={layoutEditMode ? onNodesChange : undefined} onNodeClick={onNodeClick} onPaneClick={() => selectPerson(undefined)} proOptions={{ hideAttribution: true }}><Background color="#d9d9ce" gap={18} size={1} /><Controls showInteractive={false} /><MiniMap nodeColor={(node) => node.type === "junction" ? "#b89b63" : "#173d32"} maskColor="rgba(240,235,226,.7)" /></ReactFlow><div className="tree-floating-actions"><button className="toolbar-button" onClick={() => fitView({ padding: .08, minZoom: .42, maxZoom: 1.3, duration: 350 })}>Auto layout</button>{layoutEditMode && <button className="toolbar-button" onClick={resetPositions}>Reset posisi</button>}<button className="toolbar-button" onClick={toggleFullscreen}>Layar penuh</button></div><div className="tree-legend"><i /> Hubungan keluarga - klik kartu untuk detail</div>{selected && <MemberDrawer canEdit={canEdit} person={selected} onClose={() => selectPerson(undefined)} onAddSpouse={() => setDialog({ mode: "spouse", person: selected })} onAddChild={() => setDialog({ mode: "child", person: selected })} onEdit={() => setDialog({ mode: "edit", person: selected })} onEditRelationship={() => setDialog({ mode: "relationship", person: selected })} onFocus={focusSelected} />}{dialog && <MemberDialog mode={dialog.mode} person={dialog.person} onClose={() => setDialog(undefined)} />}</div>;
}

export function FamilyTreeCanvas() {
  const [search, setSearch] = useState("");
  const [generationFilter, setGenerationFilter] = useState<number>();
  const [collapsedPersonIds, setCollapsedPersonIds] = useState<Set<string>>(new Set());
  const [layoutEditMode, setLayoutEditMode] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const persons = useFamilyStore((state) => state.persons);
  const familyUnits = useFamilyStore((state) => state.familyUnits);
  const rootFamilyUnitId = useFamilyStore((state) => state.rootFamilyUnitId);
  const simulation = useFamilyStore((state) => state.simulation);
  const syncStatus = useFamilyStore((state) => state.syncStatus);
  const remoteError = useFamilyStore((state) => state.remoteError);
  const selectPerson = useFamilyStore((state) => state.selectPerson);
  useFamilySync();
  useEffect(() => { void fetch("/api/auth/status", { cache: "no-store" }).then((response) => response.ok ? response.json() : { canEdit: false }).then((body: { canEdit?: boolean }) => setCanEdit(Boolean(body.canEdit))).catch(() => setCanEdit(false)); }, []);
  const statusLabel = syncStatus === "remote" ? (canEdit ? "Akses edit aktif" : "Peta publik") : syncStatus === "loading" ? "Memuat peta publik" : remoteError?.includes("belum dikonfigurasi") ? "Isi .env.local" : "Sinkronisasi gagal";
  const generations = Array.from(new Set(Array.from(deriveGenerations({ persons, familyUnits, rootFamilyUnitId, simulation }).values()))).sort((a, b) => a - b);
  const searchResults = search.trim() ? persons.filter((person) => person.fullName.toLocaleLowerCase().includes(search.toLocaleLowerCase()) || Boolean(person.nickname?.toLocaleLowerCase().includes(search.toLocaleLowerCase()))).slice(0, 8) : [];
  const collapseAll = () => { const root = familyUnits.find((unit) => unit.id === rootFamilyUnitId); if (root) setCollapsedPersonIds(new Set(root.partnerIds)); };
  return <ReactFlowProvider><div className="tree-toolbar"><div className="toolbar-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama atau panggilan..." aria-label="Cari anggota keluarga" /></div><button className="toolbar-button" onClick={() => setSearch("")}><RotateCcw size={14} /> Reset pencarian</button><button className="toolbar-button" onClick={() => setGenerationFilter(undefined)}>Semua generasi</button>{generations.map((generation) => <button key={generation} className={`toolbar-chip ${generationFilter === generation ? "active" : ""}`} onClick={() => setGenerationFilter(generation)}>G{generation}</button>)}<button className="toolbar-button" onClick={collapseAll}>Ciutkan cabang</button><button className="toolbar-button" onClick={() => setCollapsedPersonIds(new Set())}>Buka semua</button>{canEdit && <><button className={`toolbar-button ${layoutEditMode ? "active" : ""}`} onClick={() => setLayoutEditMode((value) => !value)}>Atur posisi</button><button className="toolbar-button" onClick={() => { void fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.reload()); }}>Keluar edit</button></>}{!canEdit && <Link className="toolbar-button" href="/auth?next=/silsilah">Masuk untuk edit</Link>}<span className={`demo-badge ${syncStatus === "error" ? "sync-error" : ""}`} title={remoteError}>{statusLabel}</span></div>{search && <div className="search-result-strip">{searchResults.length ? searchResults.map((person) => <button key={person.id} onClick={() => { selectPerson(person.id); setGenerationFilter(undefined); setCollapsedPersonIds(new Set()); }}><strong>{person.fullName}</strong><span>Generasi {person.generation}</span></button>) : <span>Tidak ada anggota yang cocok.</span>}</div>}<TreeViewport search={search} generationFilter={generationFilter} collapsedPersonIds={collapsedPersonIds} layoutEditMode={layoutEditMode} canEdit={canEdit} /></ReactFlowProvider>;
}


