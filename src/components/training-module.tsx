"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Check, Loader2, Play, Settings } from "lucide-react";
import {
  ModelMetrics,
  TrainingConfig,
  TrainingStatus,
} from "@/types/models.ts";
import ModelSelector from "@/components/model-training/ModelSelector.tsx";
import ModelConfigurationForm from "@/components/model-training/ModelConfigurationForm.tsx";
import TrainingProgress from "@/components/model-training/TrainingProgress.tsx";
import ModelResults from "@/components/model-training/ModelResults.tsx";
import { getModel } from "@/lib/model-registry.ts";
import {
  nextModel,
  primaryAction,
  resolveActiveModel,
  type WorkflowTab,
} from "@/lib/training-workflow.ts";
// Unused in this file but kept for future implementation
import { trainModel as _trainModel } from "@/lib/api-client.ts";

// Define parameter value types
type ParameterValue = string | number | boolean | null | undefined;
type ParameterRecord = Record<string, ParameterValue>;

// Define result types
interface TrainingMetrics {
  mape: number;
  rmse: number;
  mae: number;
  [key: string]: number;
}

interface TrainingResult {
  bestModel: string;
  metrics: TrainingMetrics;
  runtime: number;
}

/**
 * Main component for model training workflow
 *
 * @component ModelTraining
 */
