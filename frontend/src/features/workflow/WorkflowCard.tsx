import type { ReactNode } from "react";
import { FileAudio } from "lucide-react";

import Card from "../../components/ui/Card";

interface WorkflowCardProps {
  children: ReactNode;
}

export default function WorkflowCard({ children }: WorkflowCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <FileAudio size={18} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">
            Create a new document
          </h3>

          <p className="mt-0.5 text-xs text-slate-500">
            Start with an audio recording or an existing audio file.
          </p>
        </div>
      </div>

      <div className="space-y-6 p-5 md:p-6">{children}</div>
    </Card>
  );
}
