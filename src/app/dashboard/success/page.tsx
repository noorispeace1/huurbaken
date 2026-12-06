"use client";

import React, { Suspense } from 'react';
import Success from '@/component/dashboard/Success';
import DashboardSpinner from '@/component/dashboard/DashboardSpinner';

export default function SuccessPage() {
  return (
    <Suspense fallback={<DashboardSpinner variant="section" label="Verifying transaction details..." />}>
      <Success />
    </Suspense>
  );
}
