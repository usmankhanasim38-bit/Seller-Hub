import React from "react";
import styled from "styled-components";

const StepperContainer = styled.div`
  width: 100%;
  margin-bottom: 24px;
  background-color: transparent;

  @media (max-width: 400px) {
    margin-bottom: 32px;
  }
`;

const StepperWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 1030px;
  margin: 0 auto;
  position: relative;

  @media (max-width: 400px) {
    flex-direction: column;
    gap: 12px;
    padding: 0 8px;
  }
`;

const StepLine = styled.div`
  flex: 1;
  height: 2px;
  background-color: #e0e0e0;
  margin: 0 24px;
  transform: translateY(-12px); /* Offsets the line to center with the circles, not the labels */

  @media (max-width: 400px) {
    display: none;
  }
`;

const StepItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  z-index: 2;

  @media (max-width: 400px) {
    flex-direction: row;
    width: 100%;
    max-width: 300px;
    gap: 16px;
    padding: 12px 20px;
    background: #fafafa;
    border-radius: 12px;
    border: ${(props) => (props.active ? "2px solid #083B4C" : "1px solid #e8e8e8")};
  }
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

  @media (max-width: 400px) {
    width: 44px;
    height: 44px;
  }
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

  @media (max-width: 400px) {
    width: 28px;
    height: 28px;
    
    svg {
      width: 16px;
      height: 16px;
    }
  }
`;

const StepLabel = styled.span`
  font-size: 10px;
  font-weight: 700;
  color: #000000;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  text-align: center;

  @media (max-width: 400px) {
    font-size: 12px;
    margin-top: 0;
    text-align: left;
    flex: 1;
  }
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
                active={isActive}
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