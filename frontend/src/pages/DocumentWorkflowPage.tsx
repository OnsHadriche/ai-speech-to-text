import AppLayout from "../components/layout/AppLayout";
import AppHeader from "../components/layout/AppHeader";
import HeroSection from "../components/layout/HeroSection";
import WorkflowOverview from "../components/layout/WorkflowOverview";
import AppFooter from "../components/layout/AppFooter";
import Toast from "../components/ui/Toast";
import LoadingSpinner from "../components/ui/LoadingSpinner";

import { useBackendHealth } from "../hooks/useBackendHealth";
import { useToast } from "../hooks/useToast";

import WorkflowCard from "../features/workflow/WorkflowCard";
import { useDocumentWorkflow } from "../features/workflow/useDocumentWorkflow";
import UploadStep from "../features/audio_upload/components/UploadStep";
import TranscriptionPanel from "../features/transcription/components/TranscriptionPanel";
import StructuringStep from "../features/document_structuring/components/StructuringStep";

export default function DocumentWorkflowPage() {
  const isBackendOnline = useBackendHealth();
  const { toast, showToast, hideToast } = useToast();

  const workflow = useDocumentWorkflow({
    isBackendOnline,
    showToast,
    hideToast,
  });

  return (
    <AppLayout>
      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}

      <AppHeader isBackendOnline={isBackendOnline} />

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <HeroSection />

        <WorkflowCard>
          {workflow.isUploadPhase &&
            (workflow.isRestoringAudio ? (
              <div className="flex justify-center py-10">
                <LoadingSpinner text="Restoring your progress..." />
              </div>
            ) : (
              <UploadStep
                audioInputKey={workflow.audioInputKey}
                selectedAudio={workflow.selectedAudio}
                sourceType={workflow.sourceType}
                uploadError={workflow.uploadError}
                isUploading={workflow.isUploading}
                canUpload={workflow.canUpload}
                onAudioSelected={workflow.selectAudio}
                onUpload={workflow.uploadSelectedAudio}
              />
            ))}

          {workflow.isTranscriptionPhase && workflow.jobId && (
            <TranscriptionPanel
              key={workflow.jobId}
              jobId={workflow.jobId}
              initialJob={workflow.initialJob}
              onStartNewDocument={workflow.startNewDocument}
              onContinueToStructuring={workflow.continueToStructuring}
            />
          )}

          {workflow.isStructuringPhase && workflow.jobId && (
            <StructuringStep
              key={workflow.jobId}
              jobId={workflow.jobId}
              onBack={workflow.backToTranscription}
              onTranscriptMissing={workflow.redirectToTranscription}
              showToast={showToast}
            />
          )}
        </WorkflowCard>

        {workflow.isUploadPhase && <WorkflowOverview />}

        <AppFooter />
      </main>
    </AppLayout>
  );
}
