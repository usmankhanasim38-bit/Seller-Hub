import React from "react";
import styled from "styled-components";

const StepperContainer = styled.div`
  width: 100%;
  margin-bottom: 24px;
  background-color: transparent;
`;

const StepperWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 1030px;
  margin: 0 auto;
  position: relative;
`;

const StepLine = styled.div`
  flex: 1;
  height: 2px;
  background-color: #e0e0e0;
  margin: 0 24px;
  transform: translateY(-12px); /* Offsets the line to center with the circles, not the labels */
`;

const StepItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  z-index: 2;
`;

const OuterCircle = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${(props) => (props.active ? "#e8eff2" : "transparent")};
  transition: all 0.3s ease;
`;

const InnerCircle = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${(props) => (props.active ? "#083B4C" : "#eeeeee")};
  color: ${(props) => (props.active ? "#ffffff" : "#b0b0b0")};
  box-shadow: ${(props) => (props.active ? "0 4px 10px rgba(0,0,0,0.15)" : "none")};
`;

const StepLabel = styled.span`
  font-size: 10px;
  font-weight: 700;
  color: #000000;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-align: center;
`;

const StepperHeader = ({ steps, currentStep, onStepClick }) => {
  return (
    <StepperContainer>
      <StepperWrapper>
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isAccessible = index <= currentStep;

          return (
            <React.Fragment key={index}>
              <StepItem
                clickable={isAccessible}
                onClick={() => isAccessible && onStepClick(index)}
              >
                <OuterCircle active={isActive}>
                  <InnerCircle active={isActive || isCompleted}>
                    <step.icon />
                  </InnerCircle>
                </OuterCircle>
                <StepLabel>{step.title}</StepLabel>
              </StepItem>

              {/* Show line after every item except the last one */}
              {index < steps.length - 1 && <StepLine />}
            </React.Fragment>
          );
        })}
      </StepperWrapper>
    </StepperContainer>
  );
};

export default StepperHeader;