const ModelTraining: React.FC = () => {
  // State for tracking active tab
  const [activeTab, setActiveTab] = useState<WorkflowTab>("selection");

  // State for selected models and their configurations
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [modelConfigurations, setModelConfigurations] = useState<
    Record<string, ParameterRecord>
  >({});

  // State for training workflow
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [trainingStatus, setTrainingStatus] = useState<TrainingStatus>(
    "queued",
  );
  const [trainingProgress, setTrainingProgress] = useState<number>(0);
  const [trainingStep, setTrainingStep] = useState<string>("");
  const simulationRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const isTraining = trainingStatus === "running";
  const hasSelection = selectedModels.length > 0;
  const configuredModelId = resolveActiveModel(selectedModels, activeModelId);
  const action = primaryAction(activeTab, trainingStatus);

  // Stop the simulation when the component is removed
  useEffect(() => () => clearInterval(simulationRef.current), []);

  // State for auto-tuning
  const [autoTuneEnabled, setAutoTuneEnabled] = useState<boolean>(false);
  const [_trainingConfig, setTrainingConfig] = useState<TrainingConfig>({
    epochs: 10,
    validationSplit: 0.2,
    autoTune: false,
    tuningBudget: 30,
    tuningStrategy: "bayesian",
  });

  // Mock resources for demo purposes
  const [cpuUsage, setCpuUsage] = useState<number>(0);
  const [memoryUsage, setMemoryUsage] = useState<number>(0);
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<number>(
    0,
  );

  // State for training results
  const [trainingResults, setTrainingResults] = useState<TrainingResult | null>(
    null,
  );

  /**
   * Handle model selection changes
   * @param modelIds Array of selected model IDs
   */
  const handleSelectionChange = (modelIds: string[]): void => {
    setSelectedModels(modelIds);
  };

  /**
   * Handle configuration save for a model
   * @param modelId Model ID
   * @param configuration Parameter values
   */
  const handleConfigurationSave = (
    modelId: string,
    configuration: ParameterRecord,
  ): void => {
    setModelConfigurations((prev) => ({
      ...prev,
      [modelId]: configuration,
    }));

    // Continue with the next model, or with the training after the last one
    const next = nextModel(selectedModels, modelId);
    if (next) {
      setActiveModelId(next);
    } else {
      setActiveTab("training");
    }
  };

  /**
   * Start the configuration workflow
   */
  const handleStartConfiguration = (): void => {
    if (hasSelection) {
      setActiveTab("configuration");
    }
  };

  /**
   * Handle auto-tune toggle
   * @param enabled Whether auto-tune is enabled
   */
  const handleAutoTuneToggle = (enabled: boolean): void => {
    setAutoTuneEnabled(enabled);
    setTrainingConfig((prev) => ({
      ...prev,
      autoTune: enabled,
    }));
  };

  /**
   * Start the training process
   */
  const handleStartTraining = (): void => {
    clearInterval(simulationRef.current);
    setActiveTab("training");
    setTrainingStatus("running");
    setTrainingResults(null);
    setTrainingProgress(0);
    setTrainingStep("Preparing data");

    setCpuUsage(42);
    setMemoryUsage(1.5);
    setEstimatedTimeRemaining(300);

    // In a real app, we would call the API here
    // const response = await _trainModel(modelId, parameters, datasetId, _trainingConfig);

    // Simulate training progress
    let progress = 0;
    simulationRef.current = setInterval(() => {
      progress += 5;
      setTrainingProgress(progress);

      if (progress >= 100) {
        clearInterval(simulationRef.current);
        // Simulate results
        setTrainingResults({
          bestModel: "N-BEATS",
          metrics: {
            mape: 3.95,
            rmse: 11.42,
            mae: 9.12,
          },
          runtime: 425, // seconds
        });
        setTrainingStatus("completed");
        return;
      }

      // Update simulated resources
      setCpuUsage(Math.floor(40 + Math.random() * 40));
      setMemoryUsage(1.5 + Math.random());
      setEstimatedTimeRemaining(Math.max(0, 300 - progress * 3));

      // Update training step based on progress
      if (progress === 20) setTrainingStep("Initializing model");
      else if (progress === 40) setTrainingStep("Training epoch 1/10");
      else if (progress === 60) setTrainingStep("Training epoch 5/10");
      else if (progress === 80) setTrainingStep("Training epoch 9/10");
      else if (progress === 95) setTrainingStep("Finalizing model");
    }, 500);
  };

  /**
   * Navigate to results tab
   */
  const handleViewResults = (): void => {
    setActiveTab("results");
  };

  // Prepare mock data for ModelResults component
  const mockModelIds = trainingResults
    ? ["nbeats", "tsmixer", "transformer"]
    : [];
  const mockModelNames = {
    nbeats: "N-BEATS",
    tsmixer: "TsMixer",
    transformer: "Transformer",
  };
  const mockMetrics: Record<string, ModelMetrics> = {};
  const mockTrainingTimes: Record<string, number> = {};

  if (trainingResults) {
    mockMetrics.nbeats = trainingResults.metrics as ModelMetrics;
    mockMetrics.tsmixer = {
      mape: 4.25,
      rmse: 12.38,
      mae: 9.87,
    };
    mockMetrics.transformer = {
      mape: 5.12,
      rmse: 13.95,
      mae: 10.43,
    };

    mockTrainingTimes.nbeats = trainingResults.runtime;
    mockTrainingTimes.tsmixer = 385;
    mockTrainingTimes.transformer = 492;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Model Training</h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={isTraining || !hasSelection}
            onClick={handleStartConfiguration}
            type="button"
          >
            <Settings className="mr-2 h-4 w-4" />
            Training Settings
          </Button>
          {action && (
            <Button
              onClick={action === "configure"
                ? handleStartConfiguration
                : action === "start"
                ? handleStartTraining
                : handleViewResults}
              disabled={isTraining || !hasSelection}
              type="button"
            >
              {isTraining
                ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Training...
                  </>
                )
                : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    {action === "configure"
                      ? "Configure Models"
                      : action === "start"
                      ? "Start Training"
                      : "View Results"}
                  </>
                )}
            </Button>
          )}
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(tab) => setActiveTab(tab as WorkflowTab)}
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="selection">Model Selection</TabsTrigger>
          <TabsTrigger
            value="configuration"
            disabled={!hasSelection}
          >
            Configuration
          </TabsTrigger>
          <TabsTrigger
            value="training"
            disabled={!hasSelection}
          >
            Training
          </TabsTrigger>
          <TabsTrigger
            value="results"
            disabled={trainingStatus !== "completed"}
          >
            Results
          </TabsTrigger>
        </TabsList>

        <TabsContent value="selection" className="mt-6">
          <ModelSelector
            selectedModels={selectedModels}
            onSelectionChange={handleSelectionChange}
          />
        </TabsContent>

        <TabsContent value="configuration" className="mt-6">
          {configuredModelId && (
            <div className="space-y-4">
              {selectedModels.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {selectedModels.map((modelId) => (
                    <Button
                      key={modelId}
                      type="button"
                      size="sm"
                      variant={modelId === configuredModelId
                        ? "default"
                        : "outline"}
                      onClick={() => setActiveModelId(modelId)}
                    >
                      {modelConfigurations[modelId] && (
                        <Check className="mr-2 h-4 w-4" />
                      )}
                      {getModel(modelId)?.name ?? modelId}
                    </Button>
                  ))}
                </div>
              )}
              <ModelConfigurationForm
                key={configuredModelId}
                modelId={configuredModelId}
                onSave={handleConfigurationSave}
                initialValues={modelConfigurations[configuredModelId]}
                isLoading={isTraining}
                autoTuneEnabled={autoTuneEnabled}
                onAutoTuneToggle={handleAutoTuneToggle}
                onBack={() => setActiveTab("selection")}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="training" className="mt-6">
          <TrainingProgress
            progress={trainingProgress}
            step={trainingStep}
            status={trainingStatus}
            cpuUsage={cpuUsage}
            memoryUsage={memoryUsage}
            estimatedTimeRemaining={estimatedTimeRemaining}
            onViewResults={handleViewResults}
          />
        </TabsContent>

        <TabsContent value="results" className="mt-6">
          {trainingResults && (
            <ModelResults
              modelIds={mockModelIds}
              modelNames={mockModelNames}
              metrics={mockMetrics}
              trainingTimes={mockTrainingTimes}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ModelTraining;
