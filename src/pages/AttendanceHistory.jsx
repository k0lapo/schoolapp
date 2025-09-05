import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function AttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("attendance")
        .select(
          "studentid, date, status, students:studentid (firstname, lastname, class)"
        )
        .order("date", { ascending: false });

      if (error) console.error("Error fetching attendance history:", error.message);
      else setRecords(data);

      setLoading(false);
    };

    fetchHistory();
  }, []);

  // Unique classes
  const classList = [...new Set(records.map((r) => r.students?.class))];

  // Apply filters
  const filtered = records.filter((r) => {
    const classMatch = selectedClass ? r.students?.class === selectedClass : true;
    const dateMatch = selectedDate ? r.date === selectedDate : true;
    return classMatch && dateMatch;
  });

  // Summary by class & date
  const summary = filtered.reduce((acc, r) => {
    const key = `${r.students?.class}-${r.date}`;
    if (!acc[key]) {
      acc[key] = {
        class: r.students?.class,
        date: r.date,
        present: 0,
        absent: 0,
      };
    }
    if (r.status === "Present") acc[key].present++;
    if (r.status === "Absent") acc[key].absent++;
    return acc;
  }, {});

  // Student stats
  const studentStats = filtered.reduce((acc, r) => {
    const id = r.studentid;
    if (!acc[id]) {
      acc[id] = {
        studentid: id,
        name: `${r.students?.firstname} ${r.students?.lastname}`,
        class: r.students?.class,
        total: 0,
        present: 0,
      };
    }
    acc[id].total++;
    if (r.status === "Present") acc[id].present++;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto mt-10 p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        📊 Attendance History
      </h1>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2"
        >
          <option value="">All Classes</option>
          {classList.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2"
        />
      </div>

      {loading ? (
        <p className="text-center text-gray-500">Loading attendance history...</p>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-500">No records found.</p>
      ) : (
        <div className="space-y-10">
          {/* Section 1: Summary */}
          <section>
            <h2 className="text-xl font-semibold mb-4">📅 Class & Date Summary</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse bg-white shadow rounded-lg">
                <thead>
                  <tr className="bg-gray-100 text-left">
                    <th className="px-4 py-2">Class</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">✅ Present</th>
                    <th className="px-4 py-2">❌ Absent</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(summary).map((s, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="px-4 py-2">{s.class}</td>
                      <td className="px-4 py-2">{s.date}</td>
                      <td className="px-4 py-2 text-green-600 font-semibold">
                        {s.present}
                      </td>
                      <td className="px-4 py-2 text-red-600 font-semibold">
                        {s.absent}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 2: Student Percentages */}
          <section>
            <h2 className="text-xl font-semibold mb-4">
              📈 Student Attendance Percentages
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.values(studentStats).map((s) => {
                const percentage =
                  s.total > 0 ? Math.round((s.present / s.total) * 100) : 0;
                return (
                  <div
                    key={s.studentid}
                    className="p-4 border rounded-lg bg-white shadow flex justify-between items-center"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{s.name}</p>
                      <p className="text-sm text-gray-500">Class: {s.class}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        percentage >= 75
                          ? "bg-green-100 text-green-700"
                          : percentage >= 50
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 3: Detailed Records */}
          <section>
            <h2 className="text-xl font-semibold mb-4">📋 Detailed Records</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse bg-white shadow rounded-lg">
                <thead>
                  <tr className="bg-gray-100 text-left">
                    <th className="px-4 py-2">Student</th>
                    <th className="px-4 py-2">Class</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="px-4 py-2">
                        {r.students?.firstname} {r.students?.lastname}
                      </td>
                      <td className="px-4 py-2">{r.students?.class}</td>
                      <td className="px-4 py-2">{r.date}</td>
                      <td
                        className={`px-4 py-2 font-semibold ${
                          r.status === "Present" ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {r.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
