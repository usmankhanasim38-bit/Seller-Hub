import React from "react";
import { Icon } from "@iconify/react";
import styled from "styled-components";

const StepperContainer = styled.div`
  background: transparent;
  padding: 40px 0;
  width: 100%;
`;

const StepperWrapper = styled.div`
  display: flex;
  align-items: flex-start; /* Align to top so labels stay aligned */
  justify-content: space-between;
  max-width: 900px;
  margin: 0 auto;
  position: relative;
`;

const StepItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  z-index: 2;
  flex: 0 0 100px; /* Fixed width for the item to keep lines consistent */
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
`;

const OuterCircle = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(props) => (props.active ? "#E8EEF1" : "#EBEBEB")};
  transition: all 0.3s ease;
`;

const InnerCircle = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(props) => (props.active ? "#1B333E" : "#EBEBEB")};
  color: ${(props) => (props.active ? "#FFFFFF" : "#BBBBBB")};
`;

const StepLabel = styled.div`
  font-size: 13px;
  font-weight: 800;
  color: #000000;
  text-transform: uppercase;
  letter-spacing: 1px;
  white-space: nowrap;
`;

const StepLine = styled.div`
  position: absolute;
  top: 32px; /* Half of OuterCircle height */
  height: 2px;
  background: #E0E0E0;
  /* This logic places lines accurately between circles */
  left: ${(props) => `calc(${(props.index * 33.33) + 5}% + 40px)`};
  width: calc(33.33% - 80px); 
  z-index: 1;

  @media (max-width: 768px) {
    display: none;
  }
`;

function StepperHeader({ steps, currentStep, onStepClick }) {
  return (
    <StepperContainer>
      <StepperWrapper>
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const clickable = index <= currentStep + 1; // Allow clicking next step

          return (
            <React.Fragment key={index}>
              <StepItem
                clickable={clickable}
                onClick={() => clickable && onStepClick(index)}
              >
                <OuterCircle active={isActive || isCompleted}>
                  <InnerCircle active={isActive || isCompleted}>
                    <Icon icon={step.icon} width={24} />
                  </InnerCircle>
                </OuterCircle>
                <StepLabel>{step.title}</StepLabel>
              </StepItem>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <StepLine index={index} />
              )}
            </React.Fragment>
          );
        })}
      </StepperWrapper>
    </StepperContainer>
  );
}

export default StepperHeader;