import { ConsentManagerClient } from "./consent-manager-client";

export function ConsentManager({ children }: { children: React.ReactNode }) {
  const rawBackendURL = process.env.NEXT_PUBLIC_C15T_URL;
  const isC15tEnabled =
    typeof rawBackendURL === "string" &&
    rawBackendURL.trim() !== "" &&
    rawBackendURL !== "undefined" &&
    rawBackendURL !== "null";
  const backendURL = isC15tEnabled ? rawBackendURL : undefined;

  return (
    <ConsentManagerClient backendURL={backendURL} enabled={isC15tEnabled}>
      {children}
    </ConsentManagerClient>
  );
}
