"use client";

import { ConsentRoot, local } from "@c15t/nextjs";

export function ConsentManagerClient({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConsentRoot
      options={{
        mode: local({ acknowledgeNoRecords: true }),
        callbacks: {
          onPermissionsChanged({ snapshot }) {
            if (snapshot.effectivePermissions.measurement) {
              // Enable measurement tracking
            } else {
              // Disable measurement tracking
            }
          },
        },
      }}
    >
      {children}
    </ConsentRoot>
  );
}
