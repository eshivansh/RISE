import { Link } from "react-router-dom";
import HomeNavbar from "../components/home/HomeNavbar.jsx";
import Orb from "../components/ui/Orb.jsx";
import "../styles/appshell.css";
import "../styles/homepage.css";

export default function NotFound() {
  return (
    <div className="appshell-page">
      <HomeNavbar />
      <main className="appshell-main page-state">
        <Orb kind="coach" size="96px" />
        <h1 className="page-title">Page not found</h1>
        <p className="muted-sm">This address is not a page in RISE.</p>
        <Link to="/" className="btn btn-primary">Go to the home page</Link>
      </main>
    </div>
  );
}
