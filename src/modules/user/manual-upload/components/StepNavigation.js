import React from "react";
import { Button } from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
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
        marginTop: 32,
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
      }}
    >
      <div>
        {!isLastStep ? (
          <Button
            type="primary"
            size="large"
            onClick={onNext}
            disabled={!canProceed || isSubmitting}
            icon={<Icon icon="solar:arrow-right-linear" width={18} />}
            iconPosition="end"
            style={{
              background: "#1f3a4f",
              borderColor: "#1f3a4f",
              minWidth: 140,
            }}
          >
            {t("manualUpload.continue", "Continue")}
          </Button>
        ) : (
          <Button
            type="primary"
            size="large"
            onClick={onSubmit}
            disabled={!canProceed || isSubmitting}
            loading={isSubmitting}
            icon={<Icon icon="solar:check-circle-linear" width={18} />}
            iconPosition="end"
            style={{
              background: "#1f3a4f",
              borderColor: "#1f3a4f",
              minWidth: 140,
            }}
          >
            {t("manualUpload.submit", "Submit")}
          </Button>
        )}
      </div>
    </div>
  );
}

export default StepNavigation;
