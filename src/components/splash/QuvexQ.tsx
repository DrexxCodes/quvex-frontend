import { LEAF, OPENING_VEIL, Q_VIEWBOX, RING, WALL_WITH_HOLE } from './q-paths';

/**
 * The vector Q. Everything that scales during the zoom lives in one group (`qs-zoom`) so a single transform flies the camera into the opening:
 * wall (with the opening cut out) -> veil (fades, easing the home page in) -> ring -> leaf.
 */
export function QuvexQ() {
  return (
    <svg className="qs-svg" viewBox={Q_VIEWBOX} aria-hidden="true" focusable="false">
      <g className="qs-zoom">
        <path className="qs-wall" d={WALL_WITH_HOLE} fillRule="evenodd" />
        <path className="qs-veil" d={OPENING_VEIL} />
        <path className="qs-ring" d={RING} fillRule="evenodd" />
        <path className="qs-leaf" d={LEAF} />
      </g>
    </svg>
  );
}
