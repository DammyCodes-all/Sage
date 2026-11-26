export function StudyNotice() {
  return (
    <div className="card mt-8 space-y-6 p-5 sm:p-7">
      <section>
        <h2 className="text-base font-semibold">What this is</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Sage is a research prototype built for a CSC 333 project at Lagos
          State University (LASU). It helps you check whether you understand a
          piece of code before you rely on it.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold">What you will do</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Paste code, answer a short multiple-choice quiz, rate how certain you
          are before each answer is revealed, and read the explanation. You may
          also practise questions and view your own progress.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold">What we collect</h2>
        <ul className="mt-2 space-y-1.5 text-sm leading-6 text-muted">
          <li>Your participant code and the answers you give.</li>
          <li>
            Your certainty rating, response time and the concepts you miss.
          </li>
          <li>
            The language of the code you paste, your level, your course and how
            often you say you use AI assistants.
          </li>
        </ul>
        <p className="mt-3 text-sm leading-6 text-muted">
          We do <strong className="text-foreground">not</strong> collect your
          name, email address, matric number or a password. Responses are linked
          only to your participant code.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold">Your choices</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Taking part is voluntary. You can stop at any time, and you can ask
          the research team to delete your responses by quoting your participant
          code. Your course grades are not affected by taking part or by how you
          score.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold">Keeping your history</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          This browser stays signed in with a cookie. When you start, you will
          be shown a recovery code. Save it: it is the only way to get your
          history back if you clear your browser data or use another device.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold">Questions</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Speak to the CSC 333 course coordinator or the research team before
          taking part if anything here is unclear.
        </p>
      </section>
    </div>
  );
}
