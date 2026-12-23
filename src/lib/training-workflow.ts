import type { TrainingStatus } from "@/types/models.ts";

/** Steps of the training workflow, in order. */
export type WorkflowTab =
  | "selection"
  | "configuration"
  | "training"
  | "results";

/** What the main button of the training workflow does. */
export type PrimaryAction = "configure" | "start" | "view-results";

/**
 * Returns the model whose configuration is shown.
 *
 * Falls back to the first selected model, so the configuration step always
 * shows a form once at least one model is selected.
 */
export function resolveActiveModel(
  selectedModels: string[],
  activeModelId: string | null,
): string | null {
  if (activeModelId && selectedModels.includes(activeModelId)) {
    return activeModelId;
  }
  return selectedModels[0] ?? null;
}

/** Returns the selected model after `modelId`, or `null` if it is the last. */
export function nextModel(
  selectedModels: string[],
  modelId: string,
): string | null {
  const index = selectedModels.indexOf(modelId);
  return index === -1 ? null : selectedModels[index + 1] ?? null;
}

/** Returns the main action for a step, or `null` if the step has none. */
export function primaryAction(
  tab: WorkflowTab,
  status: TrainingStatus,
): PrimaryAction | null {
  switch (tab) {
    case "selection":
      return "configure";
    case "configuration":
      return "start";
    case "training":
      return status === "completed" ? "view-results" : "start";
    case "results":
      return null;
  }
}
