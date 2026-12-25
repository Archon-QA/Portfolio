
"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  BlueprintStage,
  type BlueprintGraphData,
  type StageBounds,
} from "@/components/shared/blueprint";

import {
  getBranchGroup,
  getDirectConnection,
  type RoutedConnection,
} from "./utils";

interface ArchitectureCanvasProps {
  data: BlueprintGraphData;
}

interface CanvasSize {
  width: number;
  height: number;
}

export default function ArchitectureCanvas({
  data,
}: ArchitectureCanvasProps) {
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const stageRefs = useRef(
    new Map<string, HTMLDivElement>()
  );

  const [stageBounds, setStageBounds] = useState<
    Record<string, StageBounds>
  >({});

  const [canvasSize, setCanvasSize] = useState<CanvasSize>({
    width: 0,
    height: 0,
  });

  useLayoutEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const observers: ResizeObserver[] = [];

    const measureCanvas = () => {
      const rect = canvas.getBoundingClientRect();

      setCanvasSize({
        width: rect.width,
        height: rect.height,
      });
    };

    const measureStage = (
      id: string,
      element: HTMLDivElement
    ) => {
      const canvasRect = canvas.getBoundingClientRect();
      const stageRect = element.getBoundingClientRect();

      const bounds: StageBounds = {
        id,
        x: stageRect.left - canvasRect.left,
        y: stageRect.top - canvasRect.top,
        width: stageRect.width,
        height: stageRect.height,
      };

      setStageBounds((current) => {
        const previous = current[id];

        if (
          previous &&
          previous.x === bounds.x &&
          previous.y === bounds.y &&
          previous.width === bounds.width &&
          previous.height === bounds.height
        ) {
          return current;
        }

        return {
          ...current,
          [id]: bounds,
        };
      });
    };

    measureCanvas();

    const canvasObserver = new ResizeObserver(() => {
      measureCanvas();

      stageRefs.current.forEach((element, id) => {
        measureStage(id, element);
      });
    });

    canvasObserver.observe(canvas);
    observers.push(canvasObserver);

    stageRefs.current.forEach((element, id) => {
      measureStage(id, element);

      const observer = new ResizeObserver(() => {
        measureStage(id, element);
      });

      observer.observe(element);
      observers.push(observer);
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [data.stages]);

  // Group connections by their source stage.
  const connectionsBySource = data.connections.reduce<
    Record<string, typeof data.connections[number][]>
  >((groups, connection) => {
    groups[connection.from] ??= [];
    groups[connection.from].push(connection);
    return groups;
  }, {});

  const branchGroups = Object.entries(
    connectionsBySource
  ).flatMap(([sourceId, connections]) => {
    // Only group destinations positioned below the source.
    const source = stageBounds[sourceId];

    if (!source) return [];

    const downwardConnections = connections.filter(
      (connection) => {
        const target = stageBounds[connection.to];

        return target && target.y > source.y + source.height;
      }
    );

    const group = getBranchGroup(
      stageBounds,
      downwardConnections
    );

    return group ? [group] : [];
  });

  const groupedKeys = new Set(
    branchGroups.flatMap((group) =>
      group.destinationPaths.map(
        (connection) => connection.key
      )
    )
  );

  const regularConnections: RoutedConnection[] =
    data.connections.flatMap((connection) => {
      const key = `${connection.from}->${connection.to}`;

      if (groupedKeys.has(key)) return [];

      const source = stageBounds[connection.from];
      const target = stageBounds[connection.to];

      if (!source || !target) return [];

      // Outbound status updates: Omni -> IIB -> Partner Platforms.
      // Draw a separate outer route from IIB to Partner Platforms.
      if (
        connection.from === "iib" &&
        connection.to === "partner-platform"
      ) {
        const leftRail = 18;
        const sourceCenterY = source.y + source.height / 2;
        const targetCenterY = target.y + target.height / 2;

        return [{
          key,
          path: [
            `M ${source.x} ${sourceCenterY}`,
            `L ${leftRail} ${sourceCenterY}`,
            `L ${leftRail} ${targetCenterY}`,
            `L ${target.x} ${targetCenterY}`,
          ].join(" "),
        }];
      }

      // Omni -> IIB uses a side route to avoid the inbound connector.
      if (
        connection.from === "omni" &&
        connection.to === "iib"
      ) {
        const rightRail = canvasSize.width - 18;
        const sourceCenterY = source.y + source.height / 2;
        const targetCenterY = target.y + target.height / 2;

        return [{
          key,
          path: [
            `M ${source.x + source.width} ${sourceCenterY}`,
            `L ${rightRail} ${sourceCenterY}`,
            `L ${rightRail} ${targetCenterY}`,
            `L ${target.x + target.width} ${targetCenterY}`,
          ].join(" "),
        }];
      }

      return [{
        key,
        path: getDirectConnection(source, target),
      }];
    });

  return (
    <div className="w-full overflow-x-auto">
      <div
        ref={canvasRef}
        className="
          relative
          mx-auto
          grid
          min-h-[620px]
          min-w-[820px]
          grid-cols-5
          auto-rows-min
          gap-y-12
          px-8
          py-6
        "
      >
        <svg
          className="
            pointer-events-none
            absolute
            inset-0
            z-0
            h-full
            w-full
          "
          width={canvasSize.width}
          height={canvasSize.height}
          viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="architecture-arrowhead"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3.5"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path
                d="M 0 0 L 7 3.5 L 0 7 Z"
                className="fill-slate-400"
              />
            </marker>

            <marker
              id="architecture-outbound-arrowhead"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3.5"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <path
                d="M 0 0 L 7 3.5 L 0 7 Z"
                className="fill-violet-400"
              />
            </marker>
          </defs>

          {regularConnections.map((connection) => {
            const isOutbound =
              connection.key === "omni->iib" ||
              connection.key === "iib->partner-platform";

            return (
              <path
                key={connection.key}
                d={connection.path}
                fill="none"
                className={
                  isOutbound
                    ? "stroke-violet-400/70"
                    : "stroke-white/30"
                }
                strokeWidth={isOutbound ? 1.5 : 1.25}
                strokeDasharray={
                  isOutbound ? "5 4" : undefined
                }
                strokeLinecap="round"
                strokeLinejoin="round"
                markerEnd={
                  isOutbound
                    ? "url(#architecture-outbound-arrowhead)"
                    : "url(#architecture-arrowhead)"
                }
              />
            );
          })}

          {branchGroups.map((group) => (
            <g key={group.key}>
              <path
                d={group.trunkPath}
                fill="none"
                className="stroke-white/30"
                strokeWidth={1.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d={group.branchPath}
                fill="none"
                className="stroke-white/30"
                strokeWidth={1.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {group.destinationPaths.map((connection) => (
                <path
                  key={connection.key}
                  d={connection.path}
                  fill="none"
                  className="stroke-white/30"
                  strokeWidth={1.25}
                  strokeLinecap="round"
                  markerEnd="url(#architecture-arrowhead)"
                />
              ))}
            </g>
          ))}
        </svg>

        {data.stages.map((stage) => (
          <div
            key={stage.id}
            style={{
              gridColumn: stage.column,
              gridRow: stage.row,
            }}
            className="relative z-10 flex justify-center"
          >
            <BlueprintStage
              ref={(element) => {
                if (element) {
                  stageRefs.current.set(stage.id, element);
                } else {
                  stageRefs.current.delete(stage.id);
                }
              }}
              title={stage.title}
              subtitle={stage.subtitle}
              state={stage.state}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
