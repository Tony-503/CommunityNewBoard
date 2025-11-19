import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from '../client';
import "./Delete.css";

function DeleteNews({ currentUser }) {
    const { id } = useParams(); 
    const navigate = useNavigate();
    const [post, setPost] = useState(null);

    useEffect(() => {
        let mounted = true;
        async function load() {
            const { data, error } = await supabase
                .from("posts")
                .select("*")
                .eq("id", id)
                .single();

            if (!error && mounted) setPost(data);
        }
        if (id) load();
        return () => { mounted = false; };
    }, [id]);

    async function handleDelete() {
        if (!post) return;

        // verify owner
        if (post.user_id !== currentUser?.id) {
            alert("You can only delete your own posts.");
            return;
        }
        try {

            // 2️⃣ Delete the post from the database
            const { error } = await supabase
                .from("posts")
                .delete()
                .eq("id", id);

            if (error) throw error;

            alert("News and image deleted successfully!");
            navigate("/Readnews");
        } catch (err) {
            console.error("Delete failed:", err);
            alert("Failed to delete post. Check console for details.");
        }
    }

    if (!post) return <p>Loading post...</p>;

    return (
        <div className="delete-page">
            <h2>Delete: {post.title}</h2>
            <p>Are you sure you want to delete this post?</p>

            <div>
                <button 
                    onClick={handleDelete} 
                    className="danger"
                    style={{ marginRight: "10px" }}
                >
                    Yes, Delete
                </button>

                <button className="cancel" onClick={() => navigate(-1)}>
                    Cancel
                </button>
            </div>
        </div>
    );
}

export default DeleteNews;
