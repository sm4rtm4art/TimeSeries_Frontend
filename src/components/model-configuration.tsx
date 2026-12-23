"use client";

import { useState } from "react";
import { ModelConfig, ModelDefinition } from "@/types/models.ts";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Play } from "lucide-react";
import { SimpleLoadingSpinner } from "@/components/ui/loading-indicators.tsx";
import { ModelSelection } from "@/components/model-selection/index.ts";
import ModelConfigForm from "@/components/model-config-form.tsx";
import TrainingForm from "@/components/model-training/training-form.tsx";
import { useModels } from "@/contexts/model-context.tsx";

/**
 * Main model configuration component that manages model selection,
 * configuration, and training
 */
export default function ModelConfiguration() {
  const [activeTab, setActiveTab] = useState("select");
  const { selectedModel, selectModelById } = useModels();
  const [isTraining, setIsTraining] = useState(false);
  const [modelConfig, setModelConfig] = useState<ModelConfig>();

  const handleModelSelect = (model: ModelDefinition) => {
    if (model.id !== selectedModel?.id) {
      // The forms are keyed by model, so a running simulation ends here
      setModelConfig(undefined);
      setIsTraining(false);
    }
    selectModelById(model.id);
    setActiveTab("configure");
  };

  const handleTrainingComplete = (resultId: string) => {
    console.log("Training complete:", resultId);
    setIsTraining(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">
          Model Configuration
        </h2>
        {selectedModel && (
          <Button
            onClick={() => setActiveTab("train")}
            disabled={isTraining}
          >
            {isTraining
              ? (
                <>
                  <SimpleLoadingSpinner className="mr-2 h-4 w-4" />
                  Training...
                </>
              )
              : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Train Model
                </>
              )}
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="select">Select Model</TabsTrigger>
          <TabsTrigger value="configure" disabled={!selectedModel}>
            Configure Parameters
          </TabsTrigger>
          <TabsTrigger value="train" disabled={!selectedModel}>
            Training
          </TabsTrigger>
        </TabsList>

        <TabsContent value="select" className="space-y-4">
          <ModelSelection onModelSelect={handleModelSelect} />
        </TabsContent>

        {/* Kept mounted so that edits and a running training survive tab changes */}
        <TabsContent
          value="configure"
          forceMount
          className="space-y-4 data-[state=inactive]:hidden"
        >
          {selectedModel && (
            <ModelConfigForm
              key={selectedModel.id}
              model={selectedModel}
              initialConfig={modelConfig}
              onSubmit={(config) => {
                setModelConfig(config);
                setActiveTab("train");
              }}
            />
          )}
        </TabsContent>

        <TabsContent
          value="train"
          forceMount
          className="space-y-4 data-[state=inactive]:hidden"
        >
          {selectedModel && (
            <TrainingForm
              key={selectedModel.id}
              model={selectedModel}
              config={modelConfig}
              onConfigChange={setModelConfig}
              onTrainingStart={() => setIsTraining(true)}
              onTrainingComplete={handleTrainingComplete}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
