"use client";

import { BaseEdge, getStraightPath, type EdgeProps } from "@xyflow/react";
import type { TreeEdge } from "@/lib/layout-engine";

export function MarriageEdge({ sourceX, sourceY, targetX, targetY, data, style }: EdgeProps<TreeEdge>) {
  const [path] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  const junctionX = data?.junctionX ?? (sourceX + targetX) / 2;
  const marriageY = (sourceY + targetY) / 2;
  const junctionStem = data?.junctionY === undefined ? "" : ` M ${junctionX} ${marriageY} V ${data.junctionY}`;
  return <BaseEdge path={`${path}${junctionStem}`} style={style} className="marriage-path" />;
}

export function FamilyEdge({ sourceX, sourceY, targetX, targetY, data, style }: EdgeProps<TreeEdge>) {
  const railY = data?.railY ?? (sourceY + targetY) / 2;
  const path = `M ${sourceX} ${sourceY} V ${railY} H ${targetX} V ${targetY}`;
  return <BaseEdge path={path} style={style} className="edge-path" />;
}

export const edgeTypes = { family: FamilyEdge, marriage: MarriageEdge };

