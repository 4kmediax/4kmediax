export const REFERENCE_COOKIE = "offers_reference";
export const isReference = (v: string | undefined): v is string => /^4KM-27-[0-9A-HJKMNP-TV-Z]{7}$/.test(v ?? "");
