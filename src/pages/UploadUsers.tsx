import { useState, ChangeEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { API_URL } from "../constants/url";

export default function UserCsvUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const { token } = useAuth();

  const handleBrowse = (e: ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
    setStatus("");
  };

  const handleUpload = async () => {
    if (!file) return;
    const body = new FormData();
    body.append("file", file); // must match @RequestPart("file")
    try {
      // Don't set Content-Type: the browser adds the multipart boundary itself
      const res = await fetch(`${API_URL}/auth/upload`, { method: "POST", body, headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      setStatus(`${await res.json()} users created`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <div>
      <input type="file" accept=".csv" onChange={handleBrowse} />
      <button onClick={handleUpload} disabled={!file}>Upload</button>
      <p>{status}</p>
    </div>
  );
}