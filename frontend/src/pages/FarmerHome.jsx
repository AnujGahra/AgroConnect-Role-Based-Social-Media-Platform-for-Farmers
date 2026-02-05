import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { Search, Image as ImageIcon, Send, X } from "lucide-react";

const FarmerHome = () => {
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  // New Post State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cropType, setCropType] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, [searchQuery]); // Simple refetch on query change

  const fetchPosts = async () => {
    try {
      const endpoint = searchQuery
        ? `/posts/search?query=${searchQuery}`
        : "/posts";
      const response = await api.get(endpoint);
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("cropType", cropType);
    if (image) formData.append("image", image);

    try {
      await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setIsPostModalOpen(false);
      resetForm();
      fetchPosts();
    } catch (error) {
      console.error("Error creating post:", error);
      alert("Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCropType("");
    setImage(null);
    setImagePreview(null);
  };

  const handleLike = async (postId) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      setPosts(posts.map((p) => (p.id === postId ? response.data : p)));
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleComment = async (postId, text) => {
    try {
      const response = await api.post(`/posts/${postId}/comment`, { text });
      setPosts(posts.map((p) => (p.id === postId ? response.data : p)));
    } catch (error) {
      console.error("Error commenting:", error);
    }
  };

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
      <div className="card mb-4 shadow-sm border-0 rounded-3 overflow-hidden">
        <div className="card-header bg-white border-0 pt-3 px-3 d-flex align-items-center gap-3">
          <div
            className="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center text-success fw-bold"
            style={{ width: "40px", height: "40px" }}
          >
            {post.author?.fullName?.charAt(0) || "U"}
          </div>
          <div>
            <h6 className="mb-0 fw-bold">{post.author?.fullName}</h6>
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
          <div className="bg-light mt-2" style={{ height: "300px" }}>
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
          <div className="card-footer bg-light border-top-0 px-3 py-3">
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

            <div className="d-flex flex-column gap-3">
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

      <main className="container py-4" style={{ maxWidth: "768px" }}>
        {/* Search & Create Bar */}
        <div className="d-flex gap-3 mb-4">
          <div className="position-relative flex-grow-1">
            <Search
              className="position-absolute top-50 start-0 translate-middle-y text-muted ms-3"
              size={20}
            />
            <input
              type="text"
              placeholder="Search crops, farmers, topics..."
              className="form-control form-control-lg border-0 shadow-sm ps-5 rounded-pill fs-6"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => setIsPostModalOpen(true)}
            className="btn btn-success rounded-3 fw-medium shadow-sm d-flex align-items-center gap-2 px-4"
          >
            <Send size={18} />{" "}
            <span className="d-none d-sm-inline">New Post</span>
          </button>
        </div>

        {/* Feed */}
        <div className="d-flex flex-column gap-3">
          {posts.length > 0 ? (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <div className="text-center py-5 text-muted">
              No posts found. Be the first to share!
            </div>
          )}
        </div>
      </main>

      {/* Create Post Modal */}
      {isPostModalOpen && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom-0">
                <h5 className="modal-title fw-bold">Create New Post</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setIsPostModalOpen(false)}
                  aria-label="Close"
                ></button>
              </div>

              <form onSubmit={handleCreatePost} className="modal-body p-4">
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    Crop Title
                  </label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Wheat Harvest 2024"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    Crop Type
                  </label>
                  <select
                    className="form-select"
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    required
                  >
                    <option value="">Select Crop Type</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Rice">Rice</option>
                    <option value="Corn">Corn</option>
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    Description
                  </label>
                  <textarea
                    required
                    className="form-control"
                    rows="4"
                    placeholder="Share your experience..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    Upload Image
                  </label>
                  <div className="border-2 border-dashed rounded-3 p-4 text-center bg-light position-relative cursor-pointer">
                    <input
                      type="file"
                      className="position-absolute top-0 start-0 w-100 h-100 opacity-0 cursor-pointer"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                    {imagePreview ? (
                      <div className="position-relative d-inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="img-fluid rounded"
                          style={{ maxHeight: "160px" }}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setImage(null);
                            setImagePreview(null);
                          }}
                          className="btn btn-danger btn-sm p-1 rounded-circle position-absolute top-0 start-100 translate-middle"
                          style={{
                            width: "24px",
                            height: "24px",
                            lineHeight: "1",
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <div className="text-muted">
                        <ImageIcon
                          className="mx-auto text-secondary mb-2"
                          size={40}
                        />
                        <p className="small mb-0">
                          Click to upload or drag and drop
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-success w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2"
                >
                  {loading ? "Posting..." : "Post Update"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerHome;
