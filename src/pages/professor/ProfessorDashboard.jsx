import React from 'react'

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../../components/PageBanner";
import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { useAuth } from "../../context/AuthContext";
import { getSections } from "../../api/sections";

export default function ProfessorDashboard() {
  const { user } = useAuth();
  const myId = user._id || user.id;

  const [sections, setSections] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSections(undefined, myId);
        setSections(res.data.sections);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard");
      }
    };
    load();
  }, [myId]);

  const totalStudents = (sections || []).reduce((sum, s) => sum + s.enrolledCount, 0);

  return (
    <div className="flex flex-col gap-5">
      <PageBanner title="Professor dashboard" subtitle={`Welcome back, ${user.name}`} />

      {error && <ErrorMessage message={error} />}
      {!sections && !error && <Loader />}

      {sections && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="My sections" value={sections.length} color="indigo" />
            <StatCard label="Total students" value={totalStudents} color="emerald" />
          </div>
          <Link
            to="/professor/sections"
            className="w-fit rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700"
          >
            View my sections
          </Link>
        </>
      )}
    </div>
  );
}