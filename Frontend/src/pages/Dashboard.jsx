import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import SkeletonCard from "../components/SkeletonCard";
import "./Dashboard.css";
import { fetchUserImages, deleteImage } from "../lib/api";

function Dashboard() {
  const { token, API_URL } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [imageToDelete, setImageToDelete] = useState(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status
  } = useInfiniteQuery({
    queryKey: ['userImages'],
    queryFn: ({ pageParam = 1 }) => fetchUserImages(API_URL, token, pageParam, 10),
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.pages) return lastPage.page + 1;
      return undefined;
    },
    initialPageParam: 1,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Upload failed");
      return resData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userImages'] });
      setSelectedFile(null);
      const fileInput = document.getElementById("file-input");
      if (fileInput) fileInput.value = "";
      setError("");
    },
    onError: (err) => setError(err.message)
  });

  const handleFileChange = (e) => setSelectedFile(e.target.files[0]);

  const deleteMutation = useMutation({
    mutationFn: (imageId) => deleteImage(API_URL, token, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userImages'] });
      setImageToDelete(null);
    },
    onError: (err) => setError(err.message)
  });

  const handleDeleteClick = (imageId, e) => {
    e.stopPropagation();
    setImageToDelete(imageId);
  };

  const confirmDelete = (imageId) => {
    deleteMutation.mutate(imageId);
  };

  const handleUpload = () => {
    if (!selectedFile) return;
    uploadMutation.mutate(selectedFile);
  };

  const allImages = data ? data.pages.flatMap(page => page.images) : [];

  return (
    <div className="dashboard-wrap">
      <main className="dashboard-main">
        <header className="dashboard-heading">
          <div>
            <p className="dashboard-eyebrow">Workspace</p>
            <h2>Image library.</h2>
          </div>
        </header>

        <section className="upload-card">
          <div className="upload-card-heading">
            <div>
              <p className="dashboard-eyebrow">Upload</p>
              <h3>Add an image</h3>
            </div>
          </div>

          <div className="upload-controls">
            <input
              id="file-input"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
            <label className="upload-dropzone" htmlFor="file-input">
              <span className="upload-dropzone-mark" aria-hidden="true">↑</span>
              <span className="upload-dropzone-title">
                {selectedFile ? selectedFile.name : "Select an image"}
              </span>
              <span className="upload-dropzone-hint">
                PNG, JPG or WEBP · Click to browse your device
              </span>
            </label>
            <button
              className="primary"
              onClick={handleUpload}
              disabled={uploadMutation.isPending || !selectedFile}
            >
              {uploadMutation.isPending ? "Uploading..." : "Upload Image"}
            </button>
          </div>

          {error && <p className="error">{error}</p>}
        </section>
      </main>

      <section className="dashboard-gallery">
        <div className="gallery-heading">
          <div>
            <p className="dashboard-eyebrow">Archive</p>
            <h3>Recent images</h3>
          </div>
          <span className="gallery-count">{String(allImages.length).padStart(2, "0")} ITEMS</span>
        </div>
        {status === 'success' && allImages.length === 0 && (
          <div className="empty-library">
            <span className="empty-library-mark" aria-hidden="true">—</span>
            <p className="muted">No images yet. Your secure archive will appear here.</p>
          </div>
        )}

        <div className="grid">
          {status === 'pending' ? (
            Array.from({ length: 4 }).map((_, idx) => <SkeletonCard key={`skel-${idx}`} />)
          ) : (
            allImages.map((img, idx) => (
              <div key={img.id || idx} className="grid-card">
                <img src={img.imageUrl} alt={`Uploaded ${idx}`} />
                <div className="card-overlay">
                  <button
                    type="button"
                    className="overlay-action"
                    onClick={() => navigate("/select", { state: { image: img, index: idx } })}
                  >
                    Secure document
                  </button>
                  <button
                    type="button"
                    className="overlay-action overlay-delete"
                    onClick={(e) => handleDeleteClick(img.id, e)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {hasNextPage && (
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <button
              className="secondary"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </section>

      {imageToDelete && (
        <div className="delete-modal-overlay">
          <div className="delete-modal-card" role="dialog" aria-modal="true" aria-labelledby="delete-image-title">
            <div className="delete-modal-icon" aria-hidden="true">!</div>
            <p className="delete-modal-eyebrow">Archive action / 03</p>
            <h3 id="delete-image-title">Delete image?</h3>
            <p>Are you sure you want to delete this image? This action cannot be undone.</p>
            <div className="delete-modal-actions">
              <button 
                className="secondary modal-cancel" 
                onClick={() => !deleteMutation.isPending && setImageToDelete(null)}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </button>
              <button 
                className="primary modal-danger" 
                onClick={() => confirmDelete(imageToDelete)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
