import { Card } from "@/components/ui/card";

const SECTIONS = [
  {
    title: "What this is",
    body: (
      <p>
        Sage is a research prototype built for a CSC 333 project at Lagos State
        University (LASU). It helps you check whether you understand a piece of
        code before you rely on it.
      </p>
    ),
  },
  {
    title: "What you will do",
    body: (
      <p>
        Paste code, answer a short multiple-choice quiz, rate how certain you
        are before each answer is revealed, and read the explanation. You may
        also practise questions and view your own progress.
      </p>
    ),
  },
  {
    title: "What we collect",
    body: (
      <>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Your participant code and the answers you give.</li>
          <li>
            Your certainty rating, response time and the concepts you miss.
          </li>
          <li>
            The language of the code you paste, your level, your course and how
            often you say you use AI assistants.
          </li>
        </ul>
        <p className="mt-3">
          We do <strong className="font-semibold text-foreground">not</strong>{" "}
          collect your name, email address, matric number or a password.
          Responses are linked only to your participant code.
        </p>
      </>
    ),
  },
  {
    title: "Your choices",
    body: (
      <p>
        Taking part is voluntary. You can stop at any time, and you can ask the
        research team to delete your responses by quoting your participant code.
        Your course grades are not affected by taking part or by how you score.
      </p>
    ),
  },
  {
    title: "Keeping your history",
    body: (
      <p>
        This browser stays signed in with a cookie. When you start, you will be
        shown a recovery code. Save it: it is the only way to get your history
        back if you clear your browser data or use another device.
      </p>
    ),
  },
  {
    title: "Questions",
    body: (
      <p>
        Contact Dr. K.A. Sotonwa (CSC 333 supervisor), Department of Computer
        Science, Lagos State University, if anything here is unclear or if you
        want your responses deleted. Quote your participant code.
      </p>
    ),
  },
] as const;

export function StudyNotice() {
  return (
    <Card className="mt-8 divide-y divide-border">
      {SECTIONS.map((section) => (
        <section key={section.title} className="px-5 py-5 sm:px-6">
          <h2 className="text-base font-semibold">{section.title}</h2>
          <div className="mt-2 text-small leading-6 text-muted">
            {section.body}
          </div>
        </section>
      ))}
    </Card>
  );
}
