import type { ReactNode } from "react";
import { Mic, Upload } from "lucide-react";

export type InputMode = "upload" | "record";

interface ModeButtonProps {
  isActive: boolean;
  disabled: boolean;
  icon: ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}

function ModeButton({
  isActive,
  disabled,
  icon,
  title,
  description,
  onClick,
}: ModeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-3 rounded-2xl border p-5 transition-all ${
        isActive
          ? "border-violet-500 bg-violet-50 text-violet-700 shadow-sm ring-2 ring-violet-100"
          : "border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:bg-violet-50/50"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {icon}

      <div className="text-left">
        <p className="font-semibold">{title}</p>
        <p className="text-xs opacity-70">{description}</p>
      </div>
    </button>
  );
}

interface InputModeSelectorProps {
  mode: InputMode;
  disabled: boolean;
  onChange: (mode: InputMode) => void;
}

export default function InputModeSelector({
  mode,
  disabled,
  onChange,
}: InputModeSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <ModeButton
        isActive={mode === "upload"}
        disabled={disabled}
        icon={<Upload size={20} />}
        title="Upload audio"
        description="Select an existing file"
        onClick={() => onChange("upload")}
      />

      <ModeButton
        isActive={mode === "record"}
        disabled={disabled}
        icon={<Mic size={20} />}
        title="Record audio"
        description="Use your microphone"
        onClick={() => onChange("record")}
      />
    </div>
  );
}
