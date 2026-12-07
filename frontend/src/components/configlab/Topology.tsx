import type { PcConfigStep, PcPingStep, Step, TopoLink, TopoNode } from '../../types/configLab';

export interface TopologyProps {
  viewBox: string;
  nodes: TopoNode[];
  links: TopoLink[];
  steps: Step[];
  stepsDone: number[];
  currentStep: number;
  nodeIpLabels: Record<string, string>;
  onNodeClick: (nodeId: string) => void;
}

const NY = 115;
const ROUTER_R = 36;
const HOST_R = 21;
// A switch is a box, not a circle — the shape students see in every Cisco
// diagram. Slightly wider than tall so it reads as a rack device beside a
// router's circle.
const SWITCH_W = 40;
const SWITCH_H = 26;

/** Half-width used for link endpoints and shape sizing. */
function radiusOf(role: TopoNode['role']): number {
  if (role === 'router') return ROUTER_R;
  if (role === 'switch') return SWITCH_W;
  return HOST_R;
}

/** The networks a device sits between, left to right.
 *
 *  A router in the middle of a chain has a leg in two subnets, and the label
 *  under it used to show a single hand-written address — one leg, with no hint
 *  that the other existed. Lab 5's R2 read `10.0.0.2` while its `10.0.1.1` side
 *  went unmentioned. Deriving from `links` means both legs always appear and the
 *  label cannot drift from the topology it describes.
 *
 *  Subnets, not interface addresses: the per-interface IPs belong in the
 *  'ตาราง IP' tab, which builds them from the lab's own steps. Two links on the
 *  same subnet (a switch between a PC and its router) collapse to one entry. */
function subnetsAround(nodeId: string, nodes: TopoNode[], links: TopoLink[]): string[] {
  const xOf = (id: string) => nodes.find((n) => n.id === id)?.x ?? 0;
  const out: string[] = [];
  links
    .filter((lk) => lk.from === nodeId || lk.to === nodeId)
    .slice()
    .sort((a, b) => xOf(a.from === nodeId ? a.to : a.from) - xOf(b.from === nodeId ? b.to : b.from))
    .forEach((lk) => {
      if (lk.subnet && out.indexOf(lk.subnet) < 0) out.push(lk.subnet);
    });
  return out;
}

export function findPcStep(steps: Step[], pcId: string): PcConfigStep | null {
  return (steps.find((s): s is PcConfigStep => s.type === 'pcconfig' && s.router === pcId)) ?? null;
}
export function findPcPingStep(steps: Step[], pcId: string): PcPingStep | null {
  return (steps.find((s): s is PcPingStep => s.type === 'pcping' && s.router === pcId)) ?? null;
}

/** Pure SVG render of the lab's topology diagram. Colors come entirely from CSS
 * classes bound to var(--*) tokens (see configlab.css), so a theme toggle just
 * repaints — no getComputedStyle()-and-rebuild-the-string step like the vanilla
 * version needed. */
