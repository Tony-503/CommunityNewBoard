import React, { useState, useEffect } from "react";
import { supabase } from '../client';
import { useParams, useNavigate } from 'react-router-dom';
import "./EditNews.css";

function EditNews() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [News, setNews] = useState({
        title: '',
        content: '',
        image_url: ''
    });
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setNews((prevNews) => ({
            ...prevNews,
            [name]: value
        }));
    };

    useEffect(() => {
        if (id) fetchNews();
    }, [id]);

    const fetchNews = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('posts')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            alert('Error loading news!');
            navigate('/');
        } else {
            setNews(data);
        }
        setLoading(false);
    };

    // Upload new image
    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const fileName = `news/${Date.now()}-${file.name}`;

        const { data, error } = await supabase.storage
            .from('news-images')
            .upload(fileName, file, { upsert: true });

        if (error) {
            console.error('Upload error:', error);
            alert('Failed to upload image.');
        } else {
            const { data: publicURL } = supabase.storage
                .from('news-images')
                .getPublicUrl(fileName);

            setNews((prev) => ({ ...prev, image_url: publicURL.publicUrl }));
        }
        setUploading(false);
    };

    const updateNews = async (event) => {
        event.preventDefault();
        setLoading(true);

        await supabase
            .from('posts')
            .update({
                title: News.title,
                content: News.content,
                image_url: News.image_url
            })
            .eq('id', id);

        setLoading(false);
        navigate('/Readnews');
    };

    return (
        <div className="edit-news-container edit-card">
            <div className="edit-news-header">
                <h2 className="edit-news-title">Edit News</h2>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <form onSubmit={updateNews} className="edit-news-form">
                    <div className="form-left">
                        <div className="form-row">
                            <label className="input-label">Title:</label>
                            <input
                                type="text"
                                name="title"
                                value={News.title}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-row">
                            <label className="input-label">Content:</label>
                            <textarea
                                name="content"
                                value={News.content}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-row">
                            <label className="input-label">Change Image:</label>
                            <input className="file-input" type="file" accept="image/*" onChange={handleFileUpload} />
                        </div>

                        <div className="form-actions">
                            <button className="btn primary" type="submit">{loading ? "Updating..." : "Update News"}</button>
                            <button className="btn ghost" type="button" onClick={() => navigate(-1)}>Cancel</button>
                        </div>
                    </div>

                    <div className="preview" aria-live="polite">
                        {News.image_url ? (
                            <>
                                <p style={{margin:'0 0 8px 0',fontSize:'0.9rem',color:'#444'}}>Current Image</p>
                                <img src={News.image_url} alt="News" />
                            </>
                        ) : (
                            <p style={{margin:0,color:'#666'}}>No image provided.</p>
                        )}
                    </div>
                </form>
            )}
        </div>
    );
}

export default EditNews;
