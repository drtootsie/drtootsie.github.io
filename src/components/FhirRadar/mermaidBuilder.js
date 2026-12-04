/**
 * Converts a FHIR Radar `workflow_diagram` object ({ actors, steps }) into
 * a valid Mermaid `sequenceDiagram` definition.
 */

const sanitizeLabel = (value = '') =>
  String(value)
    .replace(/[\r\n]+/g, ' ')
    .replace(/;/g, ',')
    .replace(/#/g, '')
    .trim();

const slugifyId = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'actor';

export function buildMermaidSequenceDiagram(workflowDiagram) {
  if (!workflowDiagram) {
    return '';
  }

  const actors = workflowDiagram.actors || [];
  const steps = workflowDiagram.steps || [];

  if (actors.length === 0 && steps.length === 0) {
    return '';
  }

  const lines = ['sequenceDiagram', '  autonumber'];
  const nameToId = new Map();
  const idOrder = new Map();

  actors.forEach((actor, idx) => {
    const id = slugifyId(actor.id || actor.name || `actor_${idx + 1}`);
    const label = sanitizeLabel(actor.name || id);
    nameToId.set(actor.name, id);
    idOrder.set(id, idx);
    lines.push(`  participant ${id} as ${label}`);
  });

  const resolveActorId = (name) => {
    if (nameToId.has(name)) {
      return nameToId.get(name);
    }
    const id = slugifyId(name);
    nameToId.set(name, id);
    idOrder.set(id, idOrder.size);
    lines.push(`  participant ${id} as ${sanitizeLabel(name)}`);
    return id;
  };

  steps.forEach((step) => {
    const fromId = resolveActorId(step.from);
    const toId = resolveActorId(step.to);
    const fromIdx = idOrder.get(fromId) ?? 0;
    const toIdx = idOrder.get(toId) ?? 0;

    // Use dashed return arrow when returning to an earlier participant
    const arrow = toIdx < fromIdx ? '-->>' : '->>';
    const action = sanitizeLabel(step.action || '');
    const protocol = sanitizeLabel(step.protocol || '');
    const message = protocol ? `${action}<br/>[${protocol}]` : action;

    lines.push(`  ${fromId}${arrow}${toId}: ${message}`);
  });

  return lines.join('\n');
}
