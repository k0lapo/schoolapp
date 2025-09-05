import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const subjects = [
  'Mathematics',
  'English Language',
  'Biology',
  'Chemistry',
  'Physics',
  'Literature in English',
  'Civic Education',
  'Government',
  'Economics',
  'Agricultural Science',
  'Geography',
  'Commerce',
  'Computer Studies'
];

export default function AssessmentForm() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [term, setTerm] = useState('');
  const [scores, setScores] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase
        .from('students')
        .select('studentid, firstname, lastname');
      if (error) console.error(error.message);
      else setStudents(data || []);
    };

    fetchStudents();
  }, []);

  const filteredStudents =
    search.length >= 2
      ? students.filter((s) =>
          `${s.firstname} ${s.lastname} ${s.studentid}`
            .toLowerCase()
            .includes(search.toLowerCase())
        )
      : [];

  const handleScoreChange = (subject, value) => {
    setScores({ ...scores, [subject]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !term) {
      return setMessage('Please select a student and term.');
    }

    const entries = Object.entries(scores)
      .filter(([_, score]) => score !== '')
      .map(([subject, score]) => ({
        studentid: selectedStudent.studentid,
        subject,
        term,
        score: parseInt(score),
      }));

    if (entries.length === 0) {
      return setMessage('Please enter at least one score.');
    }

    const { error } = await supabase.from('assessments').insert(entries);

    if (error) {
      setMessage(`❌ Error: ${error.message}`);
    } else {
      setMessage('✅ Assessment submitted successfully!');
      setScores({});
      setTerm('');
      setSelectedStudent(null);
      setSearch('');
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Assessment Entry</h2>

      {message && <p className="text-sm text-red-600 mb-4">{message}</p>}

      {!selectedStudent ? (
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student by name or ID (min 2 letters)"
            className="w-full p-2 border border-gray-300 rounded"
          />
          {filteredStudents.length > 0 && (
            <ul className="mt-2 border rounded p-2 max-h-40 overflow-y-auto">
              {filteredStudents.map((s) => (
                <li
                  key={s.studentid}
                  onClick={() => {
                    setSelectedStudent(s);
                    setSearch('');
                  }}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                >
                  {s.firstname} {s.lastname} 
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-lg font-medium text-gray-700 mb-2">
            Entering for: <span className="text-blue-600">{selectedStudent.firstname} {selectedStudent.lastname}</span>
          </div>

          <select
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
          >
            <option value="">Select Term</option>
            <option value="First Term">First Term</option>
            <option value="Second Term">Second Term</option>
            <option value="Third Term">Third Term</option>
          </select>

          {subjects.map((subject) => (
            <div key={subject}>
              <label className="block text-sm font-medium text-gray-700">{subject}</label>
              <input
                type="number"
                value={scores[subject] || ''}
                onChange={(e) => handleScoreChange(subject, e.target.value)}
                className="w-full p-2 border border-gray-300 rounded"
                placeholder="Enter score"
              />
            </div>
          ))}

          <div className="flex gap-4 mt-6">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Submit Scores
            </button>
            <button
              type="button"
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
              onClick={() => {
                setSelectedStudent(null);
                setScores({});
                setTerm('');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
