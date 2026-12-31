import { request } from "./http.ts";
import type { ProjectStageStatus } from "./project-runs.ts";

/** An open project stage given to the staff member who is signed in. */
export type MyStage = {
  id: string;
  name: string;
  status: ProjectStageStatus;
  dueOn: string | null;
  late: boolean;
  tasks: number;
  tasksDone: number;
  project: { id: string; code: string; name: string; customerName: string | null };
  website: { id: string; name: string };
};
/** websites: where they can open Projects. */
export type MyWork = { websites: { id: string; name: string }[]; stages: MyStage[] };

export const myWorkApi = { get: () => request<MyWork>("/account/my-work") };
