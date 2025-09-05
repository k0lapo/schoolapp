import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";

export default function AttendanceForm() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState("");
  const [statusType, setStatusType] = useState("");
  const [selectedClass, setSelectedClass] = useState("All");

  // Predefined classes
  const predefinedClasses = ["JSS1", "JSS2", "JSS3", "SSS1", "SSS2", "SSS3"];

  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase
        .from("students")
        .select("studentid, firstname, lastname, class");

      if (error) {
        console.warn("⚠️ Could not fetch 'class' column.", error.message);

        // Fallback without class column
        const { data: fallbackData, error: fallbackError } = await supabase
          .from("students")
          .select("studentid, firstname, lastname");

        if (fallbackError) {
          console.error("❌ Error fetching students:", fallbackError.message);
        } else {
          setStudents(
            fallbackData.map((s) => ({
              ...s,
              class: "Unassigned",
            }))
          );
        }
      } else {
        setStudents(data);
      }
    };

    fetchStudents();
  }, []);

  const handleStatusChange = (studentid, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentid]: status,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const entries = students
      .filter((s) => attendance[s.studentid])
      .map((s) => ({
        studentid: s.studentid,
        date,
        status: attendance[s.studentid],
      }));

    if (entries.length === 0) {
      setStatusType("error");
      return setMessage("Please mark attendance for at least one student.");
    }

    const { error } = await supabase
      .from("attendance")
      .upsert(entries, { onConflict: ["studentid", "date"] });

    if (error) {
      setStatusType("error");
      setMessage(`❌ Error: ${error.message}`);
    } else {
      setStatusType("success");
      setMessage("✅ Attendance submitted successfully!");
      setAttendance({});
    }
  };

  // Filter students by selected class
  const filteredStudents =
    selectedClass === "All"
      ? students
      : students.filter((s) => s.class === selectedClass);

  // Group students by class (only filtered ones)
  const groupedByClass = [...predefinedClasses, "Unassigned"].reduce(
    (acc, className) => {
      acc[className] = filteredStudents.filter((s) => s.class === className);
      return acc;
    },
    {}
  );

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Mark Attendance</h1>

      {message && (
        <p
          className={`mb-4 text-sm ${
            statusType === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date Picker */}
        <div className="flex gap-4 items-center">
          <div>
            <label className="text-sm font-medium">Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="block mt-1 border border-gray-300 rounded px-3 py-2 w-full max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Class Filter Dropdown */}
          <div>
            <label className="text-sm font-medium">Filter by Class:</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="block mt-1 border border-gray-300 rounded px-3 py-2 w-full max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Classes</option>
              {predefinedClasses.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
              <option value="Unassigned">Unassigned</option>
            </select>
          </div>
        </div>

        {/* Classes */}
        <div className="space-y-6">
          {Object.entries(groupedByClass).map(([className, classStudents]) =>
            classStudents.length > 0 ? (
              <div key={className} className="border rounded-lg shadow-sm">
                <div className="flex justify-between items-center px-4 py-3 bg-gray-100">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {className}
                  </h2>
                  <p className="text-sm text-gray-600">
                    ✅ Present:{" "}
                    {
                      classStudents.filter(
                        (s) => attendance[s.studentid] === "Present"
                      ).length
                    }{" "}
                    | ❌ Absent:{" "}
                    {
                      classStudents.filter(
                        (s) => attendance[s.studentid] === "Absent"
                      ).length
                    }
                  </p>
                </div>

                <div className="divide-y">
                  {classStudents.map((s) => (
                    <div
                      key={s.studentid}
                      className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 transition"
                    >
                      <p className="font-medium text-gray-800">
                        {s.firstname} {s.lastname}
                      </p>

                      <div className="flex gap-4">
                        {["Present", "Absent"].map((status) => (
                          <label
                            key={status}
                            className="flex items-center gap-1 text-sm"
                          >
                            <input
                              type="radio"
                              name={`status-${s.studentid}`}
                              value={status}
                              checked={attendance[s.studentid] === status}
                              onChange={() =>
                                handleStatusChange(s.studentid, status)
                              }
                            />
                            {status}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>

        {/* Submit & History Buttons */}
        <div className="sticky bottom-0 bg-white py-4 flex gap-4">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Submit Attendance
          </button>

          <Link
            to="/history"
            className="w-full sm:w-auto px-6 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-800 transition text-center"
          >
            View Attendance History
          </Link>
        </div>
      </form>
    </div>
  );
}
