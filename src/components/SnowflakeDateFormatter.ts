// Takes in a date value from snowflake which has timezone data ommitted
// Returns a valid date data to be used in snowflake procedure (Mutex check)
export async function formatDateFromSfToSf(
  dateString: string
): Promise<string> {
  // Add 'Z' if missing to treat it as UTC
  if (!dateString.endsWith("Z")) {
    dateString += "Z";
  }

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const pad = (n: number) => String(n).padStart(2, "0");
  const res = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate()
  )}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(
    date.getUTCSeconds()
  )}`;

  return res;
}
