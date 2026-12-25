import React from "react";
import { decimalize, formatNumberWithCommas } from "@narbit/utils";

interface Props {
  className?: string;
  children?: string | number;
  isColorful?: boolean;
  isPercentage?: boolean;
  showPlusIcon?: boolean;
}

const StatefulText = ({
  className,
  children,
  isColorful = false,
  isPercentage = false,
  showPlusIcon = false,
}: Props) => {
  return (
    <>
      {!children ? (
        <div className={className}>-</div>
      ) : (
        <div
          className={`${className} ${isColorful && !decimalize(children).isZero() ? (decimalize(children).greaterThan(0) ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300") : ""}`}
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
