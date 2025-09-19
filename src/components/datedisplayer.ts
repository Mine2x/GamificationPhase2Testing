export const datedisplaysf = (sfdate: string): string => {
  const trimmedDateStr = sfdate.replace(/\.\d+$/, ''); // removes nanoseconds
  const utcDate = new Date(trimmedDateStr + 'Z'); // parse as UTC

  return isNaN(utcDate.getTime())
    ? sfdate
    : utcDate.toLocaleString(); // auto-converts to local time
};