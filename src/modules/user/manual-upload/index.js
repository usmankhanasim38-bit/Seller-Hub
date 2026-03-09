import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import { Card, message } from "antd";

// Step components
import UploadStep from "./steps/UploadStep";
import SourceStep from "./steps/SourceStep";
import MapColumnsStep from "./steps/MapColumnsStep";
import ReviewStep from "./steps/ReviewStep";
import StepNavigation from "./components/StepNavigation";
import StepperHeader from "./components/StepperHeader";

// API helper (if available)
// import { MakeApiCall } from "../../apis";

function ManualUpload({ userData }) {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Wizard data state
  const [wizardData, setWizardData] = useState({
    uploadedFile: null,
    sourceData: { questions: [] },
    columnMappings: {},
  });

  // Step configuration
  const steps = [
    {
      title: t("manualUpload.upload", "Upload"),
      icon: "solar:upload-linear",
    },
    {
      title: t("manualUpload.source", "Source"),
      icon: "solar:chat-dots-linear",
    },
    {
      title: t("manualUpload.mapCols", "Map Cols"),
      icon: "solar:transfer-horizontal-linear",
    },
    {
      title: t("manualUpload.review", "Review"),
      icon: "solar:eye-linear",
    },
  ];

  // Update wizard data
  const handleUpdateData = (newData) => {
    setWizardData((prev) => ({
      ...prev,
      ...newData,
    }));
  };

  // Validate current step
  const validateStep = () => {
    switch (currentStep) {
      case 0: // Upload step
        if (!wizardData.uploadedFile) {
          message.warning(
            t("manualUpload.pleaseUploadFile", "Please upload a file first")
          );
          return false;
        }
        if (wizardData.uploadedFile.recordCount === 0) {
          message.warning(
            t("manualUpload.fileEmpty", "The uploaded file is empty")
          );
          return false;
        }
        return true;

      case 1: // Source step
        const validQuestions = wizardData.sourceData?.questions?.filter(
          (q) => q && q.trim() && q.trim().length >= 3
        );
        if (!validQuestions || validQuestions.length === 0) {
          message.warning(
            t(
              "manualUpload.pleaseAddQuestion",
              "Please add at least one question"
            )
          );
          return false;
        }
        return true;

      case 2: // Mapping step
        const mappings = wizardData.columnMappings || {};
        if (Object.keys(mappings).length === 0) {
          message.warning(
            t(
              "manualUpload.pleaseMapColumns",
              "Please map at least one column"
            )
          );
          return false;
        }

        // Check required fields (product_id, product_name, sku, price)
        const requiredFields = ["product_id", "product_name", "sku", "price"];
        const mappedFields = Object.values(mappings);
        const missingRequired = requiredFields.filter(
          (field) => !mappedFields.includes(field)
        );

        if (missingRequired.length > 0) {
          message.error(
            t("manualUpload.requiredFieldsMissing", {
              fields: missingRequired.join(", "),
            }) ||
              `Required fields missing: ${missingRequired.join(", ")}`
          );
          return false;
        }

        return true;

      case 3: // Review step
        return true;

      default:
        return true;
    }
  };

  // Handle next step
  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    try {
      // Prepare submission data
      const submissionData = {
        file: {
          name: wizardData.uploadedFile.name,
          type: wizardData.uploadedFile.type,
          recordCount: wizardData.uploadedFile.recordCount,
        },
        questions: wizardData.sourceData.questions.filter((q) => q && q.trim()),
        columnMappings: wizardData.columnMappings,
        data: wizardData.uploadedFile.parsedData,
        uploadDate: new Date().toISOString(),
      };

      // TODO: Replace with actual API call
      console.log("Submitting data:", submissionData);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Uncomment when API is ready:
      // const token = userData?.user?.token;
      // const response = await MakeApiCall(
      //   '/api/manual-upload',
      //   'POST',
      //   submissionData,
      //   true,
      //   {},
      //   token
      // );

      message.success(
        t(
          "manualUpload.submitSuccess",
          "Data submitted successfully! Processing import..."
        )
      );

      // Reset wizard after successful submission
      setTimeout(() => {
        setCurrentStep(0);
        setWizardData({
          uploadedFile: null,
          sourceData: { questions: [] },
          columnMappings: {},
        });
      }, 1500);
    } catch (error) {
      console.error("Submission error:", error);
      message.error(
        t(
          "manualUpload.submitError",
          "Failed to submit data. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle step click (allow navigation to completed steps)
  const handleStepClick = (stepIndex) => {
    // Only allow clicking on previous steps or current step
    if (stepIndex <= currentStep) {
      setCurrentStep(stepIndex);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Render current step component
  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <UploadStep data={wizardData} onUpdate={handleUpdateData} />;
      case 1:
        return <SourceStep data={wizardData} onUpdate={handleUpdateData} />;
      case 2:
        return <MapColumnsStep data={wizardData} onUpdate={handleUpdateData} />;
      case 3:
        return <ReviewStep data={wizardData} />;
      default:
        return null;
    }
  };

  // Check if can proceed to next step
  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return (
          wizardData.uploadedFile &&
          wizardData.uploadedFile.recordCount > 0
        );
      case 1:
        return (
          wizardData.sourceData?.questions?.some((q) => q && q.trim()) || false
        );
      case 2:
        return Object.keys(wizardData.columnMappings || {}).length > 0;
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <Wrapper style={{ fontFamily: "Inter, sans-serif" }}>
       <StepperHeader
        steps={steps}
        currentStep={currentStep}
        onStepClick={handleStepClick}
      />

      {/* Step Content */}
      <Card bordered={false}>
        {renderStepContent()}
        

        {/* Navigation */}
        <StepNavigation
          currentStep={currentStep}
          totalSteps={steps.length}
          onNext={handleNext}
          onSubmit={handleSubmit}
          canProceed={canProceed()}
          isSubmitting={isSubmitting}
        />
      </Card>
    </Wrapper>
  );
}

export default ManualUpload;
