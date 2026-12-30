import { useState } from "react";
import type { ProjectPerson, WorkflowStage } from "../../api/projects.ts";
import StageCard from "./StageCard.tsx";
import { isStarted, type StageLock } from "./stage-locks.ts";
import { firstOn, moveStage } from "./workflow-draft.ts";

type Props = {
  stages: WorkflowStage[];
  people: ProjectPerson[];
  onChange: (update: (current: WorkflowStage[]) => WorkflowStage[]) => void;
  /** Only in a running project: what can't change on each stage. */
  locks?: Map<string, StageLock>;
  /** Stages can be switched off and kept (templates, new projects). */
  canSkip?: boolean;
};

/** The stages in order: drag or arrows to move, open one to change it. Used by templates and by single projects. */
export default function StageListEditor({ stages, people, onChange, locks, canSkip = true }: Props) {
  const [dragging, setDragging] = useState<string | null>(null);
  const first = firstOn(stages);
  // Started stages stay on top, so nothing moves above them.
  const fixed = stages.filter((stage) => isStarted(locks?.get(stage.id))).length;
  const move = (from: number, to: number) => {
    if (from >= fixed && to >= fixed) onChange((current) => moveStage(current, from, to));
  };

  return (
    <ol className="space-y-2">
      {stages.map((stage, index) => (
        <StageCard
          key={stage.id}
          stage={stage}
          index={index}
          canMoveUp={index > fixed}
          canMoveDown={index >= fixed && index < stages.length - 1}
          canRemove={stages.length > 1}
          canSkip={canSkip}
          lock={locks?.get(stage.id) ?? null}
          isFirstOn={index === first}
          people={people}
          onChange={(next) => onChange((current) => current.map((item) => (item.id === stage.id ? next : item)))}
          onMove={(to) => move(index, to)}
          onRemove={() => onChange((current) => current.filter((item) => item.id !== stage.id))}
          drag={{
            dragging: dragging === stage.id,
            onStart: () => setDragging(stage.id),
            onOver: () => {
              const from = stages.findIndex((item) => item.id === dragging);
              if (from >= 0 && from !== index) move(from, index);
            },
            onEnd: () => setDragging(null),
          }}
        />
      ))}
    </ol>
  );
}
