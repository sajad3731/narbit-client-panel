"use client";

import React from "react";
import QRCode from "react-qr-code";

export default function DepositAddressQr({
  value,
  size = 124,
}: {
  value: string;
  size?: number;
}) {
  return (
    <QRCode
      value={value}
      size={size}
      style={{ height: "auto", maxWidth: "100%", width: "100%" }}
      viewBox={`0 0 ${size} ${size}`}
    />
  );
}
