import { useEffect, useState } from "react";
import { getSessions } from "../../api/sessions";
import { formatDay, formatTime } from "../../utils/format";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";
import StatusChip from "../../components/StatusChip";

export default function TimetablePage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // aaj subah se aage ki classes
        const res = await getSessions({ from: today.toISOString() });
        setSessions(res.data.sessions);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load timetable");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // din ke hisaab se guroh banao (backend pehle se waqt ki tarteeb me bhejta hai)
  const days = Object.entries(
    sessions.reduce((groups, s) => {
      const key = new Date(s.startAt).toDateString();
      (groups[key] = groups[key] || []).push(s);
      return groups;
    }, {})
  );

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold text-slate-900">Timetable</h1>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : days.length === 0 ? (
        <EmptyState message="No upcoming classes" />
      ) : (
        days.map(([day, items]) => (
          <section key={day} className="flex flex-col gap-3">
            <h2 className="text-lg font-bold text-indigo-900">{formatDay(items[0].startAt)}</h2>
            {items.map((s) => (
              <div
                key={s._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-white p-4 shadow-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {s.sectionId?.courseId?.code} {s.sectionId?.courseId?.title}
                    <span className="font-normal text-slate-600"> (section {s.sectionId?.sectionCode})</span>
                  </p>
                  <p className="text-sm text-slate-700">
                    {formatTime(s.startAt)} to {formatTime(s.endAt)}
                    {s.room && `, room ${s.room}`}
                  </p>
                  {s.topic && <p className="text-sm text-slate-600">Topic: {s.topic}</p>}
                  {s.status === "Cancelled" && s.cancelReason && (
                    <p className="text-sm text-red-800">Cancelled: {s.cancelReason}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {s.meetingLink && s.status !== "Cancelled" && (
                    <a
                      href={s.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                    >
                      Join online
                    </a>
                  )}
                  <StatusChip status={s.status} />
                </div>
              </div>
            ))}
          </section>
        ))
      )}
    </div>
  );
}