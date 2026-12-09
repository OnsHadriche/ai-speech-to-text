import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";

interface AnalysisPromptProps {
  error: string | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
}

export default function AnalysisPrompt({
  error,
  isAnalyzing,
  onAnalyze,
}: AnalysisPromptProps) {
  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-6">
      <div className="text-center">
        <h3 className="font-semibold text-slate-900">
          Ready to analyze your transcript?
        </h3>

        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
          AI will analyze your reviewed transcript, identify the document
          structure, detect titles and content types, and organize the
          segments into classification batches.
        </p>
      </div>

      {error && (
        <Alert title="Analysis failed" showIcon={false} className="mt-4 p-4">
          {error}
        </Alert>
      )}

      <div className="mt-5 flex justify-center">
        <Button
          loading={isAnalyzing}
          loadingText="Analyzing transcript..."
          disabled={isAnalyzing}
          onClick={onAnalyze}
        >
          Analyze Transcript with AI
        </Button>
      </div>
    </div>
  );
}
