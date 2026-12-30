import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSection } from "../../api/sections";
import { getSectionRoster } from "../../api/enrollments";
import { formatDate, formatSchedule } from "../../utils/format";
import PageBanner from "../../components/PageBanner";
import DataTable from "../../components/DataTable";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

export default function RosterPage() {
  const { sectionId } = useParams(); // URL se: /professor/sections/:sectionId
  const [section, setSection] = useState(null);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [s, r] = await Promise.all([getSection(sectionId), getSectionRoster(sectionId)]);
        setSection(s.data.section);
        setRoster(r.data.roster);
      } catch (err) {
        // jaise "You are not assigned to this section"
        setError(err.response?.data?.message || "Could not load roster");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sectionId]);

  const columns = [
    { header: "#", render: (e) => roster.indexOf(e) + 1 },
    { header: "ID", render: (e) => <span className="font-semibold">{e.studentId?.institutionalId}</span> },
    { header: "Name", render: (e) => e.studentId?.name },
    { header: "Email", render: (e) => e.studentId?.email },
    { header: "Enrolled on", render: (e) => formatDate(e.enrolledAt) },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Link to="/professor/sections" className="w-fit text-sm font-semibold text-indigo-700 hover:underline">
        Back to my sections
      </Link>

      {error && <ErrorMessage message={error} />}
      {loading && <Loader />}

      {section && (
        <>
          <PageBanner
            title={`${section.courseId?.code} ${section.courseId?.title}`}
            subtitle={`Section ${section.sectionCode}, ${section.termId?.name}, ${formatSchedule(section.schedule)}`}
            tag={`${roster.length} / ${section.capacity} students`}
          />
          {roster.length === 0 ? (
            <EmptyState message="No students are enrolled yet" />
          ) : (
            <DataTable columns={columns} rows={roster} />
          )}
        </>
      )}
    </div>
  );
}