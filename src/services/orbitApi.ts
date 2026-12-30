export type Enquiry = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type EnquiryRequestOptions = {
  apiUrl?: string;
  fetcher?: typeof fetch;
};

export async function submitEnquiry(
  enquiry: Enquiry,
  options: EnquiryRequestOptions = {},
): Promise<void> {
  const apiUrl = options.apiUrl ??
    import.meta.env.VITE_ORBIT_API_URL?.trim().replace(/\/+$/, "");
  if (!apiUrl) {
    throw new Error("The enquiry service is not configured.");
  }

  let response: Response;
  try {
    response = await (options.fetcher ?? fetch)(`${apiUrl}/api/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
    });
  } catch {
    throw new Error("Unable to reach the enquiry service.");
  }

  if (!response.ok || response.status === 202) {
    throw new Error("The enquiry was not confirmed as saved.");
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    return;
  }

  if (
    typeof result === "object" &&
    result !== null &&
    !Array.isArray(result)
  ) {
    const saved = "saved" in result && result.saved === true;
    const saveRejected =
      ("saved" in result && result.saved === false) ||
      (!saved && "success" in result && result.success === false);

    if (saveRejected) {
      throw new Error("The enquiry was not confirmed as saved.");
    }
  }

  // A successful HTTP status confirms the save; notification status is optional.
}
