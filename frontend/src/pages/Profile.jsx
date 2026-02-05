import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import {
  User,
  Mail,
  MapPin,
  Sprout,
  Send,
  Edit,
  Camera,
  X,
} from "lucide-react";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: "", address: "" });
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [userRes, postsRes] = await Promise.all([
        api.get("/users/me"),
        api.get("/posts/my"),
      ]);
      setUser(userRes.data);
      setMyPosts(postsRes.data);
      setEditForm({
        fullName: userRes.data.fullName || "",
        address: userRes.data.address || "",
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    const formData = new FormData();
    formData.append("fullName", editForm.fullName);
    formData.append("address", editForm.address);
    if (profilePhoto) {
      formData.append("profilePhoto", profilePhoto);
    }

    try {
      const response = await api.put("/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUser(response.data);
      setIsEditModalOpen(false);
      setProfilePhoto(null);
      setPhotoPreview(null);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    } finally {
      setUpdating(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      setMyPosts(myPosts.map((p) => (p.id === postId ? response.data : p)));
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleComment = async (postId, text) => {
    try {
      const response = await api.post(`/posts/${postId}/comment`, { text });
      setMyPosts(myPosts.map((p) => (p.id === postId ? response.data : p)));
    } catch (error) {
      console.error("Error commenting:", error);
    }
  };

  if (loading)
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center text-muted">
        Loading...
      </div>
    );

  const PostCard = ({ post }) => {
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState("");

    const onCommentSubmit = (e) => {
      e.preventDefault();
      if (!commentText.trim()) return;
      handleComment(post.id, commentText);
      setCommentText("");
    };

    return (
      <div className="card shadow-sm border-0 rounded-3 overflow-hidden h-100">
        <div className="card-header bg-white border-0 pt-3 px-3 d-flex align-items-center gap-3">
          <div
            className="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center text-success fw-bold"
            style={{ width: "40px", height: "40px" }}
          >
            {user?.fullName?.charAt(0) || "U"}
          </div>
          <div>
            <h6 className="mb-0 fw-bold">{user?.fullName}</h6>
            <small className="text-muted">
              {new Date(post.createdAt).toLocaleDateString()}
            </small>
          </div>
          <span className="badge bg-success bg-opacity-10 text-success ms-auto rounded-pill px-3 py-2">
            {post.cropType}
          </span>
        </div>

        <div className="card-body px-3 py-2">
          <h5 className="card-title fw-bold mb-2">{post.title}</h5>
          <p className="card-text text-secondary small white-space-pre-line">
            {post.description}
          </p>
        </div>

        {post.imageUrl && (
          <div className="bg-light mt-2" style={{ height: "240px" }}>
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-100 h-100 object-fit-cover"
            />
          </div>
        )}

        <div className="card-footer bg-white border-top border-light py-2 d-flex justify-content-between align-items-center">
          <div className="d-flex gap-3">
            <button
              onClick={() => handleLike(post.id)}
              className={`btn btn-link text-decoration-none p-0 fw-bold d-flex align-items-center gap-1 ${post.likes?.some((u) => u.email === localStorage.getItem("email")) ? "text-success" : "text-secondary"}`}
            >
              <span className="fs-5">👍</span>
              <span>{post.likes?.length || 0}</span>
            </button>
            <button
              onClick={() => setShowComments(!showComments)}
              className="btn btn-link text-decoration-none text-secondary p-0 fw-bold d-flex align-items-center gap-1"
            >
              <span className="fs-5">💬</span>
              <span>{post.comments?.length || 0}</span>
            </button>
          </div>
        </div>

        {showComments && (
          <div className="card-footer bg-light border-top-0 px-3 py-3 mt-auto">
            <form onSubmit={onCommentSubmit} className="d-flex gap-2 mb-3">
              <input
                type="text"
                className="form-control form-control-sm rounded-pill"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-success btn-sm rounded-circle d-flex align-items-center justify-content-center"
                style={{ width: "32px", height: "32px" }}
              >
                <Send size={14} />
              </button>
            </form>

            <div
              className="d-flex flex-column gap-3 overflow-auto"
              style={{ maxHeight: "200px" }}
            >
              {post.comments &&
                post.comments.map((comment) => (
                  <div key={comment.id} className="d-flex gap-2">
                    <div
                      className="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center text-success fw-bold small flex-shrink-0"
                      style={{ width: "32px", height: "32px" }}
                    >
                      {comment.author?.fullName?.charAt(0) || "U"}
                    </div>
                    <div className="bg-white p-2 rounded-3 shadow-sm flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-bold small">
                          {comment.author?.fullName}
                        </span>
                        <small
                          className="text-muted"
                          style={{ fontSize: "10px" }}
                        >
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                      <p className="mb-0 small text-secondary">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      <main className="container py-5">
        {/* Profile Header */}
        <div className="card border-0 shadow-sm rounded-4 mb-5 p-4 p-md-5">
          <div className="d-flex flex-column flex-md-row align-items-center gap-4">
            <div className="position-relative">
              {user?.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user.fullName}
                  className="rounded-circle shadow-lg object-fit-cover"
                  style={{
                    width: "120px",
                    height: "120px",
                    border: "4px solid white",
                  }}
                />
              ) : (
                <div
                  className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold shadow-lg"
                  style={{
                    width: "120px",
                    height: "120px",
                    fontSize: "3rem",
                    border: "4px solid white",
                  }}
                >
                  {user?.fullName?.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-grow-1 text-center text-md-start">
              <h2 className="fw-bold text-dark mb-2">{user?.fullName}</h2>
              <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-4 text-secondary">
                <div className="d-flex align-items-center gap-2">
                  <Mail size={18} className="text-success" />
                  <span>{user?.email}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <MapPin size={18} className="text-success" />
                  <span>{user?.address || "Location not added"}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <Sprout size={18} className="text-success" />
                  <span>{myPosts.length} Posts</span>
                </div>
              </div>
            </div>
            <div className="d-flex gap-2">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="btn btn-outline-success fw-medium px-4 d-flex align-items-center gap-2 rounded-pill shadow-sm"
              >
                <Edit size={18} /> Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        {isEditModalOpen && (
          <div
            className="modal show d-block"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            tabIndex="-1"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 border-0 shadow-lg">
                <div className="modal-header border-bottom-0">
                  <h5 className="modal-title fw-bold">Edit Profile</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setIsEditModalOpen(false)}
                  ></button>
                </div>

                <form onSubmit={handleUpdateProfile} className="modal-body p-4">
                  <div className="text-center mb-4 position-relative">
                    <div className="d-inline-block position-relative">
                      {photoPreview || user?.profilePhoto ? (
                        <img
                          src={photoPreview || user.profilePhoto}
                          alt="Preview"
                          className="rounded-circle object-fit-cover shadow-sm"
                          style={{
                            width: "100px",
                            height: "100px",
                            border: "3px solid #f8f9fa",
                          }}
                        />
                      ) : (
                        <div
                          className="rounded-circle bg-light d-flex align-items-center justify-content-center text-muted shadow-sm"
                          style={{
                            width: "100px",
                            height: "100px",
                            border: "3px solid #f8f9fa",
                          }}
                        >
                          <User size={40} />
                        </div>
                      )}
                      <label
                        className="btn btn-success btn-sm rounded-circle position-absolute bottom-0 end-0 p-2 shadow"
                        style={{ cursor: "pointer" }}
                      >
                        <Camera size={16} />
                        <input
                          type="file"
                          className="d-none"
                          accept="image/*"
                          onChange={handlePhotoChange}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold text-muted">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      className="form-control"
                      value={editForm.fullName}
                      onChange={(e) =>
                        setEditForm({ ...editForm, fullName: e.target.value })
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold text-muted">
                      Address
                    </label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Enter your address..."
                      value={editForm.address}
                      onChange={(e) =>
                        setEditForm({ ...editForm, address: e.target.value })
                      }
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={updating}
                    className="btn btn-success w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 rounded-pill shadow-sm"
                  >
                    {updating ? "Saving Changes..." : "Save Changes"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Posts Grid */}
        <div>
          <h4 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2">
            <Sprout className="text-success" /> My Activity
          </h4>
          <div className="row g-4">
            {myPosts.length > 0 ? (
              myPosts.map((post) => (
                <div key={post.id} className="col-md-6 col-lg-6">
                  <PostCard post={post} />
                </div>
              ))
            ) : (
              <div className="col-12 py-5 text-center bg-white rounded-3 border border-secondary border-opacity-10 border-dashed">
                <p className="text-muted mb-0">
                  You haven't posted anything yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
