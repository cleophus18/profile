import assert from "node:assert/strict";
import { test } from "node:test";
import { submitEnquiry } from "../src/services/orbitApi.ts";

const API_URL = "https://orbit.example.test";
const ENQUIRY = {
  name: "Test Visitor",
  email: "visitor@example.test",
  subject: "Project enquiry",
  message: "Please contact me.",
};

function response(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("accepts a confirmed save even when email notification failed", async () => {
  await assert.doesNotReject(
    submitEnquiry(ENQUIRY, {
      apiUrl: API_URL,
      fetcher: async () => response({
        saved: true,
        success: false,
        notificationSent: false,
      }),
    }),
  );
});

test("accepts a successful HTTP save with an unexpected response structure", async () => {
  let requestUrl = "";
  let requestInit;

  await submitEnquiry(ENQUIRY, {
    apiUrl: API_URL,
    fetcher: async (url, init) => {
      requestUrl = String(url);
      requestInit = init;
      return response({ enquiryId: "saved-entry", notification: "queued" }, 201);
    },
  });

  assert.equal(requestUrl, `${API_URL}/api/enquiries`);
  assert.equal(requestInit.method, "POST");
  assert.deepEqual(JSON.parse(requestInit.body), ENQUIRY);
});

test("accepts a successful save response without a JSON body", async () => {
  await assert.doesNotReject(
    submitEnquiry(ENQUIRY, {
      apiUrl: API_URL,
      fetcher: async () => new Response(null, { status: 204 }),
    }),
  );
});

test("rejects responses that explicitly report the enquiry was not saved", async () => {
  for (const body of [
    { saved: false, notificationSent: false },
    { success: false },
  ]) {
    await assert.rejects(
      submitEnquiry(ENQUIRY, {
        apiUrl: API_URL,
        fetcher: async () => response(body),
      }),
      /not confirmed as saved/,
    );
  }
});

test("rejects non-success HTTP responses without exposing backend details", async () => {
  await assert.rejects(
    submitEnquiry(ENQUIRY, {
      apiUrl: API_URL,
      fetcher: async () => response({ error: "private backend detail" }, 500),
    }),
    (error) => {
      assert.equal(error.message, "The enquiry was not confirmed as saved.");
      assert.equal(error.message.includes("private backend detail"), false);
      return true;
    },
  );
});

test("does not treat asynchronous acceptance as a confirmed Firestore save", async () => {
  await assert.rejects(
    submitEnquiry(ENQUIRY, {
      apiUrl: API_URL,
      fetcher: async () => response({ saved: true }, 202),
    }),
    /not confirmed as saved/,
  );
});
