export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatSchedule = (schedule = []) =>
  schedule.length
    ? schedule.map((x) => `${x.day} ${x.startTime}-${x.endTime}`).join(", ")
    : "-";