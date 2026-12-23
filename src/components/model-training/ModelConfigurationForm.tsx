import React, { useState } from "react";
import { ModelDefinition } from "@/types/models.ts";
import { getModel } from "@/lib/model-registry.ts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { ArrowLeft, Save, Settings, Wand2 } from "lucide-react";
import ModelParameter from "./ModelParameter.tsx";

// Define parameter value types
type ParameterValue = string | number | boolean | null | undefined;
type ParameterRecord = Record<string, ParameterValue>;

/** Returns the default value of every model parameter. */
function getDefaultValues(model: ModelDefinition): ParameterRecord {
  return Object.fromEntries(
    model.parameters.map((param) => [param.id, param.defaultValue]),
  );
}

/**
 * Props for the ModelConfigurationForm component
 * @interface ModelConfigurationFormProps
 */
interface ModelConfigurationFormProps {
  /** The ID of the model to configure */
  modelId: string;
  /** Callback when the configuration is saved */
  onSave?: (modelId: string, configuration: ParameterRecord) => void;
  /** Initial parameter values */
  initialValues?: ParameterRecord;
  /** Whether the form is in loading state */
  isLoading?: boolean;
  /** Whether auto-tuning is enabled */
  autoTuneEnabled?: boolean;
  /** Callback when auto-tune is toggled */
  onAutoTuneToggle?: (enabled: boolean) => void;
  /** Callback when the back button is clicked */
  onBack?: () => void;
}

/**
 * A form for configuring model parameters
 *
 * The values are initialised once. Render it with `key={modelId}` to switch
 * between models.
 *
 * @component ModelConfigurationForm
 */
export const ModelConfigurationForm: React.FC<ModelConfigurationFormProps> = ({
  modelId,
  onSave,
  initialValues,
  isLoading = false,
  autoTuneEnabled = false,
  onAutoTuneToggle,
  onBack,
}) => {
  const model = getModel(modelId);
  const [paramValues, setParamValues] = useState<ParameterRecord>(() => ({
    ...(model && getDefaultValues(model)),
    ...initialValues,
  }));

  /**
   * Handle parameter value changes
   * @param paramId The parameter ID
   * @param value The new value
   */
  const handleParameterChange = (paramId: string, value: ParameterValue) => {
    setParamValues((prev) => ({
      ...prev,
      [paramId]: value,
    }));
  };

  /**
   * Handle form submission
   * @param e Form event
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (model && onSave) {
      onSave(model.id, paramValues);
    }
  };

  /**
   * Reset parameters to default values
   */
  const handleReset = () => {
    if (model) {
      setParamValues(getDefaultValues(model));
    }
  };

  if (!model) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-500">
            Model with ID "{modelId}" not found
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="space-y-1">
            <CardTitle>{model.name} Configuration</CardTitle>
          </div>
          <div className="flex space-x-2">
            {onBack && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            )}
            {onAutoTuneToggle && (
              <Button
                type="button"
                variant={autoTuneEnabled ? "default" : "outline"}
                size="sm"
                onClick={() => onAutoTuneToggle(!autoTuneEnabled)}
              >
                <Wand2 className="mr-2 h-4 w-4" />
                Auto-Tune
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {autoTuneEnabled
            ? (
              <div className="rounded-md bg-blue-50 p-4 dark:bg-blue-950">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Auto-tuning is enabled. The system will automatically search
                  for optimal parameters within the specified ranges.
                </p>
              </div>
            )
            : model.parameters.length === 0
            ? (
              <div className="text-center text-sm text-muted-foreground">
                This model has no configurable parameters.
              </div>
            )
            : (
              <div>
                {model.parameters.map((param) => (
                  <ModelParameter
                    key={param.id}
                    parameter={param}
                    value={paramValues[param.id]}
                    onChange={handleParameterChange}
                    disabled={isLoading}
                  />
                ))}
              </div>
            )}

          <Separator />

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={isLoading || autoTuneEnabled}
            >
              <Settings className="mr-2 h-4 w-4" />
              Reset to Defaults
            </Button>
            {onSave && (
              <Button type="submit" disabled={isLoading}>
                <Save className="mr-2 h-4 w-4" />
                Save Configuration
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </form>
  );
};

export default ModelConfigurationForm;
