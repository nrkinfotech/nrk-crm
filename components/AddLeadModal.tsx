"use client";

import { useState } from "react";
import { createLead } from "@/lib/api";
import { X } from "lucide-react";

interface Props {
  setLeads: React.Dispatch<React.SetStateAction<any[]>>;
  onClose: () => void;
  teamUsers?: string[];
  availableCourses?: string[];
  defaultFormType?: string;
  defaultLeadType?: string;
}

export default function AddLeadModal({
  setLeads,
  onClose,
  teamUsers = [],
  availableCourses = [],
  defaultFormType = "lead",
  defaultLeadType = "Manual",
}: Props) {
  const allowedCourses = [
    "Data Analytics",
    "Data Science",
    "Digital Marketing",
    "Full Stack Developer",
  ];

  const courseList = Array.from(
    new Set([
      ...allowedCourses,
      ...availableCourses.filter((c) => allowedCourses.includes(c)),
    ])
  );

  const [form, setForm] = useState({
    formType: defaultFormType,
    fullName: "",
    email: "",
    phoneNumber: "",
    courseName: "",
    leadSource: "Manual",
    leadType: defaultLeadType,
    assignedTo: "Unassigned",
    status: "New Lead",
    dob: "",
    gender: "",
    city: "",
    state: "",
    pincode: "",
    address: "",
    qualification: "",
    college: "",
    passingYear: "",
    percentage: "",
    batchPreference: "",
    paymentOption: "",
    agree: false,
    demo: "",
    demoDateTime: "",
    nextFollowUp: "",
    leadPriority: "",
    leadNotes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Clean payload before submitting
      const payload: any = { ...form };
      if (!payload.dob) delete payload.dob;
      if (!payload.gender) delete payload.gender;
      if (!payload.demoDateTime) delete payload.demoDateTime;
      if (!payload.nextFollowUp) delete payload.nextFollowUp;

      const response = await createLead(payload);

      if (response && response.data) {
        setLeads((prev) => [response.data, ...prev]);
        onClose();
      } else {
        setError("Failed to create lead. Please check inputs.");
      }
    } catch (err: any) {
      console.error("AddLead error:", err);
      setError(
        err.response?.data?.message || err.message || "Failed to create lead"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full border border-gray-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-sm text-gray-900 bg-white placeholder-gray-400 font-medium";

  const labelStyle =
    "block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider";

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl p-6 shadow-2xl overflow-y-auto border border-gray-100">
        <div className="flex items-center justify-between border-b pb-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Add New Lead</h2>
            <p className="text-xs text-gray-500 mt-1">
              Enter lead information to register a new lead into MongoDB
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelStyle}>Full Name *</label>
              <input
                type="text"
                name="fullName"
                placeholder="Enter full name"
                value={form.fullName}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Mobile Number *</label>
              <input
                type="text"
                name="phoneNumber"
                placeholder="Enter 10-digit phone number"
                value={form.phoneNumber}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={form.dob}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Gender</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className={labelStyle}>Course Interest</label>
              <select
                name="courseName"
                value={form.courseName}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Select Course</option>
                {courseList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelStyle}>City</label>
              <input
                type="text"
                name="city"
                placeholder="City"
                value={form.city}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>State</label>
              <input
                type="text"
                name="state"
                placeholder="State"
                value={form.state}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Pincode</label>
              <input
                type="text"
                name="pincode"
                placeholder="Pincode"
                value={form.pincode}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Qualification</label>
              <input
                type="text"
                name="qualification"
                placeholder="Highest qualification"
                value={form.qualification}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>College</label>
              <input
                type="text"
                name="college"
                placeholder="College / University"
                value={form.college}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Passing Year</label>
              <input
                type="text"
                name="passingYear"
                placeholder="Year of passing"
                value={form.passingYear}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Percentage / CGPA</label>
              <input
                type="text"
                name="percentage"
                placeholder="e.g. 75%"
                value={form.percentage}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Batch Preference</label>
              <select
                name="batchPreference"
                value={form.batchPreference}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Batch Preference</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
                <option value="Weekend">Weekend</option>
              </select>
            </div>

            <div>
              <label className={labelStyle}>Payment Option</label>
              <select
                name="paymentOption"
                value={form.paymentOption}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Payment Option</option>
                <option value="Full Payment">Full Payment</option>
                <option value="EMI">EMI</option>
                <option value="Installments">Installments</option>
              </select>
            </div>

            <div>
              <label className={labelStyle}>Assigned To</label>
              <select
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="Unassigned">Unassigned</option>
                {teamUsers.map((user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelStyle}>Demo Status</label>
              <select
                name="demo"
                value={form.demo}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Demo Status</option>
                <option value="Will Join">Will Join</option>
                <option value="Not Joined">Not Joined</option>
                <option value="Joined">Joined</option>
              </select>
            </div>

            <div>
              <label className={labelStyle}>Demo Date & Time</label>
              <input
                type="datetime-local"
                name="demoDateTime"
                value={form.demoDateTime}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Next Follow Up Date</label>
              <input
                type="date"
                name="nextFollowUp"
                value={form.nextFollowUp}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Lead Priority</label>
              <select
                name="leadPriority"
                value={form.leadPriority}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Lead Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelStyle}>Address</label>
              <input
                type="text"
                name="address"
                placeholder="Full address"
                value={form.address}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelStyle}>Lead Notes</label>
              <textarea
                name="leadNotes"
                rows={3}
                placeholder="Add initial notes..."
                value={form.leadNotes}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-all text-sm shadow-md disabled:opacity-50"
            >
              {loading ? "Saving Lead..." : "Save Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}