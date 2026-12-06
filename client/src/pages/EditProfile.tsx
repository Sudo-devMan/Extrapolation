import { useState, useEffect, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faTimes, faUser, faLock, faInfoCircle, faCamera, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { Loader2 } from "lucide-react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";
import type { User } from "../config/types";
import { uploadFilesToR2 } from "../config/functions";

function EditProfile() {
  const navigate = useNavigate();
  const { user: authUser, setAuthUser } = useAuth();

  const [formData, setFormData] = useState<Partial<User>>({
    username: "",
    // email: "",
    bio: "",
    userType: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string>("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  // State for toggling password visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingAccount, setDeletingAccount] = useState<boolean>(false);

  useEffect(() => {
    document.title = "Extrapolation | Edit profile"
    if (authUser) {
      setFormData({
        username: authUser.username || "",
        // email: authUser.email || "",
        bio: authUser.bio || "",
        userType: authUser.userType || "",
      });
      if (authUser.profilePicture) {
        setPreviewImage(authUser.profilePicture);
      }
    }
  }, [authUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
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
    let profilePictureUrl: string | undefined;

    if (selectedFile) {
      if (!selectedFile.type.toLowerCase().includes("image")) {
        setErrorMessage("Profile picture should be a picture!");
        setIsSubmitting(false);
        return;
      }

      const [uploadedUrl] = await uploadFilesToR2([selectedFile]);
      profilePictureUrl = uploadedUrl;
    }

    const payload: Record<string, any> = {};
    if (formData.username) payload.username = formData.username;
    // if (formData.email) payload.email = formData.email;
    if (formData.bio !== undefined) payload.bio = formData.bio;
    if (formData.userType) payload.userType = formData.userType;
    if (profilePictureUrl) payload.profilePicture = profilePictureUrl;

    const response = await api.put(`/users/`, payload);

    const updatedUser = response.data.user || response.data;

    if (setAuthUser) {
      setAuthUser(updatedUser);
    }

    setSuccessMessage("Profile updated successfully!");
    setTimeout(() => {
      navigate("/profile");
    }, 1500);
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
        old: passwordData.currentPassword,
        newP: passwordData.newPassword,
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

  const askDeleteAccount = async () => {
    const yes = prompt("Are you sure you want to delete your account? Type your password below to comfirm");
    if (yes) {
      setDeletingAccount(true);
      try {
        const res = await api.post('/users', { password: yes });
        console.log("Delete response: ", res)
        alert("Account deleted successfully! It was nice having you in the Extrapolation Community.");
        navigate('/logout');
      } catch (err: any) {
        console.error(err);
        setErrorMessage(err.response?.data?.message ?? err.message);
      } finally {
        setDeletingAccount(false);
      }
    }
  };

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
          {/* Profile Picture Upload & Preview */}
          <div className="mb-6 flex flex-col items-center">
            <div className="relative w-24 h-24 mb-2">
              <img
                src={previewImage || "https://via.placeholder.com/150"}
                alt="Profile Preview"
                className="w-24 h-24 rounded-full object-cover border-2 border-blue-900"
              />
              <label
                htmlFor="profilePictureInput"
                className="absolute bottom-0 right-0 bg-blue-900 text-white p-2 rounded-full cursor-pointer hover:bg-blue-800 shadow"
                title="Change Profile Picture"
              >
                <FontAwesomeIcon icon={faCamera} size="sm" />
              </label>
            </div>
            <input
              type="file"
              id="profilePictureInput"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="text-xs text-gray-600 font-bold">Click the camera icon to change pp</span>
          </div>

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
          {/* Current Password */}
          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faLock} /> Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChangeInput}
                required
                className="w-full border-2 border-blue-900 p-2 pr-10 bg-white text-gray-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-600 hover:text-blue-950 focus:outline-none"
              >
                <FontAwesomeIcon icon={showCurrentPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faLock} /> New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChangeInput}
                required
                className="w-full border-2 border-blue-900 p-2 pr-10 bg-white text-gray-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-600 hover:text-blue-950 focus:outline-none"
              >
                <FontAwesomeIcon icon={showNewPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          {/* Confirm New Password */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-1">
              <FontAwesomeIcon icon={faLock} /> Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmNewPassword"
                value={passwordData.confirmNewPassword}
                onChange={handlePasswordChangeInput}
                required
                className="w-full border-2 border-blue-900 p-2 pr-10 bg-white text-gray-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-600 hover:text-blue-950 focus:outline-none"
              >
                <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
              </button>
            </div>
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

      {/* Danger Zone */}
      <div className="border-2 border-blue-900 bg-red-100 p-6 shadow-sm">
        <h1 className="text-red-700 font-bold text-xl archivo">
          DANGER ZONE
        </h1>
        <p className="text-red-700">
          The following action cannot be undone! So be 100% sure of what you are doing
        </p>
        {deletingAccount ? (
          <button disabled className="mt-3 py-1 px-3 text-red-100 bg-red-800">
            Deleting account...
          </button>
        ) : (
          <button onClick={() => askDeleteAccount()} className="mt-3 py-1 px-3 text-red-100 bg-red-700 hover:bg-red-600">
            Delete account
          </button>
        )}
      </div>
    </div>
  );
}

export default EditProfile;