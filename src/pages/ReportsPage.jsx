import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function ReportsPage({ reports, deleteReport }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(search.toLowerCase()) ||
      report.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = filter === "All" || report.category === filter;

    return matchesSearch && matchesCategory;
  });

  function handleDelete(id) {
    if (window.confirm("Delete this report?")) {
      deleteReport(id);
    }
  }

  function hasPin(report) {
    return typeof report.lat === "number" && typeof report.lng === "number";
  }

  function getMapLink(report) {
    return (
      "https://www.openstreetmap.org/?mlat=" +
      report.lat +
      "&mlon=" +
      report.lng +
      "#map=18/" +
      report.lat +
      "/" +
      report.lng
    );
  }

  function getEmbedLink(report) {
    return (
      "https://www.openstreetmap.org/export/embed.html?bbox=" +
      (report.lng - 0.005) +
      "," +
      (report.lat - 0.003) +
      "," +
      (report.lng + 0.005) +
      "," +
      (report.lat + 0.003) +
      "&layer=mapnik&marker=" +
      report.lat +
      "," +
      report.lng
    );
  }

  if (reports.length === 0) {
    return (
      <div>
        <h2 className="text-lg font-bold">Reports</h2>
        <p>No reports yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold">Reports</h2>

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search reports"
        aria-label="Search reports"
      />

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="w-full border bg-white p-2"
        aria-label="Filter by category"
      >
        <option>All</option>
        <option>Fault</option>
        <option>Wildlife</option>
        <option>Maintenance</option>
        <option>Fly-tipping</option>
        <option>Other</option>
      </select>

      <p className="text-sm">
        Showing {filteredReports.length} of {reports.length} reports
      </p>

      {filteredReports.length === 0 && <p>Report doesnt match your search.</p>}

      {filteredReports.map((report) => (
        <div key={report.id} className="border bg-white p-3">
          <p className="font-bold">{report.title}</p>
          {report.photo && (
            <img
              src={report.photo}
              alt={"Photo for " + report.title}
              className="w-full"
            />
          )}
          <p className="text-green-800">{report.category}</p>
          <p>{report.description}</p>
          <p className="text-sm">{report.date}</p>

          {hasPin(report) && (
            <div className="mt-2 space-y-1">
              <iframe
                title={"Map for " + report.title}
                src={getEmbedLink(report)}
                className="h-48 w-full border"
              />
              <a
                href={getMapLink(report)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-800 underline"
              >
                View on map
              </a>
            </div>
          )}

          {!hasPin(report) && report.location && (
            <a
              href={report.location}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-800 underline"
            >
              View on map
            </a>
          )}

          <div className="mt-3 flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1"
              aria-label={"Edit " + report.title}
              onClick={() => navigate("/edit/" + report.id)}
            >
              Edit
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-11 flex-1"
              aria-label={"Delete " + report.title}
              onClick={() => handleDelete(report.id)}
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ReportsPage;