import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUserEdit, faEnvelope, faCalendar, faIdBadge } from "@fortawesome/free-solid-svg-icons";
import { Loader2 } from "lucide-react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";
import type { User, Upload } from "../config/types";
import UploadCard from "../components/UploadCard";

function Profile() {
  const { id } = useParams<{ id?: string }>();
  const { user: authUser } = useAuth();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [userUploads, setUserUploads] = useState<Upload[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Determine if viewing own profile
  const isOwnProfile = !id || (authUser && Number(authUser.id) === Number(id));

  useEffect(() => {
    document.title = `Extrapolation | Profile`
    const fetchProfileData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (!id) {
          // No ID in params, use Auth context user
          if (authUser) {
            setProfileUser(authUser);
            // Fetch uploads or user info if needed via api
            const response = await api.get(`/users/${authUser.id}`);
            setProfileUser(response.data.user || response.data);
            setUserUploads(response.data.uploads || []);
          }
        } else {
          // ID in params, fetch user by id
          const response = await api.get(`/users/${id}`);
          setProfileUser(response.data.user || response.data);
          setUserUploads(response.data.uploads || []);
        }
      } catch (err) {
        console.error("Error fetching profile data:", err);
        setError("Failed to load profile information.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, [id, authUser]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 size={32} className="animate-spin text-blue-900" />
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="max-w-xl mx-auto p-4 mt-6">
        <div className="border-2 border-red-600 bg-red-50 p-4 text-red-700 font-bold text-center">
          {error || "User profile not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Profile Header Banner */}
      <div className="border-2 border-blue-900 bg-gray-100 p-6 mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
           <a href={profileUser.profilePicture}>
             <img
              className="rounded-full w-24 h-24 border-2 border-blue-900 object-cover"
              src={profileUser.profilePicture || "/images/mathsteps.jpg"}
              alt="Profile avatar"
            />
           </a>
            <div>
              <h1 className="text-2xl font-bold archivo text-blue-950">{profileUser.username}</h1>
              <p className="text-gray-600 flex items-center gap-1 text-sm mt-1">
                <FontAwesomeIcon icon={faEnvelope} /> {profileUser.email}
              </p>
              {profileUser.userType && (
                <span className="inline-block text-xs text-white bg-blue-600 px-2 py-0.5 mt-2">
                  <FontAwesomeIcon icon={faIdBadge} /> {profileUser.userType}
                </span>
              )}
            </div>
          </div>
          <div>
            {isOwnProfile && (
              <Link to="/profile/edit">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 flex items-center gap-2 border border-blue-900">
                  <FontAwesomeIcon icon={faUserEdit} /> Edit Profile
                </button>
              </Link>
            )}
          </div>
        </div>

        {/* Bio & Details */}
        {profileUser.bio && (
          <div className="mt-4 pt-4 border-t border-gray-300">
            <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wider">Bio</h3>
            <p className="text-gray-800 mt-1">{profileUser.bio}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">
          {profileUser.createdAt && (
            <span>
              <FontAwesomeIcon icon={faCalendar} /> Joined: {new Date(profileUser.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* User Uploads Section */}
      <div className="mb-4">
        <h2 className="text-xl font-bold archivo text-blue-950 mb-3 border-b-2 border-blue-900 pb-1">
          Uploads ({userUploads.length})
        </h2>
        {userUploads.length === 0 ? (
          <div className="border-2 border-dashed border-gray-400 p-8 text-center bg-gray-50 text-gray-600">
            <p className="font-bold">Utlwa sefela: No content has been uploaded yet</p>
            {
              profileUser.email === authUser?.email && <><br/><Link to='/upload' className='bg-green-600 text-white px-2 py-1'>Click here to Upload</Link></>
            }
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userUploads.map((upload, index) => (
              <UploadCard key={upload.id || index} upload={upload} bg="images/mathblackboard.jpg" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;