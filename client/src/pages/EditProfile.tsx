import { useState, useEffect, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faTimes, faUser, faEnvelope, faLock, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { Loader2 } from "lucide-react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";
import type { User } from "../config/types";

function EditProfile() {
  const navigate = useNavigate();
  const { user: authUser, setAuthUser: setAuthUser } = useAuth();

  const [formData, setFormData] = useState<Partial<User>>({
    username: "",
    email: "",
    bio: "",
    userType: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingAccount, setDeletingAccount] = useState<boolean>(false)

  useEffect(() => {
    if (authUser) {
      setFormData({
        username: authUser.username || "",
        email: authUser.email || "",
        bio: authUser.bio || "",
        userType: authUser.userType || "",
      });
    }
  }, [authUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChangeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (!authUser?.id) return;

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const response = await api.put(`/users/`, formData);
      const updatedUser = response.data.user || response.data;
      
      if (setAuthUser) {
        setAuthUser(updatedUser);
      }

      setSuccessMessage("Profile updated successfully!");
      setTimeout(() => {
        navigate("/profile");
      }, 1000);
    } catch (err: any) {
      console.error("Failed to update profile", err);
      setErrorMessage(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setErrorMessage("New passwords do not match.");
      return;
    }

    setIsChangingPassword(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await api.post("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setSuccessMessage("Password changed successfully!");
      setPasswordData({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    } catch (err: any) {
      console.error("Failed to change password", err);
      setErrorMessage(err.response?.data?.message || "Failed to change password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const askDeleteAccount = async() => {
    const yes = prompt("Are you sure you want to delete your account? Type 'yes'")
    if (yes?.toLowerCase() === 'yes') {
      setDeletingAccount(true)
      try {
        const res = await api.delete('/users')
        if (res.status === 200) {
          alert("Account deleted successfully! It was nice having you in the Extrapolation Community.")
          // console.log("Delete response: ", res)
          navigate('/logout')
        }
      } catch (err: any) {
        console.error(err)
        setErrorMessage(err.response.data.message ?? err.message)
      } finally {
        setDeletingAccount(false)
      }
    }
  }

  return (
    <div className="max-w-xl mx-auto p-4 space-y-6">
      {/* Profile Update Section */}
      <div className="border-2 border-blue-900 bg-gray-100 p-6 shadow-sm">
        <h2 className="text-2xl font-bold archivo text-blue-950 mb-4 border-b border-blue-900 pb-2">
          Edit Profile
        </h2>

        {successMessage && (
          <div className="p-2 mb-4 bg-green-100 text-green-700 border border-green-600 text-sm font-bold">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="p-2 mb-4 bg-red-100 text-red-700 border border-red-600 text-sm font-bold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleProfileSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faUser} /> Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username || ""}
              onChange={handleChange}
              required
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faEnvelope} /> Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email || ""}
              onChange={handleChange}
              required
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faInfoCircle} /> Bio
            </label>
            <textarea
              name="bio"
              rows={3}
              value={formData.bio || ""}
              onChange={handleChange}
              placeholder="Tell us a little bit about yourself..."
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-1">User Type / Role</label>
            <select
              name="userType"
              value={formData.userType || ""}
              onChange={handleChange}
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            >
              <option value="">Select User Type</option>
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 border border-gray-700 font-bold"
            >
              <FontAwesomeIcon icon={faTimes} /> Cancel
            </button>

            {isSubmitting ? (
              <button disabled className="bg-blue-600 text-white px-4 py-2 flex items-center justify-center">
                <Loader2 size={18} className="animate-spin" />
              </button>
            ) : (
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 border border-green-800 font-bold flex items-center gap-1"
              >
                <FontAwesomeIcon icon={faSave} /> Save Changes
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Change Password Section */}
      <div className="border-2 border-blue-900 bg-gray-100 p-6 shadow-sm">
        <h2 className="text-xl font-bold archivo text-blue-950 mb-4 border-b border-blue-900 pb-2">
          Change Password
        </h2>

        <form onSubmit={handlePasswordSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faLock} /> Current Password
            </label>
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChangeInput}
              required
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faLock} /> New Password
            </label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChangeInput}
              required
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faLock} /> Confirm New Password
            </label>
            <input
              type="password"
              name="confirmNewPassword"
              value={passwordData.confirmNewPassword}
              onChange={handlePasswordChangeInput}
              required
              className="w-full border-2 border-blue-900 p-2 bg-white text-gray-900 focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            {isChangingPassword ? (
              <button disabled className="bg-blue-600 text-white px-4 py-2 flex items-center justify-center">
                <Loader2 size={18} className="animate-spin" />
              </button>
            ) : (
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 border border-blue-900 font-bold flex items-center gap-1"
              >
                <FontAwesomeIcon icon={faSave} /> Update Password
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="border-2 border-blue-900 bg-red-100 p-6 shadow-sm">
        <h1 className="text-red-700 font-bold text-xl archivo">
          DANGER ZONE
        </h1>
        <p className="text-red-700">
          The following action cannot be undone! So be 100% sure of what you are doing
        </p>
        {
          deletingAccount ?
          <button disabled className="mt-3 py-1 px-3 text-red-100 bg-red-800">
            Deleting account...
          </button>
          :
          <button onClick={() => askDeleteAccount()} className="mt-3 py-1 px-3 text-red-100 bg-red-700 hover:bg-red-600">
            Delete account
          </button>
        }
      </div>
    </div>
  );
}

export default EditProfile;