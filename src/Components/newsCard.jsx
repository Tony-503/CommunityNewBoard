import React, {useState, useEffect} from "react";
import "./newsCard.css";
import { Link } from "react-router-dom";
import { supabase } from "../client";



function NewsCard({ id, user_id, title, content, image_url, created_at, authorName, currentUser, upvotes: initialUpvotes }) {
    const isOwner = currentUser?.id === user_id;
    const islogined = !!currentUser;

    const [comment, setComment] = useState("");
    const [comments, setComments] = useState([]);
    const [upvotes, setUpvotes] = useState(initialUpvotes || 0);
    const [showAll, setShowAll] = useState(false);


  const localTime = new Date(created_at + "Z").toLocaleString("en-US", {
    timeZone: "America/New_York",
});

   

    const fetchComments = async () => {
        const { data} = await supabase
            .from("comments")
            .select("*")
            .eq("post_id", id)
            .order("created_at", { ascending: true });

            setComments(data || []);
    }   
      
     useEffect(() => {
        fetchComments();
    }, []);
    

    async function handleAddComment(event) {
        event.preventDefault();
        await supabase.from("comments").insert([
            {
                 post_id: id,
                 comment_text: comment,  // <-- correct column name
                 user_id: currentUser.id,
            },
        ]);

        setComment("");
        fetchComments();
    }

    const updatelike = async (event) => {
        event.preventDefault();
         await supabase
            .from("posts")
            .update({ upvotes: upvotes + 1 })
            .eq("id", id)
            
            setUpvotes((upvotes) => upvotes + 1);

    };

    const fechUpvotes = async () => {
        const { data } = await supabase
            .from("posts")
            .select("upvotes")
            .eq("id", id)
            .single();
        if (data && data.upvotes !== undefined) {
            setUpvotes(data.upvotes);
        }
    };

    useEffect(() => {
        fechUpvotes();
    }, []); 


    

    const commentsToShow = showAll ? comments : comments.slice(0, 3);


    return (
        <div className="news-card">
            <h2>{title}</h2>
            <p className="content">{content}</p>

            {image_url && (
                <img src={image_url} alt="news" className="news-image" />
            )}

            <p className="meta">
                <em>By {authorName || "Unknown"} — {new Date(created_at + "Z").toLocaleString("en-US", { timeZone: "America/New_York" })}</em>
            </p>

            {isOwner && (
                <div className="actions" aria-label="post-actions">
                    
                    <Link to={`/EditNews/${id}`}>
                        <button className="btn-primary">Edit News</button>
                    </Link>
                    <Link to={`/Delete/${id}`}>
                        <button className="btn-ghost">Delete News</button>
                    </Link>
                </div>
            )}
            <button className="like-button" onClick={updatelike} aria-label="Like">{upvotes}👍</button>
            {islogined &&(
                <Link to={`/EachNews/${id}`}>
                <button className="like-button" aria-label="Like">More..</button>
                </Link>
            )          
            
            }
            <div className="comments">
                <h4>Comments</h4>
                {commentsToShow.map((c) => (
                    <div key={c.id} className="comment">
                        <p>{c.comment_text}</p>
                        <small>{new Date(c.created_at + "Z").toLocaleString("en-US", { timeZone: "America/New_York" })}</small>
                    </div>
                ))}

                {comments.length > 3 && (
                    <button onClick={() => setShowAll(!showAll)} className="btn-ghost">
                        {showAll ? "Show Less" : "Show More"}
                    </button>
                )}
                

                {currentUser && (
                    <form onSubmit={handleAddComment} style={{ marginTop: "10px" }}>
                        <input
                            className="comment-input"
                            type="text"
                            placeholder="Write a comment..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn-primary">Post</button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default NewsCard;