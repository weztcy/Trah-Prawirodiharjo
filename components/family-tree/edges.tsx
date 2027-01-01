"use client";

import { BaseEdge, type EdgeProps } from "@xyflow/react";
import type { TreeEdge } from "@/lib/layout-engine";

export function MarriageEdge({ sourceX, sourceY, targetX, targetY, data, style }: EdgeProps<TreeEdge>) {
  const path = `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
  const junctionX = data?.junctionX ?? (sourceX + targetX) / 2;
  const marriageY = (sourceY + targetY) / 2;
  const junctionStem = data?.junctionY === undefined ? "" : ` M ${junctionX} ${marriageY} L ${junctionX} ${data.junctionY}`;
  const fullPath = `${path}${junctionStem}`;
  return <>
    <BaseEdge path={fullPath} style={style} className="marriage-path" />
    <path d={fullPath} className="marriage-highlight" aria-hidden="true" />
  </>;
}

export function FamilyEdge({ sourceX, sourceY, targetX, targetY, data, style }: EdgeProps<TreeEdge>) {
  const railY = data?.railY ?? (sourceY + targetY) / 2;
  const horizontalDirection = targetX >= sourceX ? 1 : -1;
  const startVerticalDirection = Math.sign(railY - sourceY) || 1;
  const endVerticalDirection = Math.sign(targetY - railY) || 1;
  const radius = Math.min(
    14,
    Math.abs(targetX - sourceX) / 2,
    Math.abs(railY - sourceY) / 2,
    Math.abs(targetY - railY) / 2,
  );

  const path = radius < 1
    ? `M ${sourceX} ${sourceY} L ${sourceX} ${railY} L ${targetX} ${railY} L ${targetX} ${targetY}`
    : [
        `M ${sourceX} ${sourceY}`,
        `L ${sourceX} ${railY - startVerticalDirection * radius}`,
        `Q ${sourceX} ${railY} ${sourceX + horizontalDirection * radius} ${railY}`,
        `L ${targetX - horizontalDirection * radius} ${railY}`,
        `Q ${targetX} ${railY} ${targetX} ${railY + endVerticalDirection * radius}`,
        `L ${targetX} ${targetY}`,
      ].join(" ");
  return <>
    <BaseEdge path={path} style={style} className="edge-path" />
    <path d={path} className="edge-path-highlight" aria-hidden="true" />
  </>;
}

export const edgeTypes = { family: FamilyEdge, marriage: MarriageEdge };
