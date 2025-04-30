import { useState } from "react";
import { Wrapper } from "./style";
import { Spin } from "antd";

export default function LogoAnimation2() {
  const [spinning, setSpinning] = useState(true);
  const [percent, setPercent] = useState(0);

  const showLoader = () => {
    setSpinning(true);
    let ptg = -10;

    const interval = setInterval(() => {
      ptg += 5;
      setPercent(ptg);

      if (ptg > 120) {
        clearInterval(interval);
        setSpinning(false);
        setPercent(0);
      }
    }, 100);
  };

  return (
    <>
      <Wrapper className="container">
        <Spin spinning={spinning} percent={percent} fullscreen />
      </Wrapper>
    </>
  );
}
