
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { counsellingFormConfig } from "@/config/counselling-form";
import { getAdminDb, hasFirebaseAdminConfig } from "@/lib/firebase/admin";
import { dispatchLeadNotification } from "@/lib/notifications/leadAlert";
import { checkLeadRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  contactPayloadSchema,
  counsellingPayloadSchema,
  partitionLeadValues,
} from "@/lib/validation/counselling";
import type { Lead } from "@/types";

const MIN_HUMAN_SUBMIT_MS = 1200;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHoneypotTriggered(body: unknown): boolean {
  return (
    isObject(body) &&
    typeof body.honeypot === "string" &&
    body.honeypot.trim().length > 0
  );
}

function isTooFast(startedAt: unknown): boolean {
  return (
    typeof startedAt === "number" &&
    Number.isFinite(startedAt) &&
    Date.now() - startedAt < MIN_HUMAN_SUBMIT_MS
  );
}

function getValidationErrors(
  issues: Array<{ path: PropertyKey[]; message: string }>,
  nested = false
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  for (const issue of issues) {
    const key = String(
      nested ? issue.path[1] ?? issue.path[0] ?? "form" : issue.path[0] ?? "form"
    );

    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }

  return fieldErrors;
}

async function checkSubmissionRateLimit(request: Request) {
  const clientIp = getClientIp(request);
  const rate = await checkLeadRateLimit(clientIp);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          rate.reason ||
          "Too many submissions from your network. Please wait a few minutes and try again.",
      },
      { status: rate.mode === "unconfigured_prod" ? 503 : 429 }
    );
  }

  return null;
}

