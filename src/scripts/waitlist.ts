/* The launch-updates signup. Posts straight to the same "Rilo Waitlist"
   Google Form as the old site (same form, same field), so emails keep
   landing in the Rilo Waitlist sheet. mode:'no-cors' means the browser
   sends it but we can't read the reply, so a finished request counts
   as sent. */

const WAITLIST_ACTION =
  'https://docs.google.com/forms/d/e/1FAIpQLSc6je1N1Jibhe63PQ7PoaXR2IuIu1c3qspHluXf7-0kaGcFuA/formResponse';
/* the form's one question: "Email" */
const WAITLIST_FIELD = 'entry.849613997';

/* loose on purpose: something@something.tld with no spaces */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function wireWaitlist() {
  const form = document.getElementById('waitlist-form') as HTMLFormElement | null;
  if (!form) return;
  const input = document.getElementById('wait-email') as HTMLInputElement;
  const button = document.getElementById('wait-submit') as HTMLButtonElement;
  const error = document.getElementById('wait-error') as HTMLElement;
  const done = document.getElementById('wait-done') as HTMLElement;
  const label = button.textContent ?? 'notify me';

  const fail = (msg: string) => {
    error.textContent = msg;
    error.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  };
  const clear = () => {
    error.hidden = true;
    error.textContent = '';
    input.removeAttribute('aria-invalid');
  };
  input.addEventListener('input', clear);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!email) return fail('looks like you left that blank. pop your email in.');
    if (!EMAIL.test(email)) return fail("that doesn't look like an email. mind checking it?");

    clear();
    button.disabled = true;
    button.textContent = 'sending…';

    const body = new URLSearchParams();
    body.append(WAITLIST_FIELD, email);
    try {
      await fetch(WAITLIST_ACTION, { method: 'POST', mode: 'no-cors', body });
    } catch {
      button.disabled = false;
      button.textContent = label;
      return fail("couldn't reach the list just then. try again in a sec?");
    }

    form.hidden = true;
    done.hidden = false;
    /* /js/survey.js offers the optional survey and sends this email with it */
    document.dispatchEvent(new CustomEvent('waitlist:joined', { detail: { email } }));
  });
}
