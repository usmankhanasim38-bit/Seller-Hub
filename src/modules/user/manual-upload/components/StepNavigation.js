import React from "react";
import { Button } from "antd";
import { ArrowRightIcon, CheckCircleIcon, UploadIcon } from "../../../../components/icons";
import { useTranslation } from "react-i18next";

function StepNavigation({
  currentStep,
  totalSteps,
  onNext,
  onSubmit,
  canProceed,
  isSubmitting,
}) {
  const { t } = useTranslation();
  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div
      style={{
        display: "flex",
        marginTop: 32,
        justifyContent: "flex-end",
        alignItems: "center",
      }}
    >
      <div>
        {!isLastStep ? (
          <Button
            type="primary"
            // size="large"
            onClick={onNext}
            disabled={!canProceed || isSubmitting}
            icon={<ArrowRightIcon />}
            iconPosition="end"
            style={{
              background: "#083B4C",
              borderColor: "#083B4C",   
              color: "#fff",
            }}
          >
            {t("manualUpload.continue", "Continue")}
          </Button>
        ) : (
          <Button
            type="primary"
            // size="large"
            onClick={onSubmit}
            disabled={!canProceed || isSubmitting}
            loading={isSubmitting}
            icon={<UploadIcon />}
            iconPosition="start"
            style={{
              background: "#083B4C",
              borderColor: "#083B4C",
              color: "#fff",
            }}
            
          >
            {t("manualUpload.submit", "Import")}
          </Button>
        )}
      </div>
    </div>
  );
}

export default StepNavigation;
