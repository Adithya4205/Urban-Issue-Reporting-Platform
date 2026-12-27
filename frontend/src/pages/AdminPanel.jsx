import {useContext,useState} from "react";
import {IssueContext} from "../context/IssueContext";
import {API} from "../lib/api";
import {summary} from "../lib/summary.mjs";
export default function AdminPanel(){
  const {issues,token,loading,error,session,updateStatus}=useContext(IssueContext);
  const [adminEmail,setAdminEmail]=useState("");
  const [adminPassword,setAdminPassword]=useState("");
  const [sortOption,setSortOption]=useState("date");
  const handleLogout=()=>session("");
  const handleLogin=async e=>{
    e.preventDefault();
    try{
      const {data}=await API.post("/auth/login",{email:adminEmail,password:adminPassword});
      setAdminPassword("");session(data.token);
    }catch{alert("Check your credentials and backend connection.")}
  };
  async function handleStatusChange(id,status){
    try{await updateStatus(id,status)}
    catch(e){if(e.response?.status===401)session(""); alert("The status was not updated. Please try again.")}
  }
  if (!token) {
    return (
      <div className="container">
        <h2>Admin Login</h2>{error&&<p role="alert">{error}</p>}
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Admin Email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  if (loading) return <p>Loading issues...</p>;

  const sortedIssues = [...issues].sort((a, b) => {
    if (sortOption === "status") return a.status.localeCompare(b.status);
    if (sortOption === "category") return a.category.localeCompare(b.category);
    if (sortOption === "date") return b._id.localeCompare(a._id);
    return 0;
  });

  return (
    <div className="container">
      <h2>Admin Panel</h2>
      <img style={{width:"100%",maxWidth:940}} alt="Current report counts and latest reports" src={"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(summary(issues))}/>
      <button onClick={handleLogout}>Logout</button>

      <div className="sort-controls" style={{ marginBottom: "20px" }}>
        <label htmlFor="sort">Sort by: </label>
        <select
          id="sort"
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="date">Date (Newest)</option>
          <option value="status">Status</option>
          <option value="category">Category</option>
        </select>
      </div>

      <div className="admin-list">
        {sortedIssues.length === 0 ? (
          <p>No issues reported yet.</p>
        ) : (
          sortedIssues.map((issue) => (
            <div key={issue._id} className="admin-card">
              <h3>{issue.category}</h3>
              <p>{issue.description}</p>
              <small>
                📍{" "}
                {issue.location?.coordinates
                  ? `${issue.location.coordinates[1]}, ${issue.location.coordinates[0]}`
                  : "Unknown"}
              </small>
              <p>
                Reporter:{" "}
                <strong>
                  {issue.reporterName} ({issue.reporterEmail})
                </strong>
              </p>

              {issue.photos?.length > 0 && (
                <div className="photos">
                  {issue.photos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={new URL(photo,API.defaults.baseURL).href}
                      alt="uploaded"
                      style={{
                        maxWidth: "120px",
                        margin: "5px",
                        borderRadius: "6px",
                      }}
                    />
                  ))}
                </div>
              )}

              <p>
                Status: <strong>{issue.status}</strong>
              </p>

              <select
                value={issue.status}
                onChange={(e) => handleStatusChange(issue._id, e.target.value)}
              >
                <option value="open">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
