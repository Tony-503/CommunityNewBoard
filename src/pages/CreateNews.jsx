import React, { useState } from "react";
import { supabase } from '../client';
import { useNavigate } from 'react-router-dom';
import "./CreateNews.css";

const CreateNews = ({ user }) => {
  const [news, setNews] = useState({
    title: "",
    content: "",
    image_url: "",
    authorName: user.user_metadata?.displayName || user.user_metadata?.full_name || user.email,
    upvotes: 0,
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNews((prev) => ({ ...prev, [name]: value }));
  };

  // Upload file to Supabase Storage
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg("");

    try {
      const filePath = `news/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("news-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("news-images")
        .getPublicUrl(filePath);

      setNews((prev) => ({
        ...prev,
        image_url: urlData.publicUrl,
      }));
    } catch (err) {
      console.error("Upload error:", err.message);
      setErrorMsg("Failed to upload image. Check your bucket policies.");
    } finally {
      setUploading(false);
    }
  };

  // Create the post in Supabase
  const handleCreatePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("posts")
        .insert({
          title: news.title,
          content: news.content,
          image_url: news.image_url,
          upvotes: 0,
          user_id: user.id,
          authorName: news.authorName,
        });

      if (error) throw error;

      navigate("/Readnews");
    } catch (err) {
      console.error("Insert error:", err.message);
      setErrorMsg("Failed to create news post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      
      <h1>Create News</h1>
      <form onSubmit={handleCreatePost}>
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={news.title}
          onChange={handleChange}
          required
        />
        <textarea
          name="content"
          placeholder="Content"
          value={news.content}
          onChange={handleChange}
        />
        <input
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
        />
        {uploading && <p>Uploading image...</p>}
        {news.image_url && (
          <div className="uploaded-preview">
            <p className="form-note">Uploaded image URL: <a href={news.image_url} target="_blank" rel="noreferrer">View</a></p>
            <img src={news.image_url} alt="uploaded" style={{ maxWidth: "100%", borderRadius: "8px", marginTop: "8px" }} />
          </div>
        )}
        {errorMsg && <p style={{ color: "red" }}>{errorMsg}</p>}
        <button type="submit" disabled={loading || uploading} className="btn-primary">
          {loading ? "Creating..." : "Create"}
        </button>
       
        <p><button type="button" className="btn" onClick={() => navigate("/Readnews")}>Cancel</button></p>
      </form>
    </div>
  );
};

export default CreateNews;
