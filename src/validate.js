/* Our own words for an empty or wrong field (2026-12-26, the user: "'please fill out this field' error should be in
   our style"). Forms carry noValidate, so the browser's bubble never shows; the submit handler calls problem(form)
   first and puts what it returns in the form's own error line. It also moves the cursor to the field at fault.
   A field can name its own empty message with data-missing="…". */
export function problem(form) {
  for (const el of form.elements) {
    if (!el.willValidate || el.validity.valid) continue;
    const v = el.validity, email = el.type === 'email';
    el.focus();
    if (v.valueMissing) return el.dataset.missing || (email ? 'Enter your email address first.' : 'This one can’t be left empty.');
    if (v.typeMismatch && email) return 'That doesn’t look like an email address. Check it and try again.';
    if (v.tooShort) return `A little more, please: at least ${el.minLength} characters.`;
    if (v.tooLong) return `That’s too long: ${el.maxLength} characters at most.`;
    return 'Check this field and try again.';
  }
  return null;
}
