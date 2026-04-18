import { Routes, Route } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import Generate from "@/pages/Generate";
import Campaigns from "@/pages/Campaigns";
import CampaignDetail from "@/pages/CampaignDetail";
import Analytics from "@/pages/Analytics";
import Contacts from "@/pages/Contacts";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/generate" element={<Generate />} />
      <Route path="/campaigns" element={<Campaigns />} />
      <Route path="/campaigns/:id" element={<CampaignDetail />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/contacts" element={<Contacts />} />
    </Routes>
  );
}
