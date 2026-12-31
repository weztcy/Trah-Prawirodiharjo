"use client";

import { BaseEdge, getStraightPath, type EdgeProps } from "@xyflow/react";
import type { TreeEdge } from "@/lib/layout-engine";

export function MarriageEdge({ sourceX, sourceY, targetX, targetY, style }: EdgeProps<TreeEdge>) {
  const [path] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  return <BaseEdge path={path} style={style} className="marriage-path" />;
}

export function FamilyEdge({ sourceX, sourceY, targetX, targetY, data, style }: EdgeProps<TreeEdge>) {
  const railY = data?.railY ?? (sourceY + targetY) / 2;
  const railStart = data?.railStart ?? Math.min(sourceX, targetX);
  const railEnd = data?.railEnd ?? Math.max(sourceX, targetX);
  const rail = data?.drawRail ? ` M ${railStart} ${railY} H ${railEnd}` : "";
  const path = `M ${sourceX} ${sourceY} V ${railY}${rail} M ${targetX} ${railY} V ${targetY}`;
  return <BaseEdge path={path} style={style} className="edge-path" />;
}

export const edgeTypes = { family: FamilyEdge, marriage: MarriageEdge };

