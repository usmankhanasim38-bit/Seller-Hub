import React from "react";
import { Button, Tooltip } from "antd";
import { ArrowRightIcon, UploadIcon, ArrowLeftIcon } from "../../../../components/icons";
import { useTranslation } from "react-i18next";

function StepNavigation({
  currentStep,
  totalSteps,
  onNext,
  onBack,
  onSubmit,
  canProceed,
  isSubmitting,
}) {
  const { t, i18n } = useTranslation();
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;
  const isRTL = i18n.language === 'ar';

  return (
    <div
      style={{
        display: "flex",
        marginTop: 32,
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div>
        {!isFirstStep && (
          <Button
            onClick={onBack}
            disabled={isSubmitting}
            icon={isRTL ? <ArrowRightIcon style={{}} /> : <ArrowLeftIcon style={{}} />}
            style={{
              background: "transparent",
              borderColor: "#d9d9d9",
              color: "#000",
            }}
          >
            {t("manualUpload.back", "Back")}
          </Button>
        )}
      </div>
      <div>
        {!isLastStep ? (
          <Tooltip 
            title={!canProceed ? t("manualUpload.completeRequiredFields") : ""}
            placement="topRight"
          >
            <span>
              <Button
                type="primary"
                // size="large"
                onClick={onNext}
                disabled={!canProceed || isSubmitting}
                icon={isRTL ? <ArrowLeftIcon /> : <ArrowRightIcon />}
                iconPosition="end"
                style={{
                  background: "#083B4C",
                  borderColor: "#083B4C",   
                  color: "#fff",
                }}
              >
                {t("manualUpload.continue")}
              </Button>
            </span>
          </Tooltip>
        ) : (
          <Tooltip 
            title={!canProceed ? t("manualUpload.completeRequiredFields") : ""}
            placement="topRight"
          >
            <span>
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
                {t("manualUpload.submit")}
              </Button>
            </span>
          </Tooltip>
        )}
      </div>
    </div>
  );
}

export default StepNavigation;
