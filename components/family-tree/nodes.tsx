"use client";
/* eslint-disable @next/next/no-img-element */

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { JunctionNodeData, PersonNodeData } from "@/lib/layout-engine";

export const PersonNode = memo(function PersonNode({ data, selected }: NodeProps & { data: PersonNodeData }) {
  const initials = data.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  return <div className={`person-card ${selected ? "selected" : ""}`}><Handle id="top" type="target" position={Position.Top} style={{ opacity: 0, pointerEvents: "none" }} /><Handle id="right" type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: "none" }} /><Handle id="bottom" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: "none" }} /><Handle id="left" type="target" position={Position.Left} style={{ opacity: 0, pointerEvents: "none" }} />{data.avatarUrl ? <img className="person-photo" src={data.avatarUrl} alt="" loading="lazy" /> : <div className="person-avatar">{initials}</div>}<div className="person-name">{data.fullName}</div></div>;
});

export const JunctionNode = memo(function JunctionNode({ data }: NodeProps & { data: JunctionNodeData }) {
  return <div className="junction-node" aria-label={`Junction ${data.familyUnitId}`}><Handle id="bottom" type="source" position={Position.Bottom} style={{ opacity: 0 }} /></div>;
});

