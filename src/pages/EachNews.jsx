import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../client";
import NewsCard from "../Components/newsCard";

function Readnews(props) {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchPost = async () => {
        setLoading(true); // START LOADING

        const { data, error } = await supabase
            .from("posts")
            .select("id, user_id, title, content, image_url, created_at, authorName, upvotes")
            .eq("id", id)
            .single();

        if (error) {
            console.error("Error:", error);
            setLoading(false);
            return;
        }

        // Fix Supabase storage URL
        if (data?.image_url && !data.image_url.startsWith("http")) {
            const { data: urlData } = supabase.storage
                .from("news-images")
                .getPublicUrl(data.image_url);
            data.image_url = urlData?.publicUrl || null;
        }

        setPost(data);
        setLoading(false); // STOP LOADING
    };

    useEffect(() => {
        if (id) fetchPost();
    }, [id]);

    return (
        <div className="news-list">
            <h1>Read News</h1>

            {loading ? (
                <p>Loading...</p>
            ) : post ? (
                <NewsCard
                    key={post.id}
                    id={post.id}
                    title={post.title}
                    content={post.content}
                    user_id={post.user_id}
                    created_at={post.created_at}
                    image_url={post.image_url}
                    authorName={post.authorName}
                    upvotes={post.upvotes}
                    currentUser={props.currentUser}
                />
            ) : (
                <p>Post not found.</p>
            )}
        </div>
    );
}

export default Readnews;
