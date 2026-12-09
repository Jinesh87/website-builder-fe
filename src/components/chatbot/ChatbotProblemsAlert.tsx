import type { ReactNode } from "react";
import type { ChatbotProblem } from "../../api/chatbot.ts";
import FormAlert from "../ui/FormAlert.tsx";

/** Red warning that a live chatbot can't reply (or answers poorly), one line per problem, with optional actions. */
export default function ChatbotProblemsAlert({
  problems,
  title = "Your chatbot isn't working properly",
  actions,
}: {
  problems: ChatbotProblem[];
  title?: string;
  actions?: ReactNode;
}) {
  if (!problems.length) return null;
  return (
    <FormAlert status="danger" title={title}>
      <ul className="list-disc space-y-0.5 pl-4">
        {problems.map((problem) => (
          <li key={problem.code}>{problem.message}</li>
        ))}
      </ul>
      {actions && <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">{actions}</span>}
    </FormAlert>
  );
}
