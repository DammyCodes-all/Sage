/**
 * End-to-end smoke test for the Phase 0 identity flow.
 *
 * Requires `pnpm dev` in another terminal. It creates one participant, checks
 * the consent and restore routes, verifies the cookie gate, confirms the
 * recovery code is only stored as a hash, then deletes the test participant.
 *
 * Usage: pnpm smoke
 */
import { createClient } from "@libsql/client";

const baseUrl = process.env.SAGE_BASE_URL ?? "http://localhost:3000";
const databaseUrl = process.env.DATABASE_URL ?? "file:./data/sage.db";

if (!databaseUrl.startsWith("file:")) {
  console.error(
    "Refusing to run: this smoke test deletes a participant and only supports a local file database.",
  );
  process.exit(1);
}

let failures = 0;

function check(name, condition, detail = "") {
  if (condition) {
    console.log(`ok    ${name}`);
    return;
  }

  failures += 1;
  console.error(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
}

function participantCookie(response) {
  const cookies = response.headers.getSetCookie();
  return cookies.map((value) => value.split(";")[0]).join("; ");
}

async function postJson(path, body) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function main() {
  console.log(`Sage smoke test against ${baseUrl}\n`);

  const consentResponse = await postJson("/api/consent", {
    consent: true,
    aiUseFrequency: "sometimes",
    level: "300",
    course: "Computer Science",
  });
  const consent = await consentResponse.json();
  const rawConsentCookie = consentResponse.headers.getSetCookie().join("; ");
  const consentCookie = participantCookie(consentResponse);

  check("consent returns 201", consentResponse.status === 201);
  check(
    "participant code format",
    /^SAGE-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(consent.participantCode ?? ""),
    consent.participantCode,
  );
  check(
    "recovery code format",
    /^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(consent.recoveryCode ?? ""),
    consent.recoveryCode,
  );
  check("participant cookie is httpOnly", /HttpOnly/i.test(rawConsentCookie));
  check(
    "participant cookie is sameSite=lax",
    /SameSite=Lax/i.test(rawConsentCookie),
  );

  const signedInHome = await fetch(`${baseUrl}/`, {
    headers: { cookie: consentCookie },
  });
  const signedInHtml = await signedInHome.text();
  check("signed-in landing renders", signedInHome.status === 200);
  check(
    "signed-in landing shows the participant code",
    signedInHtml.includes(consent.participantCode),
  );

  const gate = await fetch(`${baseUrl}/practice`, { redirect: "manual" });
  check(
    "practice redirects without a cookie",
    gate.status === 307 && gate.headers.get("location") === "/consent",
    `${gate.status} ${gate.headers.get("location")}`,
  );

  const practice = await fetch(`${baseUrl}/practice`, {
    headers: { cookie: consentCookie },
  });
  const practiceHtml = await practice.text();
  check("practice renders with a cookie", practice.status === 200);
  check(
    "practice page content is correct",
    practiceHtml.includes("The practice bank"),
  );

  const wrongRestore = await postJson("/api/restore", {
    recoveryCode: "AAAA-BBBB-CCCC-DDDD",
  });
  check("wrong recovery code returns 404", wrongRestore.status === 404);

  const restoreResponse = await postJson("/api/restore", {
    // Lower case and no dashes: normalization should still match.
    recoveryCode: consent.recoveryCode.toLowerCase().replaceAll("-", ""),
  });
  const restored = await restoreResponse.json();
  check("correct recovery code returns 200", restoreResponse.status === 200);
  check(
    "restore returns the same participant",
    restored.participantCode === consent.participantCode,
  );

  const restoredHome = await fetch(`${baseUrl}/`, {
    headers: { cookie: participantCookie(restoreResponse) },
  });
  const restoredHtml = await restoredHome.text();
  check(
    "restore cookie signs the learner back in",
    restoredHtml.includes(consent.participantCode),
  );

  const missingConsent = await postJson("/api/consent", {
    aiUseFrequency: "often",
  });
  check("missing consent is rejected", missingConsent.status === 400);

  const badFrequency = await postJson("/api/consent", {
    consent: true,
    aiUseFrequency: "every-minute",
  });
  check("unknown AI-use option is rejected", badFrequency.status === 400);

  const shortRecovery = await postJson("/api/restore", { recoveryCode: "ABC" });
  check("short recovery code is rejected", shortRecovery.status === 400);

  const db = createClient({ url: databaseUrl });
  const stored = await db.execute({
    sql: `select participant_code, recovery_code_hash, ai_use_frequency, level, course
          from profiles where participant_code = ?`,
    args: [consent.participantCode],
  });

  check("profile is stored", stored.rows.length === 1);

  if (stored.rows.length === 1) {
    const row = stored.rows[0];
    check("AI-use answer is stored", row.ai_use_frequency === "sometimes");
    check("level is stored", row.level === "300");
    check("course is stored", row.course === "Computer Science");
    check(
      "recovery code is stored only as a hash",
      row.recovery_code_hash !== consent.recoveryCode &&
        /^[a-f0-9]{64}$/.test(row.recovery_code_hash),
    );
  }

  await db.execute({
    sql: "delete from profiles where participant_code = ?",
    args: [consent.participantCode],
  });
  db.close();

  console.log(
    `\n${failures === 0 ? "All checks passed." : `${failures} check(s) failed.`}`,
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
