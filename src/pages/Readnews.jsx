import React, { useState, useEffect } from "react";
import { supabase } from "../client";
import NewsCard from "../Components/newsCard";
import "./Readnews.css";
import CircularProgress from "@mui/material/CircularProgress";

function Readnews({ currentUser }) {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("newest");
    const [showAll, setShowAll] = useState(false);

    // Fetch all posts from Supabase
    const fetchNews = async () => {
        const { data, error } = await supabase
            .from("posts")
            .select("id, user_id, title, content, image_url, created_at, authorName, upvotes")
            .order("created_at", { ascending: false }); // NEWEST FIRST ✔

        if (error) {
            console.error("Error fetching posts:", error);
            return [];
        }

        // Resolve storage paths → public URLs
        const resolved = data.map((item) => {
            if (item.image_url && !item.image_url.startsWith("http")) {
                try {
                    const { data: urlData } = supabase.storage
                        .from("news-images")
                        .getPublicUrl(item.image_url);

                    return { ...item, image_url: urlData?.publicUrl || null };
                } catch (err) {
                    console.error("Error resolving image:", item.image_url, err);
                    return { ...item, image_url: null };
                }
            }
            return item;
        });

        return resolved;
    };

    // Load posts on mount + when user changes
    useEffect(() => {
        let mounted = true;

        const run = async () => {
            setLoading(true);
            const resolved = await fetchNews();
            if (mounted) {
                setNews(resolved);
                setLoading(false);
            }
        };

        run();

        return () => {
            mounted = false;
        };
    }, [currentUser]);

    // Show first 4 posts unless "Show All" selected
    const visibleNews = showAll ? news : news.slice(0, 4);

    return (
        <div className="readnews">
            <h1>Read News</h1>

            <div>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="top">Most Upvoted</option>
                </select>
            </div>

            <div className="news-list">
                {loading ? (
                    <CircularProgress />
                ) : news.length === 0 ? (
                    <p>No news available.</p>
                ) : (
                    [...visibleNews]
                        .sort((a, b) => {
                            if (filter === "newest")
                                return new Date(b.created_at) - new Date(a.created_at);

                            if (filter === "oldest")
                                return new Date(a.created_at) - new Date(b.created_at);

                            if (filter === "top")
                                return (b.upvotes || 0) - (a.upvotes || 0);

                            return 0;
                        })
                        .map((item) => (
                            <NewsCard
                                key={item.id}
                                id={item.id}
                                title={item.title}
                                content={item.content}
                                user_id={item.user_id}
                                created_at={item.created_at}
                                image_url={item.image_url}
                                authorName={item.authorName}
                                currentUser={currentUser}
                                upvotes={item.upvotes}
                            />
                        ))
                )}
            </div>

            {/* Only show toggle button if more than 4 posts exist */}
            {news.length > 4 && (
                <div style={{ textAlign: "center", marginTop: 12 }}>
                    <button
                        className="show-toggle btn-ghost"
                        onClick={() => setShowAll((s) => !s)}
                    >
                        {showAll ? "Show less" : "Show all"}
                    </button>
                </div>
            )}
        </div>
    );
}

export default Readnews;
