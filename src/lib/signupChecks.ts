// The same checks, in the same order, as the app's sign_up_screen.dart.

export const PHONE_LENGTH = 10;

/** Null when the number is complete. `digits` holds digits only. */
export function phoneError(digits: string): string | null {
  if (digits.length === PHONE_LENGTH) return null;
  return digits ? 'Enter a valid 10-digit phone number.' : 'Enter your phone number to continue.';
}

export const AGE_ERROR = 'Tick “I’m 18 or older” to continue.';