import { clickable as kbd } from '../../lib/clickable';
export default function Topology({ viewBox, nodes, links, steps, stepsDone, currentStep, nodeIpLabels, onNodeClick }: TopologyProps) {
  const curRouter = steps[currentStep - 1]?.router ?? '';
  const allDone = stepsDone.length >= steps.length;

  return (
    <svg viewBox={viewBox} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="ma" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path className="topo-arrow-default" d="M2 1L8 5L2 9" fill="none" strokeWidth="1.5" />
        </marker>
        <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path className="topo-arrow-green" d="M2 1L8 5L2 9" fill="none" strokeWidth="1.5" />
        </marker>
      </defs>

      {links.map((lk, i) => {
        const fn = nodes.find((n) => n.id === lk.from)!;
        const tn = nodes.find((n) => n.id === lk.to)!;
        const active = lk.activateOnSteps.every((id) => stepsDone.indexOf(id) >= 0);
        const x1 = fn.x + radiusOf(fn.role) + 2;
        const x2 = tn.x - radiusOf(tn.role) - 2;
        const mid = (x1 + x2) / 2;
        const dur = (0.9 + i * 0.2).toFixed(1);
        return (
          <g key={lk.from + '-' + lk.to}>
            <line
              x1={x1}
              y1={NY}
              x2={x2}
              y2={NY}
              className={'topo-link' + (active ? ' active' : '')}
              strokeWidth={active ? 2 : 1.5}
              markerEnd={active ? 'url(#mg)' : 'url(#ma)'}
            />
            <text x={mid} y={NY - 20} fontSize="13.5" textAnchor="middle" fontFamily="Cascadia Code,monospace" className={'topo-subnet-label' + (active ? ' active' : '')}>
              {lk.subnet}
            </text>
            {lk.if1 && (
              <text x={x1 + 4} y={NY + 25} fontSize="13.5" textAnchor="start" fontFamily="Cascadia Code,monospace" className="topo-if-label">
                {lk.if1}
              </text>
            )}
            {lk.if2 && (
              <text x={x2 - 4} y={NY + 25} fontSize="13.5" textAnchor="end" fontFamily="Cascadia Code,monospace" className="topo-if-label">
                {lk.if2}
              </text>
            )}
            {active && allDone && (
              <circle r="5.5" className="topo-dot" opacity=".85">
                <animateMotion dur={dur + 's'} repeatCount="indefinite" path={`M${x1},${NY} L${x2},${NY}`} />
              </circle>
            )}
          </g>
        );
      })}

      {nodes.map((n) => {
        const isR = n.role === 'router';
        const isSw = n.role === 'switch';
        // Only a host opens a PC dialog. A switch is configured from the
        // terminal like a router, so it must not become a clickable square.
        const isHost = n.role === 'host';
        const r = radiusOf(n.role);
        const isAct = n.id === curRouter;
        const pcCfgStep = isHost ? findPcStep(steps, n.id) : null;
        const pcPingStep = isHost ? findPcPingStep(steps, n.id) : null;
        const isConfigured = (pcCfgStep != null && stepsDone.indexOf(pcCfgStep.id) >= 0) || (pcPingStep != null && stepsDone.indexOf(pcPingStep.id) >= 0);
        const shapeClass = 'topo-shape' + (isAct ? ' active' : isConfigured ? ' configured' : isHost ? ' host' : '');
        const labelClass = 'topo-node-label' + (isR || isSw ? ' router' : isConfigured ? ' configured' : '');
        const clickable = pcCfgStep || pcPingStep;
        const handleClick = clickable ? () => onNodeClick(n.id) : undefined;
        return (
          <g key={n.id}>
            {isR ? (
              <circle cx={n.x} cy={NY} r={r} strokeWidth="1.5" className={shapeClass} />
            ) : isSw ? (
              <rect
                x={n.x - SWITCH_W}
                y={NY - SWITCH_H}
                width={SWITCH_W * 2}
                height={SWITCH_H * 2}
                rx="6"
                strokeWidth="1.5"
                className={shapeClass}
              />
            ) : (
              <rect
                x={n.x - r}
                y={NY - r}
                width={r * 2}
                height={r * 2}
                rx="4"
                strokeWidth="1.5"
                className={shapeClass}
                style={clickable ? { cursor: 'pointer' } : undefined}
                {...kbd(clickable && handleClick)}
              />
            )}
            <text
              x={n.x}
              y={NY - r - 9}
              fontSize="15.5"
              fontWeight="700"
              textAnchor="middle"
              fontFamily="Segoe UI,sans-serif"
              className={labelClass}
              style={clickable ? { cursor: 'pointer' } : undefined}
              {...kbd(clickable && handleClick)}
            >
              {n.id}
              {isConfigured ? ' ✓' : ''}
            </text>
            {/* A host has one link and one address worth knowing — the one you
                ping — so it keeps the lab's own label. Anything with a leg in
                more than one network lists those networks instead, one per
                line, so a two-sided device is never described by one side. */}
            {subnetsAround(n.id, nodes, links).length > 1 ? (
              subnetsAround(n.id, nodes, links).map((sub, i) => (
                <text
                  key={sub}
                  x={n.x}
                  y={NY + r + 19 + i * 16}
                  fontSize="12.5"
                  textAnchor="middle"
                  fontFamily="Cascadia Code,monospace"
                  className="topo-ip-label"
                >
                  {sub}
                </text>
              ))
            ) : (
              <text x={n.x} y={NY + r + 19} fontSize="13.5" textAnchor="middle" fontFamily="Cascadia Code,monospace" className="topo-ip-label">
                {nodeIpLabels[n.id]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
