"use client";
/* eslint-disable @next/next/no-img-element */

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { JunctionNodeData, PersonNodeData } from "@/lib/layout-engine";
import { getSimulationAvatarUrl } from "@/lib/profile-assets";

export const PersonNode = memo(function PersonNode({ data, selected }: NodeProps & { data: PersonNodeData }) {
  const initials = data.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  const onlineAvatarUrl = data.simulation ? getSimulationAvatarUrl(data.personId, data.gender) : data.avatarUrl;
  const fallbackAvatarUrl = data.avatarUrl;
  const generation = String(data.generation).padStart(2, "0");
  return <div className={`person-card ${selected ? "selected" : ""}`}><Handle id="top" type="target" position={Position.Top} style={{ opacity: 0, pointerEvents: "none" }} /><Handle id="right" type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: "none" }} /><Handle id="bottom" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: "none" }} /><Handle id="left" type="target" position={Position.Left} style={{ opacity: 0, pointerEvents: "none" }} /><div className="person-card-topline"><span>TRAH</span><span>GEN-{generation}</span></div><div className="person-photo-ring">{onlineAvatarUrl ? <img className="person-photo" src={onlineAvatarUrl} alt={`Foto profil ${data.fullName}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => { if (fallbackAvatarUrl && event.currentTarget.src !== fallbackAvatarUrl) event.currentTarget.src = fallbackAvatarUrl; }} /> : <div className="person-avatar">{initials}</div>}</div><div className="person-name">{data.fullName}</div><div className="person-card-rule" /></div>;
});

export const JunctionNode = memo(function JunctionNode({ data }: NodeProps & { data: JunctionNodeData }) {
  return <div className="junction-node" aria-label={`Junction ${data.familyUnitId}`}><Handle id="bottom" type="source" position={Position.Bottom} style={{ opacity: 0 }} /></div>;
});
