"use client";

import { useState, useEffect } from "react";
import { updateLeadDetails } from "@/lib/api";
import { X } from "lucide-react";

interface Props {
  lead: any;
  setLeads: React.Dispatch<React.SetStateAction<any[]>>;
  onClose: () => void;
  availableCourses?: string[];
  teamUsers?: string[];
}

export default function EditLeadModal({
  lead,
  setLeads,
  onClose,
  availableCourses = [],
  teamUsers = [],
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
      ...(lead?.courseName && allowedCourses.includes(lead.courseName) ? [lead.courseName] : []),
    ])
  );

  const userList = Array.from(
    new Set(["Unassigned", ...teamUsers, lead?.assignedTo].filter(Boolean))
  );

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    courseName: "",
    leadSource: "Manual",
    assignedTo: "Unassigned",
    status: "New Lead",
    demo: "",
    leadPriority: "",
    nextFollowUp: "",
    leadNotes: "",
    city: "",
    state: "",
    qualification: "",
    college: "",
    passingYear: "",
  });

  useEffect(() => {
    if (lead) {
      setForm({
        fullName: lead.fullName || "",
        email: lead.email || "",
        phoneNumber: lead.phoneNumber || lead.phone || "",
        courseName: lead.courseName || "",
        leadSource: lead.leadSource || lead.leadType || "Manual",
        assignedTo: lead.assignedTo || "Unassigned",
        status: lead.status || "New Lead",
        demo: lead.demo || "",
        leadPriority: lead.leadPriority || "",
        nextFollowUp: lead.nextFollowUp
          ? new Date(lead.nextFollowUp).toISOString().split("T")[0]
          : "",
        leadNotes: lead.leadNotes || "",
        city: lead.city || "",
        state: lead.state || "",
        qualification: lead.qualification || "",
        college: lead.college || "",
        passingYear: lead.passingYear || "",
      });
    }
  }, [lead]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await updateLeadDetails(lead._id, form);
      const updatedLead = response.data ? { ...lead, ...response.data } : { ...lead, ...form };

      setLeads((prev) =>
        prev.map((item) => (item._id === lead._id ? updatedLead : item))
      );

      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update lead");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full border border-gray-300 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all text-sm text-gray-900 bg-white placeholder-gray-400 font-medium";

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl p-6 shadow-2xl overflow-y-auto border border-gray-100">
        <div className="flex items-center justify-between border-b pb-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Edit Lead Details</h2>
            <p className="text-xs text-gray-500 mt-1">Modify lead information and update details</p>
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
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Phone Number
              </label>
              <input
                type="text"
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleChange}
                required
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Course
              </label>
              <select
                name="courseName"
                value={form.courseName}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Select Course</option>
                {courseList.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Assigned To
              </label>
              <select
                name="assignedTo"
                value={form.assignedTo}
                onChange={handleChange}
                className={inputStyle}
              >
                {userList.map((user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Lead Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="New Lead">New Lead</option>
                <option value="Contacted">Contacted</option>
                <option value="Interested">Interested</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Admission Done">Admission Done</option>
                <option value="Not Interested">Not Interested</option>
                <option value="Free Classes Registered">Free Classes Registered</option>
                <option value="Demo Attended">Demo Attended</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Lead Priority
              </label>
              <select
                name="leadPriority"
                value={form.leadPriority}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">- Select Priority -</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Demo Status
              </label>
              <select
                name="demo"
                value={form.demo}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">- Select Demo Status -</option>
                <option value="Will Join">Will Join</option>
                <option value="Not Joined">Not Joined</option>
                <option value="Joined">Joined</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Next Follow Up Date
              </label>
              <input
                type="date"
                name="nextFollowUp"
                value={form.nextFollowUp}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                Lead Source
              </label>
              <input
                type="text"
                name="leadSource"
                value={form.leadSource}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                City
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
                State
              </label>
              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wider">
              Lead Notes
            </label>
            <textarea
              name="leadNotes"
              rows={3}
              value={form.leadNotes}
              onChange={handleChange}
              placeholder="Add notes about this lead..."
              className={inputStyle}
            />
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
              {loading ? "Saving Changes..." : "Save Lead Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
