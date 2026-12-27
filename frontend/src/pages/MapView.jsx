import { useState, useContext } from "react";
import { IssueContext } from "../context/IssueContext";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import GlobalComments from "./GlobalComments";

// Fix default marker icon issue in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export default function MapView() {
  const { addIssue } = useContext(IssueContext);

  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState(null);
  const [markerPos, setMarkerPos] = useState(null);

  // New reporter details
  const [reporterName, setReporterName] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");

  // Handle map click
  function LocationPicker() {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setMarkerPos([lat, lng]);
        setLocation(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      },
    });
    return markerPos ? (
      <Marker position={markerPos}>
        <Popup>Selected Location</Popup>
      </Marker>
    ) : null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!category || !description || !markerPos || !reporterName || !reporterEmail) {
      alert("Please fill all fields and select location on the map!");
      return;
    }

    const [lat, lng] = markerPos; // markerPos is [lat, lng]

    // Prepare the data to send
    const issueData = {
      issue: category, // maps to backend 'title'
      category,
      description,
      reporterName,
      reporterEmail,
      location: markerPos, // will be split in context
      photos: image ? [image] : [], // backend expects array
      lat,
      lng,
    };

    try {
      const form=e.target;
      await addIssue(issueData);
      form.reset();

      // Reset form
      setCategory("");
      setDescription("");
      setMarkerPos(null);
      setLocation("");
      setImage(null);
      setReporterName("");
      setReporterEmail("");

      alert("Issue reported successfully!");
    } catch (err) {
      console.error("Failed to report issue:", err);
      alert("Failed to submit issue. Check console for details.");
    }
  };

  return (
    <div
      className="map-layout"
      style={{ maxWidth: "900px", margin: "20px auto", display: "flex", flexDirection: "column" }}
    >
      {/* Map and Form side by side */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        <div className="map-section" style={{ flex: "1 1 290px" }}>
          <MapContainer
            center={[17.385, 78.4867]}
            zoom={13}
            style={{ height: "400px", width: "100%", borderRadius: "10px" }}
          >
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <LocationPicker />
          </MapContainer>
        </div>

        <div className="form-section" style={{ flex: "1 1 290px" }}>
          <h2>Report an Issue</h2>
          <form className="report-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Your Name"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              required
            />

            <input
              type="email"
              placeholder="Your Email"
              value={reporterEmail}
              onChange={(e) => setReporterEmail(e.target.value)}
              required
            />

            <select value={category} onChange={(e) => setCategory(e.target.value)} required>
              <option value="">Select Issue</option>
              <option value="pothole">Pothole</option>
              <option value="streetlight">Broken Streetlight</option>
              <option value="waste">Waste Dumping</option>
              <option value="water">Water Logging</option>
              <option value="traffic">Traffic Signal Issue</option>
              <option value="sewage">Open Sewage</option>
              <option value="noise">Noise Pollution</option>
              <option value="construction">Illegal Construction</option>
              <option value="encroachment">Public Space Encroachment</option>
            </select>

            <textarea
              placeholder="Describe the issue"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <input type="text" placeholder="Location" value={location} readOnly required />

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImage(e.target.files[0])}
            />

            <button type="submit">Submit Issue</button>
          </form>
        </div>
      </div>

      {/* Comment section clearly below both */}
      <div style={{ marginTop: "40px", borderTop: "1px solid #ccc", paddingTop: "30px" }}>
        <GlobalComments />
      </div>
    </div>
  );
}
