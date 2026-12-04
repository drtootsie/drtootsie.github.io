import { describe, expect, it } from 'vitest';
import fhirRadar from '../data/fhir_radar.json';
import { buildMermaidSequenceDiagram } from '../components/FhirRadar/mermaidBuilder';

describe('buildMermaidSequenceDiagram', () => {
  it('returns empty string for missing or empty workflow data', () => {
    expect(buildMermaidSequenceDiagram(null)).toBe('');
    expect(buildMermaidSequenceDiagram({ actors: [], steps: [] })).toBe('');
  });

  it('generates valid Mermaid sequenceDiagram syntax for every FHIR Radar requirement', () => {
    expect(fhirRadar.requirements.length).toBeGreaterThan(0);

    for (const req of fhirRadar.requirements) {
      const mmd = buildMermaidSequenceDiagram(req.workflow_diagram);
      expect(mmd).toMatch(/^sequenceDiagram\n\s+autonumber/);

      for (const actor of req.workflow_diagram.actors) {
        expect(mmd).toContain(`participant ${actor.id} as `);
      }

      const arrowLines = mmd
        .split('\n')
        .filter((line) => line.includes('->>') || line.includes('-->>'));
      expect(arrowLines).toHaveLength(req.workflow_diagram.steps.length);
    }
  });
});
