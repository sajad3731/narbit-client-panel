import { decimalize, formatNumberWithCommas } from "@narbit/utils";
import React from "react";

interface Props {
  className?: string;
  children?: string | number;
  isColorful?: boolean;
  isPercentage?: boolean;
  showPlusIcon?: boolean;
  isHidden?: boolean;
}

const StatefulText = ({
  className,
  children,
  isColorful = false,
  isPercentage = false,
  showPlusIcon = false,
  isHidden = false,
}: Props) => {
  if (isHidden) {
    return <div className={className}>*****</div>;
  }
  return (
    <>
      {!children && children !== 0 ? (
        <div className={className}>-</div>
      ) : (
        <div
          className={`${className} ${isColorful && !decimalize(children).isZero() ? (decimalize(children).greaterThan(0) ? "text-green-700 dark:text-green-300" : "text-destructive") : ""}`}
          style={{ direction: "ltr" }}
        >
          {showPlusIcon && decimalize(children).greaterThan(0) && "+"}
          {formatNumberWithCommas(children)}
          {isPercentage && "%"}
        </div>
      )}
    </>
  );
};

export default StatefulText;
