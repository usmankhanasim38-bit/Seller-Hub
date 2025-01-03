import React from "react";
import { CustomCardTitle } from "./style";

const HeaderCustom = ({ children, className, style }) => {
  return (
    <CustomCardTitle className={`filters-tabs ${className}`}>
      <div className="d-card" style={style}>
        {children}
      </div>
    </CustomCardTitle>
  );
};

export default HeaderCustom;
