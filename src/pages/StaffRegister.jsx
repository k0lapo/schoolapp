import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { supabase } from '../supabaseClient';
import bcrypt from 'bcryptjs';

export default function StaffRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const nigeriaStates = [
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
    'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT',
    'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi',
    'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
    'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
  ];

  const fields = [
    ['Staff ID', 'staff_id'],
    ['NIN', 'nin'],
    ['First Name', 'firstname'],
    ['Last Name', 'lastname'],
    ['Email', 'email', 'email'],
    ['Phone Number', 'phone', 'tel'],
    ['Date of Birth', 'dob', 'date'],
    ['Gender', 'gender', 'select'],
    ['Address', 'address'],
    ['State', 'state', 'dropdown'],
    ['Country', 'country', 'readonly', 'Nigeria'],
    ['Qualification', 'qualification'],
    ['Years of Experience', 'experience', 'number'],
    ['Position', 'position'],
    ['Department', 'department'],
    ['Password', 'password', 'password'],
    
  ];

  const roleOptions = ['staff', 'teacher'];


  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const requiredFields = ['staff_id', 'firstname', 'lastname', 'email', 'password', 'phone'];
    for (let field of requiredFields) {
      if (!formData[field]) {
        return setMessage(`❌ ${field} is required.`);
      }
    }

    try {
      setLoading(true);

      const hashedPassword = await bcrypt.hash(formData.password, 10);
      const { password, ...rest } = formData;

      const submission = {
        ...rest,
        password: hashedPassword,
        country: 'Nigeria',
        role: formData.role,
      };

      const { error } = await supabase.from('staff').insert([submission]);
      setLoading(false);

      if (error) {
        console.error(error);
        setMessage('❌ Error: ' + error.message);
      } else {
        setMessage('✅ Staff registered successfully!');
        setFormData({});
      }
    } catch (err) {
      console.error(err);
      setMessage('❌ Unexpected error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 mt-10 bg-white rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Staff Registration</h2>
        <button
          onClick={() => navigate('/')}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Home
        </button>
      </div>

      {message && (
        <div className={`mb-4 text-sm ${message.startsWith('✅') ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(([label, id, type = 'text', defaultValue = '']) => (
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
            ) : type === 'dropdown' ? (
              <select
                id={id}
                onChange={handleChange}
                value={formData[id] || ''}
                className="block w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select State</option>
                {nigeriaStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            ) : type === 'readonly' ? (
              <input
                type="text"
                id={id}
                value={defaultValue}
                readOnly
                className="block w-full rounded-md border border-gray-300 px-3 py-2 bg-gray-100"
              />
            ) : (
              <input
                type={type}
                id={id}
                onChange={handleChange}
                value={formData[id] || ''}
                className="block w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            )}
          </div>
        ))}

        <div className="md:col-span-2">
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            id="role"
            onChange={handleChange}
            value={formData.role || ''}
            className="block w-full rounded-md border border-gray-300 px-3 py-2"
            required
          >
            <option value="">Select Role</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role.charAt(0).toUpperCase() + role.slice(1)}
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
