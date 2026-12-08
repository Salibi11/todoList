export function cleaner(word) {
  
  if (!word || typeof word !== "string") {
    return {error: "Input must be valid text" };
  }

  
  const trimmed = word.trim();
  if (trimmed === "") {
    return { error: "Input cannot be empty" };
  }

 
  if (trimmed.length > 30) {
    return { error: "Input must be less than 30 characters" };
  }

  
  if (!/^\p{L}/u.test(trimmed)) {
    return {error: "Input must start with a letter" };
  }

  
  const ready = trimmed.replace(/[^\p{L}\p{N}\s]/gu, "");
  return ready.toUpperCase().trim();
}

export function cleanGmail(gmail) {
  if (typeof gmail !== "string") {
    return {error: "Gmail must be text" };
  }

  const trimmedGmail = gmail.trim().toLowerCase();
  const RGX = /^[a-z0-9._%+-]+@gmail\.com$/;

  if (!RGX.test(trimmedGmail)) {
    return {error: "Invalid gmail format" };
  }

  return trimmedGmail ;
}