function missingFirebaseResponse() {
  if (process.env.NODE_ENV === "production") {
    console.error(
      "[Leads] Firebase Admin SDK missing in production for POST /api/leads"
    );

    return NextResponse.json(
      {
        error:
          "Unable to save your enquiry right now. Please try again later or contact us directly.",
      },
      { status: 500 }
    );
  }

  return null;
}

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (!isObject(rawBody)) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  // Return a fake success for honeypot-triggered bot submissions.
  if (isHoneypotTriggered(rawBody)) {
    return NextResponse.json(
      {
        ok: true,
        leadId: "ok",
        isDuplicatePhone: false,
        notificationSent: false,
      },
      { status: 201 }
    );
  }

  const isContact = rawBody.leadType === "contact";

  // Shared rate limiting for both submission types.
  const rateLimitResponse = await checkSubmissionRateLimit(request);
  if (rateLimitResponse) return rateLimitResponse;

  if (isContact) {
    const parsed = contactPayloadSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your contact form details.",
          fieldErrors: getValidationErrors(parsed.error.issues),
        },
        { status: 400 }
      );
    }

    const { name, email, phone, message, startedAt, sourcePage } = parsed.data;

    if (isTooFast(startedAt)) {
      return NextResponse.json(
        {
          error:
            "Submission was too fast. Please review your details and try again.",
        },
        { status: 400 }
      );
    }

    const missingFirebase = missingFirebaseResponse();
    if (missingFirebase) return missingFirebase;

    const nowIso = new Date().toISOString();

    if (!hasFirebaseAdminConfig()) {
      const previewId = `preview-${Date.now().toString(36)}`;

      console.info("Contact enquiry validated in development mode", {
        leadId: previewId,
      });

      return NextResponse.json(
        {
          ok: true,
          leadId: previewId,
          notificationSent: false,
          persisted: false,
        },
        { status: 201 }
      );
    }

    try {
      const db = getAdminDb();
      const enquiryRef = db.collection("leads").doc();

      const enquiryRecord: Lead = {
        id: enquiryRef.id,
        leadType: "contact",
        name,
        email,
        phone,
        message,
        status: "new",
        sourcePage: sourcePage || "/contact",
        assignedTo: null,
        notes: "",
        notificationSent: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await enquiryRef.set(enquiryRecord);

      const todayId = nowIso.slice(0, 10);

      try {
        await db
          .collection("analyticsDaily")
          .doc(todayId)
          .set(
            {
              date: todayId,
              contactEnquiriesCount: FieldValue.increment(1),
              updatedAt: nowIso,
            },
            { merge: true }
          );
      } catch {
        console.error("Failed to increment contactEnquiriesCount", {
          enquiryId: enquiryRef.id,
          date: todayId,
        });
      }

      let notificationSent = false;

      try {
        const outcome = await dispatchLeadNotification(enquiryRecord);
        notificationSent = outcome.sent;

        if (notificationSent) {
          await enquiryRef.update({
            notificationSent: true,
            updatedAt: new Date().toISOString(),
          });
        }
      } catch {
        console.error("Contact notification unexpected error", {
          enquiryId: enquiryRef.id,
        });
      }

      console.info("Contact enquiry created", {
        enquiryId: enquiryRef.id,
        notificationSent,
      });

      return NextResponse.json(
        {
          ok: true,
          leadId: enquiryRef.id,
          notificationSent,
          persisted: true,
        },
        { status: 201 }
      );
    } catch (err) {
      console.error("Failed to persist contact enquiry", {
        message: err instanceof Error ? err.message : "unknown_error",
      });

      return NextResponse.json(
        {
          error:
            "Unable to save your message right now. Please try again later.",
        },
        { status: 500 }
      );
    }
  }

  // Existing counselling submission flow.
  const parsed = counsellingPayloadSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted form fields.",
        fieldErrors: getValidationErrors(parsed.error.issues, true),
      },
      { status: 400 }
    );
  }

  const { values, startedAt, sourcePage } = parsed.data;

  if (isTooFast(startedAt)) {
    return NextResponse.json(
      {
        error:
          "Submission was too fast. Please review your details and try again.",
      },
      { status: 400 }
    );
  }

  const { core, customFields } = partitionLeadValues(values);
  const nowIso = new Date().toISOString();
  const consentTimestamp = nowIso;
  const consentVersion = counsellingFormConfig.consentVersion;

  const missingFirebase = missingFirebaseResponse();
  if (missingFirebase) return missingFirebase;

  if (!hasFirebaseAdminConfig()) {
    const previewId = `preview-${Date.now().toString(36)}`;

    console.info("Lead validated in development mode (Firestore unconfigured)", {
      leadId: previewId,
      domain: core.interestedDomain,
    });

    return NextResponse.json(
      {
        ok: true,
        leadId: previewId,
        isDuplicatePhone: false,
        notificationSent: false,
        persisted: false,
      },
      { status: 201 }
    );
  }

  try {
    const db = getAdminDb();

    let isDuplicatePhone = false;
    let duplicateOfLeadId: string | null = null;

    try {
      const existingSnap = await db
        .collection("leads")
        .where("phone", "==", core.phone)
        .limit(1)
        .get();

      if (!existingSnap.empty) {
        isDuplicatePhone = true;
        duplicateOfLeadId = existingSnap.docs[0].id;
      }
    } catch {
      console.error("Duplicate phone lookup failed; continuing lead save");
    }

    const leadRef = db.collection("leads").doc();

    const leadRecord: Lead = {
      id: leadRef.id,
      leadType: "counselling",
      ...core,
      consentTimestamp,
      consentVersion,
      isDuplicatePhone,
      duplicateOfLeadId,
      customFields,
      status: "new",
      sourcePage: sourcePage || "/counselling",
      assignedTo: null,
      notes: "",
      notificationSent: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await leadRef.set(leadRecord);

    const todayId = nowIso.slice(0, 10);

    try {
      await db
        .collection("analyticsDaily")
        .doc(todayId)
        .set(
          {
            date: todayId,
            leadsCount: FieldValue.increment(1),
            updatedAt: nowIso,
          },
          { merge: true }
        );
    } catch {
      console.error("Failed to increment analyticsDaily leadsCount", {
        leadId: leadRef.id,
        date: todayId,
      });
    }

    let notificationSent = false;

    try {
      const outcome = await dispatchLeadNotification(leadRecord);
      notificationSent = outcome.sent;

      if (notificationSent) {
        await leadRef.update({
          notificationSent: true,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {
      console.error("Lead notification unexpected error", {
        leadId: leadRef.id,
      });
    }

    console.info("Lead created", {
      leadId: leadRef.id,
      domain: core.interestedDomain,
      isDuplicatePhone,
      notificationSent,
    });

    return NextResponse.json(
      {
        ok: true,
        leadId: leadRef.id,
        isDuplicatePhone,
        notificationSent,
        persisted: true,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Failed to persist lead to Firestore", {
      message: err instanceof Error ? err.message : "unknown_error",
    });

    return NextResponse.json(
      {
        error:
          "Unable to save your counselling request right now. Please try again or reach us on WhatsApp.",
      },
      { status: 500 }
    );
  }
}
