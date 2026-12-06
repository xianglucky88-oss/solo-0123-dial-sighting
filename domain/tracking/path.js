const skippedCost = 0.35;
const skipped = count => -skippedCost * count;

function transition(previous, current, config) {
  const steps = current.frame - previous.frame;
  const maximum = config.speed * (current.time - previous.time);
  const movement = Math.abs(current.offset - previous.offset);
  if (steps > config.gap + 1 || movement > maximum) return null;
  return skipped(steps - 1) - 0.18 * movement / maximum;
}

// Best prefix and suffix for every candidate. Their sum gives the best complete
// track constrained to pass through that candidate, using the same motion gate.
export function solveTrack(observations, config) {
  const nodes = observations.flatMap(({ candidates, time }, frame) => candidates.map(candidate => ({ ...candidate, time, frame })));
  const count = observations.length;
  let winner = null;
  let score = skipped(count);
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    node.forward = skipped(node.frame) + node.evidence;
    node.previous = null;
    for (let j = i - 1; j >= 0 && node.frame - nodes[j].frame <= config.gap + 1; j -= 1) {
      const previous = nodes[j];
      if (previous.frame === node.frame) continue;
      const cost = transition(previous, node, config);
      if (cost === null) continue;
      const next = previous.forward + cost + node.evidence;
      if (next > node.forward) {
        node.forward = next;
        node.previous = previous;
      }
    }
    const complete = node.forward + skipped(count - 1 - node.frame);
    if (complete > score) {
      score = complete;
      winner = node;
    }
  }
  for (let i = nodes.length - 1; i >= 0; i -= 1) {
    const node = nodes[i];
    node.backward = skipped(count - 1 - node.frame);
    for (let j = i + 1; j < nodes.length && nodes[j].frame - node.frame <= config.gap + 1; j += 1) {
      const next = nodes[j];
      if (next.frame === node.frame) continue;
      const cost = transition(node, next, config);
      if (cost !== null) node.backward = Math.max(node.backward, cost + next.evidence + next.backward);
    }
  }
  const chosen = new Map();
  for (let node = winner; node; node = node.previous) chosen.set(node.frame, node);
  const alternatives = new Map();
  for (const node of nodes) {
    if (node === chosen.get(node.frame)) continue;
    const complete = node.forward + node.backward;
    if (complete > (alternatives.get(node.frame)?.score ?? -Infinity)) {
      alternatives.set(node.frame, { angle: node.angle, score: complete });
    }
  }
  return { chosen, alternatives, score };
}
