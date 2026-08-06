"use client";

import { useState, useEffect } from "react";
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  UserPlus,
  Users,
  Shield,
  User,
  KeyRound,
  X,
  Mail,
} from "lucide-react";
import {
  changePassword,
  createCRMUser,
  getAllCRMUsers,
  deleteCRMUser,
  updateAdminProfile,
  changeUserPasswordById,
} from "@/lib/api";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"account" | "users">("account");

  // Get current user from localStorage
  const currentUser =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("crmUser") || "{}")
      : {};
  const isAdmin = currentUser.role === "admin" || !currentUser.role;

  // Edit Admin Profile State
  const [adminName, setAdminName] = useState(currentUser.name || "");
  const [adminEmail, setAdminEmail] = useState(currentUser.email || "");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Admin Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Create User State
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userRole, setUserRole] = useState("salesperson");
  const [assignedCourses, setAssignedCourses] = useState<string[]>([]);
  const [showUserPassword, setShowUserPassword] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userMessage, setUserMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Users List State
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // User Password Change Modal State (for Manage Users table)
  const [passwordModalUser, setPasswordModalUser] = useState<any | null>(null);
  const [targetCurrentPassword, setTargetCurrentPassword] = useState("");
  const [targetNewPassword, setTargetNewPassword] = useState("");
  const [targetConfirmPassword, setTargetConfirmPassword] = useState("");
  const [showTargetCurrent, setShowTargetCurrent] = useState(false);
  const [showTargetNew, setShowTargetNew] = useState(false);
  const [showTargetConfirm, setShowTargetConfirm] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalMessage, setModalMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const availableCourses = [
    "Data Analytics",
    "Data Science",
    "Digital Marketing",
    "Full Stack Developer",
  ];

  useEffect(() => {
    if (currentUser) {
      if (!adminName && currentUser.name) setAdminName(currentUser.name);
      if (!adminEmail && currentUser.email) setAdminEmail(currentUser.email);
    }
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    if (!adminName || !adminEmail) {
      setProfileMessage({
        type: "error",
        text: "Admin Name and Email are required",
      });
      return;
    }

    setProfileLoading(true);
    try {
      const response = await updateAdminProfile(adminName, adminEmail);

      if (response && response.admin) {
        const updatedUser = {
          ...currentUser,
          name: response.admin.name,
          email: response.admin.email,
        };
        localStorage.setItem("crmUser", JSON.stringify(updatedUser));
      }

      setProfileMessage({
        type: "success",
        text: "Admin profile details updated successfully",
      });
    } catch (error: any) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message || "Failed to update admin profile",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ type: "error", text: "All fields are required" });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({
        type: "error",
        text: "New password must be at least 6 characters",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setMessage({ type: "success", text: "Password changed successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to change password",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserMessage(null);

    if (!userName || !userEmail || !userPassword) {
      setUserMessage({ type: "error", text: "All fields are required" });
      return;
    }

    if (userPassword.length < 8) {
      setUserMessage({
        type: "error",
        text: "Password must be at least 8 characters",
      });
      return;
    }

    if (assignedCourses.length === 0) {
      setUserMessage({
        type: "error",
        text: "Please assign at least one course",
      });
      return;
    }

    setCreatingUser(true);
    try {
      await createCRMUser({
        name: userName,
        email: userEmail,
        password: userPassword,
        role: userRole,
        assignedCourses,
      });
      setUserMessage({ type: "success", text: "User created successfully" });
      setUserName("");
      setUserEmail("");
      setUserPassword("");
      setAssignedCourses([]);
      fetchUsers();
    } catch (error: any) {
      setUserMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to create user",
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const toggleCourse = (course: string) => {
    if (assignedCourses.includes(course)) {
      setAssignedCourses(assignedCourses.filter((c) => c !== course));
    } else {
      setAssignedCourses([...assignedCourses, course]);
    }
  };

  const fetchUsers = async () => {
    if (loadingUsers) return;

    setLoadingUsers(true);
    try {
      const data = await getAllCRMUsers();
      setUsers(data.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await deleteCRMUser(userId);
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleUserPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalUser) return;
    setModalMessage(null);

    if (!targetCurrentPassword || !targetNewPassword || !targetConfirmPassword) {
      setModalMessage({
        type: "error",
        text: "Current password, new password, and confirm password are required",
      });
      return;
    }

    if (targetNewPassword.length < 6) {
      setModalMessage({
        type: "error",
        text: "New password must be at least 6 characters",
      });
      return;
    }

    if (targetNewPassword !== targetConfirmPassword) {
      setModalMessage({
        type: "error",
        text: "New passwords do not match",
      });
      return;
    }

    setModalLoading(true);
    try {
      await changeUserPasswordById(
        passwordModalUser._id,
        targetCurrentPassword,
        targetNewPassword
      );

      setModalMessage({
        type: "success",
        text: `Password for ${passwordModalUser.name} updated successfully!`,
      });

      setTimeout(() => {
        setPasswordModalUser(null);
        setTargetCurrentPassword("");
        setTargetNewPassword("");
        setTargetConfirmPassword("");
        setModalMessage(null);
      }, 1500);
    } catch (err: any) {
      setModalMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to change user password",
      });
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "users" && users.length === 0 && !loadingUsers) {
      fetchUsers();
    }
  }, [activeTab]);

  const inputStyle =
    "w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white placeholder-gray-400 font-medium text-sm";

  return (
    <div className="w-full p-8 space-y-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Heading */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight bg-gradient-to-r from-green-700 to-emerald-900 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-gray-500 mt-2 text-lg">
          Manage your account profile, credentials, and team members.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-2 inline-flex gap-2">
        <button
          onClick={() => setActiveTab("account")}
          className={`px-6 py-3 rounded-xl font-semibold transition-all text-sm ${
            activeTab === "account"
              ? "bg-gradient-to-r from-green-600 to-green-700 text-white shadow-md"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <div className="flex items-center gap-2">
            <User size={18} />
            Account & Password
          </div>
        </button>
        {isAdmin && (
          <button
            onClick={() => setActiveTab("users")}
            className={`px-6 py-3 rounded-xl font-semibold transition-all text-sm ${
              activeTab === "users"
                ? "bg-gradient-to-r from-green-600 to-green-700 text-white shadow-md"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <div className="flex items-center gap-2">
              <Users size={18} />
              Manage Users
            </div>
          </button>
        )}
      </div>

      {/* Account & Password Tab */}
      {activeTab === "account" && (
        <div className="space-y-8 max-w-3xl">
          {/* SECTION 1: EDIT ADMIN NAME & GMAIL ACCOUNT */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center shadow-md">
                <User className="text-green-700" size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Edit Admin Profile
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Update your display name and registered email address
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Admin Name
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="Enter admin name"
                    required
                    className={`${inputStyle} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Gmail / Email Account
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="Enter admin email address"
                    required
                    className={`${inputStyle} pl-11`}
                  />
                </div>
              </div>

              {profileMessage && (
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl border ${
                    profileMessage.type === "success"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {profileMessage.type === "success" ? (
                    <CheckCircle size={20} />
                  ) : (
                    <AlertCircle size={20} />
                  )}
                  <span className="text-sm font-medium">
                    {profileMessage.text}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={profileLoading}
                className="w-full px-6 py-3.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all disabled:opacity-50 shadow-md text-sm"
              >
                {profileLoading ? "Updating Profile..." : "Update Profile"}
              </button>
            </form>
          </div>

          {/* SECTION 2: CHANGE PASSWORD SECTION */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center shadow-md">
                <Shield className="text-green-700" size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Change Password
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Update your account password to keep your account secure
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={inputStyle}
                    placeholder="Enter current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={inputStyle}
                    placeholder="Enter new password (min 6 characters)"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputStyle}
                    placeholder="Confirm new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {message && (
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl border ${
                    message.type === "success"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {message.type === "success" ? (
                    <CheckCircle size={20} />
                  ) : (
                    <AlertCircle size={20} />
                  )}
                  <span className="text-sm font-medium">{message.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-3.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm"
              >
                {loading ? "Changing Password..." : "Change Password"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Manage Users Tab */}
      {activeTab === "users" && (
        <div className="space-y-8">
          {/* Create User Form */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8 max-w-3xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center shadow-md">
                <UserPlus className="text-green-700" size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Create New User
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Add a new salesperson or team member to your CRM
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className={inputStyle}
                    placeholder="Enter full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className={inputStyle}
                    placeholder="Enter email address"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showUserPassword ? "text" : "password"}
                      value={userPassword}
                      onChange={(e) => setUserPassword(e.target.value)}
                      className={inputStyle}
                      placeholder="Enter initial password (min 8 chars)"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowUserPassword(!showUserPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showUserPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                    Role
                  </label>
                  <select
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value)}
                    className={inputStyle}
                  >
                    <option value="salesperson">Salesperson</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Assign Courses *
                </label>
                <div className="flex flex-wrap gap-3">
                  {availableCourses.map((course) => (
                    <button
                      key={course}
                      type="button"
                      onClick={() => toggleCourse(course)}
                      className={`px-4 py-2.5 rounded-xl border transition-all font-semibold text-sm ${
                        assignedCourses.includes(course)
                          ? "bg-gradient-to-r from-green-600 to-green-700 text-white border-green-600 shadow-md"
                          : "bg-white text-gray-700 border-gray-300 hover:border-green-500"
                      }`}
                    >
                      {course}
                    </button>
                  ))}
                </div>
              </div>

              {userMessage && (
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl border ${
                    userMessage.type === "success"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {userMessage.type === "success" ? (
                    <CheckCircle size={20} />
                  ) : (
                    <AlertCircle size={20} />
                  )}
                  <span className="text-sm font-medium">
                    {userMessage.text}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={creatingUser}
                className="w-full px-6 py-3.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-sm"
              >
                {creatingUser ? "Creating User..." : "Create User"}
              </button>
            </form>
          </div>

          {/* Users List Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="p-6 border-b-2 border-gray-200 flex justify-between items-center bg-gradient-to-r from-gray-50 to-white">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Team Members</h3>
                <p className="text-sm text-gray-500 mt-1">
                  View, manage, and update passwords for your sales team
                </p>
              </div>
              <button
                onClick={fetchUsers}
                disabled={loadingUsers}
                className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl text-sm font-semibold hover:from-green-700 hover:to-green-800 disabled:opacity-50 shadow-md transition-all"
              >
                {loadingUsers ? "Loading..." : "Refresh Users"}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="p-5 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Assigned Courses
                    </th>
                    <th className="p-5 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loadingUsers ? (
                    <tr>
                      <td colSpan={5} className="p-16 text-center text-gray-500">
                        <div className="w-12 h-12 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="font-semibold">Loading users...</p>
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-16 text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                          <Users className="text-gray-400" size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">
                          No users found
                        </h3>
                        <p className="text-gray-500 text-lg">
                          Create your first team member to get started.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr
                        key={u._id}
                        className="border-b border-gray-100 hover:bg-gradient-to-r hover:from-gray-50 hover:to-white transition-all"
                      >
                        <td className="p-5">
                          <div className="font-bold text-gray-900">{u.name}</div>
                        </td>
                        <td className="p-5">
                          <div className="text-gray-700 font-semibold">{u.email}</div>
                        </td>
                        <td className="p-5">
                          <span
                            className={`px-4 py-2 rounded-full text-xs font-bold border ${
                              u.role === "admin"
                                ? "bg-purple-100 text-purple-700 border-purple-200"
                                : "bg-green-100 text-green-700 border-green-200"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="p-5">
                          <div className="flex flex-wrap gap-2">
                            {u.assignedCourses?.map((c: string) => (
                              <span
                                key={c}
                                className="px-3 py-1.5 bg-gray-100 text-gray-800 rounded-lg text-xs font-semibold border border-gray-200"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-5">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => {
                                setPasswordModalUser(u);
                                setTargetCurrentPassword("");
                                setTargetNewPassword("");
                                setTargetConfirmPassword("");
                                setModalMessage(null);
                              }}
                              className="px-3.5 py-2 text-xs bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-all font-bold border border-green-200 flex items-center gap-1.5 shadow-sm"
                            >
                              <KeyRound size={14} />
                              Change Password
                            </button>

                            <button
                              onClick={() => handleDeleteUser(u._id)}
                              className="px-3.5 py-2 text-xs bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all font-bold border border-red-200 shadow-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* USER CHANGE PASSWORD MODAL */}
      {passwordModalUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Change Password
                  </h3>
                  <p className="text-xs text-gray-500">
                    User: <span className="font-semibold text-gray-800">{passwordModalUser.name}</span> ({passwordModalUser.email})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPasswordModalUser(null)}
                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUserPasswordChange} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Original Current Password *
                </label>
                <div className="relative">
                  <input
                    type={showTargetCurrent ? "text" : "password"}
                    value={targetCurrentPassword}
                    onChange={(e) => setTargetCurrentPassword(e.target.value)}
                    className={inputStyle}
                    placeholder="Enter user's current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowTargetCurrent(!showTargetCurrent)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTargetCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showTargetNew ? "text" : "password"}
                    value={targetNewPassword}
                    onChange={(e) => setTargetNewPassword(e.target.value)}
                    className={inputStyle}
                    placeholder="Enter new password (min 6 characters)"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowTargetNew(!showTargetNew)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTargetNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <input
                    type={showTargetConfirm ? "text" : "password"}
                    value={targetConfirmPassword}
                    onChange={(e) => setTargetConfirmPassword(e.target.value)}
                    className={inputStyle}
                    placeholder="Confirm new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowTargetConfirm(!showTargetConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTargetConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {modalMessage && (
                <div
                  className={`flex items-center gap-3 p-4 rounded-xl border ${
                    modalMessage.type === "success"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {modalMessage.type === "success" ? (
                    <CheckCircle size={20} />
                  ) : (
                    <AlertCircle size={20} />
                  )}
                  <span className="text-sm font-medium">
                    {modalMessage.text}
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setPasswordModalUser(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold text-sm shadow-md hover:from-green-700 hover:to-green-800 disabled:opacity-50"
                >
                  {modalLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
