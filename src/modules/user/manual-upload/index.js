import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import { Card, message } from "antd";
import { Link } from "react-router-dom";

// Step components
import UploadStep from "./steps/UploadStep";
import SourceStep from "./steps/SourceStep";
import MapColumnsStep from "./steps/MapColumnsStep";
import ReviewStep from "./steps/ReviewStep";
import StepNavigation from "./components/StepNavigation";
import StepperHeader from "./components/StepperHeader";

// Custom icons
import { UploadIcon, SourceIcon, MapColsIcon, ReviewIcon } from "../../../components/icons";

// API helper
import { MakeApiCall } from "../../../apis";

function ManualUpload({ userData }) {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Wizard data state
  const [wizardData, setWizardData] = useState({
    uploadedFile: null,
    sourceData: {
      marketplace: null,
      newMarketplace: null,
      sellerAccount: null,
      newSellerAccount: null,
      reportType: null,
    },
    columnMappings: {},
    systemFields: [], // Dynamic system fields from API
    formattedMapping: {}, // Formatted mapping with [A], [B] notation
  });

  // Step configuration
  const steps = [
    {
      title: t("manualUpload.upload", "Upload"),
      breadcrumbLabel: t("manualUpload.uploadFile", "Upload File"),
      icon: UploadIcon,
    },
    {
      title: t("manualUpload.source", "Source"),
      breadcrumbLabel: t("manualUpload.source", "Tag this Upload"),
      icon: SourceIcon,
    },
    {
      title: t("manualUpload.mapCols", "Map Cols"),
      breadcrumbLabel: t("manualUpload.mapColumns", "Map your Columns"),
      icon: MapColsIcon,
    },
    {
      title: t("manualUpload.review", "Review"),
      breadcrumbLabel: t("manualUpload.review", "Review & import"),
      icon: ReviewIcon,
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
        const { marketplace, newMarketplace, sellerAccount, newSellerAccount, reportType } = wizardData.sourceData || {};
        
        // Check if marketplace is selected or entered
        if (!marketplace && !newMarketplace) {
          message.warning(
            t(
              "manualUpload.pleaseSelectMarketplace",
              "Please select or enter a marketplace"
            )
          );
          return false;
        }
        
        // Check if seller account is selected or entered
        if (!sellerAccount && !newSellerAccount) {
          message.warning(
            t(
              "manualUpload.pleaseSelectSellerAccount",
              "Please select or enter a seller account"
            )
          );
          return false;
        }
        
        // Check if report type is selected
        if (!reportType) {
          message.warning(
            t(
              "manualUpload.pleaseSelectReportType",
              "Please select a report type"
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

        // Check if all required fields are mapped
        const systemFields = wizardData.systemFields || [];
        const requiredFields = systemFields.filter(field => field.required);
        const mappedFieldValues = Object.values(mappings);
        
        const unmappedRequiredFields = requiredFields.filter(
          field => !mappedFieldValues.includes(field.value)
        );

        if (unmappedRequiredFields.length > 0) {
          const fieldNames = unmappedRequiredFields.map(f => f.label).join(", ");
          message.warning(
            t(
              "manualUpload.requiredFieldsNotMapped",
              `Please map all required fields: ${fieldNames}`
            )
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

  // Handle previous step
  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle submit
  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    try {
      // Determine report_type from sourceData
      const reportType = wizardData.sourceData.reportType;
      let apiReportType = "";
      if (reportType === "Product Catalog") {
        apiReportType = "catalog";
      } else if (reportType === "Sales Reports" || reportType === "Orders Reports") {
        apiReportType = "order";
      }

      // Get seller_id from selected seller account (if any)
      const sellerId = wizardData.sourceData.sellerIdValue || wizardData.sourceData.newSellerAccount || "";
      const marketplace = wizardData.sourceData.marketplace || wizardData.sourceData.newMarketplace;
      const sellerAccount = wizardData.sourceData.sellerAccount || wizardData.sourceData.newSellerAccount;

      // Create FormData for multipart upload
      const formData = new FormData();
      formData.append("report_type", apiReportType);
      formData.append("seller_id", sellerId);
      formData.append("file", wizardData.uploadedFile.rawFile);
      formData.append("mapping", JSON.stringify(wizardData.formattedMapping));
      formData.append("marketplace", marketplace);
      formData.append("seller_account", sellerAccount);

      // Make API call with FormData
      const token = userData?.token;
      const response = await MakeApiCall(
        'import-mappings/submit',
        'POST',
        formData,
        true,
        { 'Content-Type': 'multipart/form-data' },
        token
      );

    

      // Check if response was successful
      if (!response || !response.status || response.code === null) {
        // Show error message from API or generic error
        const errorMessage = response?.message || response?.error?.[0] || "Failed to import data. Please check your mappings.";
        message.error(errorMessage);
        return; // Don't reset, stay on current step
      }

      message.success(
        response?.message || t(
          "manualUpload.submitSuccess",
          "Data submitted successfully! Processing import..."
        )
      );

      // Reset wizard after successful submission
      setTimeout(() => {
        setCurrentStep(0);
        setWizardData({
          uploadedFile: null,
          sourceData: {
            marketplace: null,
            newMarketplace: null,
            sellerAccount: null,
            newSellerAccount: null,
            reportType: null,
          },
          columnMappings: {},
          systemFields: [],
          formattedMapping: {},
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
        return <SourceStep data={wizardData} onUpdate={handleUpdateData} userData={userData} />;
      case 2:
        return <MapColumnsStep data={wizardData} onUpdate={handleUpdateData} userData={userData} />;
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
        const { marketplace, newMarketplace, sellerAccount, newSellerAccount, reportType } = wizardData.sourceData || {};
        return (
          (marketplace || newMarketplace) &&
          (sellerAccount || newSellerAccount) &&
          reportType
        );
      case 2:
        const mappedCount = Object.keys(wizardData.columnMappings || {}).length;
        if (mappedCount === 0) return false;
        
        // Check if all required fields are mapped
        const systemFields = wizardData.systemFields || [];
        const requiredFields = systemFields.filter(field => field.required);
        const mappedFieldValues = Object.values(wizardData.columnMappings || {});
        
        const allRequiredMapped = requiredFields.every(
          field => mappedFieldValues.includes(field.value)
        );
        
        return allRequiredMapped;
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <Wrapper style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Custom Page Header and Breadcrumb */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "4px",
          marginTop: "40px",
          marginBottom: "18px",
        }}
      >
        <h1
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            color: "#171C35",
            fontWeight: "700",
            fontSize: "16px",
            margin: 0,
          }}
        >
           {steps[currentStep].breadcrumbLabel}
        </h1>

        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "0",
            display: "flex",
            alignItems: "center",
            fontSize: "0.875rem",
            fontWeight: "600",
          }}
        >
          <li style={{ color: "#A1A5B7" }}>
            <Link
              to="/"
              style={{
                color: "#A1A5B7",
                textDecoration: "none",
              }}
            >
              {t("page.home", "Home")}
            </Link>
          </li>

          <li
            style={{
              margin: "0 0.5rem",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                backgroundColor: "#B5B5C3",
                width: "5px",
                height: "2px",
                display: "inline-block",
              }}
            ></span>
          </li>

          <li style={{ fontWeight: "500" }}>
            {t("sidebar.manualUpload", "Manual Upload")}
          </li>

          <li
            style={{
              margin: "0 0.5rem",
              display: "flex",
              alignItems: "center",
            }}
          >
            <span
              style={{
                backgroundColor: "#B5B5C3",
                width: "5px",
                height: "2px",
                display: "inline-block",
              }}
            ></span>
          </li>

          <li style={{ color: "#A0A5BA", fontWeight: "500" }}>
            {steps[currentStep].breadcrumbLabel}
          </li>
        </ul>
      </div>

      {/* Step Content */}
      <Card bordered={false}>
        <StepperHeader
        steps={steps}
        currentStep={currentStep}
        onStepClick={handleStepClick}
      />
        {renderStepContent()}
        

        {/* Navigation */}
        <StepNavigation
          currentStep={currentStep}
          totalSteps={steps.length}
          onNext={handleNext}
          onBack={handlePrevious}
          onSubmit={handleSubmit}
          canProceed={canProceed()}
          isSubmitting={isSubmitting}
        />
      </Card>
    </Wrapper>
  );
}

export default ManualUpload;
