import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import SkeletonCard from "../components/SkeletonCard";
import "./Dashboard.css";
import { fetchUserImages } from "../lib/api";

function Dashboard() {
  const { token, API_URL } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetching,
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

  const handleUpload = () => {
    if (!selectedFile) return;
    uploadMutation.mutate(selectedFile);
  };

  const allImages = data ? data.pages.flatMap(page => page.images) : [];

  return (
    <div className="dashboard-wrap">
      <aside className="dashboard-aside">
        <div className="brand">
          <h1>Secure+</h1>
          <p>Privacy-first image redaction</p>
        </div>

        <div className="hero">
          <h3>Protect your privacy</h3>
          <p className="muted">
            Upload images and let Secure+ automatically identify and redact
            sensitive information.
          </p>
        </div>
      </aside>

      <main className="dashboard-main">
        <section className="upload-card">
          <h2>Upload an image</h2>
          <p className="muted">We will scan and redact sensitive information.</p>

          <div className="upload-controls">
            <input
              id="file-input"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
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
        <h3>Your Images</h3>
        {status === 'success' && allImages.length === 0 && (
          <p className="muted">No images yet. Upload one to get started.</p>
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
    </div>
  );
}

export default Dashboard;
