import {API} from "../lib/api";
import { useState, useEffect } from "react";

export default function GlobalComments() {
  const [comments, setComments] = useState([]);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");

  // Fetch comments on mount
  useEffect(() => {
    fetchComments();
  }, []);

  async function fetchComments() {
    const res = await fetch(API.defaults.baseURL+"/global-comments");
    if (res.ok) {
      const data = await res.json();
      setComments(data);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    const res = await fetch(API.defaults.baseURL+"/global-comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: author || "Anonymous", text }),
    });

    if (res.ok) {
      setText("");
      setAuthor("");
      fetchComments();
    } else {
      alert("Failed to post comment");
    }
  }

  return (
    <div style={{ marginTop: "40px", borderTop: "1px solid #ccc", paddingTop: "20px" }}>
      <h3>Community Comments</h3>

      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Your name (optional)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          style={{ marginRight: "8px", padding: "6px" }}
        />
        <input
          type="text"
          placeholder="Add a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          style={{ width: "300px", padding: "6px", marginRight: "8px" }}
        />
        <button type="submit">Comment</button>
      </form>

      {comments.length === 0 ? (
        <p>No comments yet. Be the first to comment!</p>
      ) : (
        comments.map((c) => (
          <div key={c._id} style={{ marginBottom: "10px", borderBottom: "1px solid #eee", paddingBottom: "6px" }}>
            <strong>{c.author}</strong> <em>({new Date(c.createdAt).toLocaleString()})</em>
            <p>{c.text}</p>
          </div>
        ))
      )}
    </div>
  );
}
