export default function TeacherRegister() {
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white mt-10 rounded-lg shadow">
      <h2 className="text-center text-2xl font-bold mb-4">
        Teacher Registration
      </h2>
      <form className="grid grid-cols-2 gap-4">
        {[
          ['Teacher ID', 'teacherID'],
          ['NIN', 'nin'],
          ['First Name', 'firstName'],
          ['Last Name', 'lastName'],
          ['Email', 'email', 'email'],
          ['Phone Number', 'phone', 'tel'],
          ['Date of Birth', 'dob', 'date'],
          ['Gender', 'gender', 'select'],
          ['Address', 'address'],
          ['Qualification', 'qualification'],
          ['Years of Experience', 'experience', 'number'],
          ['Subject Specialty', 'subject'],
          ['Password', 'password', 'password'],
          ['Confirm Password', 'confirmPassword', 'password'],
        ].map(([label, id, type = 'text', value = '', disabled = false]) => (
          <div key={id} className={id === 'address' ? 'col-span-2' : ''}>
            <label className="block font-semibold mb-1" htmlFor={id}>
              {label}:
            </label>
            {type === 'select' ? (
              <select id={id} className="w-full border p-2 rounded">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            ) : (
              <input
                type={type}
                id={id}
                defaultValue={value}
                disabled={disabled}
                className="w-full border p-2 rounded"
              />
            )}
          </div>
        ))}
        <button
          type="submit"
          className="col-span-2 bg-blue-600 text-white py-2 rounded mt-4"
        >
          Register
        </button>
      </form>
    </div>
  );
}
