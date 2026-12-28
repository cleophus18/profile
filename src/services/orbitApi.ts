export type Enquiry = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type EnquiryResult = {
  notificationSent: boolean | undefined;
};

export async function submitEnquiry(enquiry: Enquiry): Promise<EnquiryResult> {
  const apiUrl = import.meta.env.VITE_ORBIT_API_URL?.trim().replace(/\/+$/, "");
  if (!apiUrl) {
    throw new Error("The enquiry service is not configured. Please try again later.");
  }

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    });
  } catch {
    throw new Error("Unable to reach the enquiry service. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new Error(
      `The enquiry could not be saved (server error ${response.status}). Please try again.`,
    );
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error("The enquiry service returned an unexpected response. Please try again.");
  }

  if (
    typeof result !== "object" ||
    result === null ||
    Array.isArray(result)
  ) {
    throw new Error("The enquiry service returned an unexpected response. Please try again.");
  }

  const hasSuccess = "success" in result;
  const success = "success" in result && result.success === true;
  const rawNotificationSent = "notificationSent" in result
    ? result.notificationSent
    : undefined;
  const notificationSent =
    typeof rawNotificationSent === "boolean"
      ? rawNotificationSent
      : undefined;

  if (
    (hasSuccess && !success) ||
    (rawNotificationSent !== undefined && notificationSent === undefined) ||
    (!success && notificationSent !== false)
  ) {
    throw new Error("The enquiry service returned an unexpected response. Please try again.");
  }

  return { notificationSent };
}
