
import type { Lead } from "@/types";

export interface NotificationOutcome {
  sent: boolean;
  channels: string[];
}

/**
 * Sends instant lead alerts through a configured webhook and/or Resend email.
 * Never blocks lead persistence and never logs personal information.
 */
export async function dispatchLeadNotification(
  lead: Lead
): Promise<NotificationOutcome> {
  const channels: string[] = [];
  const isContact = (lead.leadType ?? "counselling") === "contact";

  const webhookUrl = process.env.LEAD_WEBHOOK_URL;

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isContact
            ? {
                event: "new_contact_enquiry",
                leadId: lead.id,
                leadType: "contact",
                name: lead.name,
                phone: lead.phone || "",
                email: lead.email,
                message: lead.message || "",
                sourcePage: lead.sourcePage,
                createdAt: lead.createdAt,
              }
            : {
                event: "new_student_lead",
                leadId: lead.id,
                leadType: "counselling",
                name: lead.name,
                phone: lead.phone,
                email: lead.email,
                city: lead.city,
                state: lead.state,
                stream: lead.stream,
                percentage12th: lead.percentage12th,
                interestedDomain: lead.interestedDomain,
                budgetRange: lead.budgetRange,
                callbackPreference: lead.callbackPreference,
                isDuplicatePhone: Boolean(lead.isDuplicatePhone),
                sourcePage: lead.sourcePage,
                createdAt: lead.createdAt,
              }
        ),
      });

      if (response.ok) {
        channels.push("webhook");
      } else {
        console.error("Lead webhook returned non-OK status", {
          leadId: lead.id,
          status: response.status,
        });
      }
    } catch {
      console.error("Lead webhook dispatch failed", { leadId: lead.id });
    }
  }

  const resendKey = process.env.RESEND_API_KEY;
  const emailTo = process.env.NOTIFICATION_EMAIL_TO;
  const emailFrom = process.env.NOTIFICATION_EMAIL_FROM;

  if (resendKey && emailTo && !emailFrom) {
    console.warn(
      "Skipping lead email alert because NOTIFICATION_EMAIL_FROM is not configured",
      { leadId: lead.id }
    );
  }

  if (resendKey && emailTo && emailFrom) {
    try {
      const subject = isContact
        ? "New Contact Enquiry"
        : `New Class 12 Lead (${lead.interestedDomain || "General"})${
            lead.isDuplicatePhone ? " [Repeat Phone]" : ""
          }`;

      const emailText = isContact
        ? [
            `Enquiry ID: ${lead.id}`,
            `Name: ${lead.name}`,
            `Email: ${lead.email}`,
            `Phone: ${lead.phone || "Not provided"}`,
            "",
            "Message:",
            lead.message || "",
            "",
            `Source Page: ${lead.sourcePage}`,
            `Submitted At: ${lead.createdAt}`,
          ].join("\n")
        : [
            `Lead ID: ${lead.id}`,
            `Name: ${lead.name}`,
            `Phone: ${lead.phone}`,
            `Email: ${lead.email}`,
            `Location: ${lead.city}, ${lead.state}`,
            `12th Profile: ${lead.stream} (${lead.board}) - ${lead.percentage12th ?? "N/A"}%`,
            `Entrance Exams: ${lead.entranceExams || "None specified"}`,
            `Domain / Course: ${lead.interestedDomain} / ${lead.interestedCourse || "Open"}`,
            `Budget: ${lead.budgetRange}`,
            `Callback: ${lead.callbackPreference}`,
            `Source Page: ${lead.sourcePage}`,
          ].join("\n");

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [emailTo],
          subject,
          text: emailText,
        }),
      });

      if (response.ok) {
        channels.push("email");
      } else {
        console.error("Lead email alert returned non-OK status", {
          leadId: lead.id,
          status: response.status,
        });
      }
    } catch {
      console.error("Lead email dispatch failed", { leadId: lead.id });
    }
  }

  return {
    sent: channels.length > 0,
    channels,
  };
}
