// REGEX CONFIGURATIONS
// Name: Only allows English letters and spaces, between 2 and 50 characters.
export const NAME_REGEX = /^[a-zA-Z\s]{2,50}$/;

// Comments: Allows letters, numbers, spaces, and common punctuation. Length 5 to 500 characters.
// Excluding < and > also helps block basic client-side HTML/Script injection attempts.
export const COMMENTS_REGEX = /^[a-zA-Z0-9\s.,!?'"()\-]{5,500}$/;
