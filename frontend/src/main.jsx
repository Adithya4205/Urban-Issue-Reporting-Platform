import ReactDOM from "react-dom/client";
import App from "./App";
import { IssueProvider } from "./context/IssueContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <IssueProvider>
    <App />
  </IssueProvider>
);
