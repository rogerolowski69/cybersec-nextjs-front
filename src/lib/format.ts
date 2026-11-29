const DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (isoDate: string): string =>
  DATE.format(new Date(`${isoDate}T00:00:00Z`));
