"use client";

import React, { use } from "react";
import FiatDepositDetail from "@/components/history/FiatDepositDetail";

interface DepositDetailPageProps {
  params: Promise<{ uuid: string }>;
}

export default function DepositDetailPage({ params }: DepositDetailPageProps) {
  const { uuid } = use(params);

  return <FiatDepositDetail uuid={uuid} backLink="/wallet" />;
}
