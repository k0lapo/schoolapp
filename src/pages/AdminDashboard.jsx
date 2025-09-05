import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assessments, setAssessments] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState('First Term');
  const [attendanceStats, setAttendanceStats] = useState({ present: 0, absent: 0 });


  useEffect(() => {
    const fetchData = async () => {
      const { data: studentData } = await supabase.from('students').select('*');
      const { data: staffData } = await supabase.from('staff').select('*');
      setStudents(studentData || []);
      setStaff(staffData || []);
    };

    fetchData();
  }, []);

  

  const fetchAssessments = async (studentId) => {
    const { data, error } = await supabase
      .from('assessments')
      .select('*')
      .eq('studentid', studentId);

    if (!error) {
      setAssessments(data || []);
    }
  };

  const fetchAttendanceStats = async (studentId) => {
  const { data, error } = await supabase
    .from('attendance')
    .select('status')
    .eq('studentid', studentId);

  if (!error && data) {
    const presentCount = data.filter((entry) => entry.status === 'Present').length;
    const absentCount = data.filter((entry) => entry.status === 'Absent').length;
    setAttendanceStats({ present: presentCount, absent: absentCount });
  } else {
    setAttendanceStats({ present: 0, absent: 0 });
  }
};


  const handleProfileClick = (user) => {
  setSelectedUser(user);
  setIsModalOpen(true);

  if (user.type === 'Student') {
    fetchAssessments(user.data.studentid);
    fetchAttendanceStats(user.data.studentid); // ← Add this line
  } else {
    setAssessments([]);
    setAttendanceStats({ present: 0, absent: 0 });
  }
};


  const getFilteredRegistrations = () => {
    let list = [];

    const staffTeachers = staff.filter((s) => s.role === 'teacher');
    const staffNonTeachers = staff.filter((s) => s.role !== 'teacher');

    if (filter === 'students' || filter === 'all') {
      list.push(
        ...students
          .filter((s) =>
            [s.firstname, s.lastname, s.class, s.studentid]
              .join(' ')
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
          )
          .map((s) => ({
            id: s.id,
            name: `${s.firstname} ${s.lastname}`,
            type: 'Student',
            extra: s.class || '',
            data: s,
          }))
      );
    }

    if (filter === 'staff' || filter === 'all') {
      list.push(
        ...staffNonTeachers
          .filter((s) =>
            [s.firstname, s.lastname, s.department, s.position, s.staffID]
              .join(' ')
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
          )
          .map((s) => ({
            id: s.id,
            name: `${s.firstname} ${s.lastname}`,
            type: 'Staff',
            extra: s.position || '',
            data: s,
          }))
      );
    }

    if (filter === 'teachers' || filter === 'all') {
      list.push(
        ...staffTeachers
          .filter((s) =>
            [s.firstname, s.lastname, s.department, s.position, s.staffID]
              .join(' ')
              .toLowerCase()
              .includes(searchQuery.toLowerCase())
          )
          .map((s) => ({
            id: s.id,
            name: `${s.firstname} ${s.lastname}`,
            type: 'Teacher',
            extra: s.position || '',
            data: s,
          }))
      );
    }

    return list;
  };

  const totalTeachers = staff.filter((s) => s.role === 'teacher').length;
  const totalNonTeachers = staff.length - totalTeachers;

  const statistics = [
    `Total Students: ${students.length}`,
    `Total Staff: ${totalNonTeachers}`,
    `Total Teachers: ${totalTeachers}`,
  ];

  const filteredList = getFilteredRegistrations();

  const filteredAssessments = assessments.filter(a => a.term === selectedTerm);

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-center">Admin Dashboard</h2>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full md:w-48 px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="all">All</option>
          <option value="students">Students</option>
          <option value="staff">Staff</option>
          <option value="teachers">Teachers</option>
        </select>

        <input
          type="text"
          placeholder="Search by name, ID, or class"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {statistics.map((stat, idx) => (
          <div
            key={idx}
            className="bg-gray-100 p-4 rounded-md shadow text-center font-medium"
          >
            {stat}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredList.map((item) => (
          <div
            key={item.id}
            onClick={() => handleProfileClick(item)}
            className="bg-white p-4 rounded-md shadow border hover:shadow-md transition cursor-pointer"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <span
                className={`inline-block px-2 py-0.5 text-xs rounded ${
                  item.type === 'Student'
                    ? 'bg-green-100 text-green-800'
                    : item.type === 'Teacher'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {item.type}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {item.type === 'Student' ? `Class: ${item.extra}` : `Position: ${item.extra}`}
            </p>
          </div>
        ))}
      </div>

      <Link to="/assessment" className="block mt-8 text-blue-500 hover:underline text-center">
        Add Assessment
      </Link>

      <Link to="/attendance" className="block mt-8 text-blue-500 hover:underline text-center">
        Mark Attendance
      </Link>

      {/* Modal */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
          <div className="bg-white w-full max-w-xl p-6 rounded-lg shadow-lg relative overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600"
            >
              &times;
            </button>
            <h3 className="text-xl font-semibold mb-2">{selectedUser.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{selectedUser.type}</p>

            {/* Detailed Info */}
            {selectedUser.type === 'Student' && (
              <>
                <p className="mb-2 text-sm text-gray-600">
                Student ID: {selectedUser.data.studentid} <br />
                Class: {selectedUser.data.class} <br />
                Date of Birth: {selectedUser.data.dob || 'N/A'} <br />
                Guardian: {selectedUser.data.guardian || 'N/A'} <br />
                Contact: {selectedUser.data.phone || selectedUser.data.contact || 'N/A'} <br />
                Attendance Summary:
                <span className="text-green-600 ml-1">Present: {attendanceStats.present}</span>, 
                <span className="text-red-600 ml-2">Absent: {attendanceStats.absent}</span>
              </p>


                <div className="mt-4">
                  <label className="text-sm font-medium">Select Term:</label>
                  <select
                    className="block w-full mt-1 border border-gray-300 rounded px-2 py-1"
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                  >
                    <option value="First Term">First Term</option>
                    <option value="Second Term">Second Term</option>
                    <option value="Third Term">Third Term</option>
                  </select>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium mb-2">Assessments:</h4>
                  {filteredAssessments.length > 0 ? (
                    <ul className="space-y-1">
                      {filteredAssessments.map((assess, idx) => (
                        <li key={idx} className="text-sm text-gray-700">
                          {assess.subject}: {assess.score}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No assessment data for this term.</p>
                  )}
                </div>
              </>
            )}

            {selectedUser.type !== 'Student' && (
              <>
                <p className="mb-2 text-sm text-gray-600">
                  Staff ID: {selectedUser.data.staffID} <br />
                  Department: {selectedUser.data.department || 'N/A'} <br />
                  Position: {selectedUser.data.position || 'N/A'} <br />
                  Qualifications: {selectedUser.data.qualifications || 'N/A'} <br />
                  Contact: {selectedUser.data.phone || selectedUser.data.contact || 'N/A'}
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
