import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import bcrypt from 'bcryptjs';

export default function StudentRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [classes, setClasses] = useState([]);

  const fields = [
    ['Student ID', 'student_id'],
    ['First Name', 'firstname'],
    ['Last Name', 'lastname'],
    ['Date of Birth', 'dob', 'date'],
    ['Gender', 'gender', 'select'],
    ['Guardian Name', 'guardian'],
    ['Guardian Phone', 'phone', 'tel'],
    ['Address', 'address'],
    ['Email', 'email', 'email'],
    ['Password', 'password', 'password'],
  ];

  useEffect(() => {
    const fetchClasses = async () => {
      const { data, error } = await supabase.from('classes').select('*');
      if (error) {
        console.error('Failed to load classes:', error.message);
      } else {
        setClasses(data);
      }
    };

    fetchClasses();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleClassChange = async (e) => {
  const selectedClassId = e.target.value;
  setFormData((prev) => ({ ...prev, class: selectedClassId }));

  if (!formData.student_id) return;

  const { error } = await supabase
    .from('students')
    .update({ class: selectedClassId })
    .eq('studentid', formData.studentid);

  if (error) {
    console.error('Failed to update class:', error.message);
  } else {
    console.log('Class updated successfully');
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const {
      student_id,
      firstname,
      lastname,
      dob,
      gender,
      class_id,
      guardian,
      phone,
      address,
      email,
      password,
    } = formData;

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      const { error } = await supabase.from('students').insert([
        {
          student_id,
          firstname,
          lastname,
          dob,
          gender,
          class_id,
          guardian,
          phone,
          address,
          email,
          password: hashedPassword,
        },
      ]);

      if (error) {
        console.error('Insert Error:', error);
        setMessage('Error: ' + error.message);
      } else {
        setMessage('Student registered successfully.');
        setFormData({});
      }
    } catch (err) {
      console.error('Unexpected Error:', err);
      setMessage('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mt-10 bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Student Registration</h2>
        <button
          onClick={() => navigate('/')}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Home
        </button>
      </div>

      {message && (
        <div
          className={`mb-4 text-sm font-medium ${
            message.startsWith('Error') ? 'text-red-600' : 'text-green-600'
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(([label, id, type = 'text']) => (
          <div key={id} className={id === 'address' ? 'md:col-span-2' : ''}>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
              {label}
            </label>
            {type === 'select' ? (
              <select
                id={id}
                onChange={handleChange}
                value={formData[id] || ''}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            ) : (
              <input
                type={type}
                id={id}
                value={formData[id] || ''}
                onChange={handleChange}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            )}
          </div>
        ))}

        {/* Class dropdown */}
        <div>
          <label htmlFor="class" className="block text-sm font-medium text-gray-700 mb-1">
            Class
          </label>
          <select
            id="class"
            value={formData.class || ''}
            onChange={handleClassChange}
            className="block w-full rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="">Select Class</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} {cls.section ? `- ${cls.section}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-md transition"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </div>
      </form>
    </div>
  );
}
