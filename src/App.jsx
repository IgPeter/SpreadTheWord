import { useEffect, useState } from "react";
import {
  FaFile,
  FaFileImage,
  FaFilePdf,
  FaFileAudio,
  FaFileVideo,
  FaFileWord,
  FaDownload,
} from "react-icons/fa";
import { baseUrl } from "./utility/BaseUrl";
import { formatFileSize, formatDate } from "./utility/Helpers";
import "./App.css";

const base = import.meta.env.BASE_URL;
let week;

function App() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  function detectWeek() {
    if (base == "/spreadtheword/") {
      week = "week-one";
    } else if (base == "/spreadtheword/week-two/") {
      week = "week-two";
    } else if (base == "/spreadthewordweekthree/") {
      week = "week-three";
    } else if (base == "/spreadthewordweekfour/") {
      week = "week-four";
    } else if (base == "/spreadthewordweekfive/") {
      week = "week-five";
    }
  }

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await fetch(`${baseUrl}/spreadtheword/files/${week}`);

        const data = await response.json();
        setFiles(data.files || data); //supports either structure
      } catch (error) {
        console.error("Error fetching files:", error);
      } finally {
        setLoading(false);
      }
    };

    detectWeek();
    fetchFiles();
  }, []);

  useEffect(() => {
    document.body.className = darkMode ? "dark-mode" : "light-mode";
  }, [darkMode]);

  const downloadFile = (filename) => {
    window.open(
      `${baseUrl}/spreadtheword/download/${week}/${filename}`,
      "_blank",
    );
  };

  const getIcon = (ext) => {
    switch (ext) {
      case "jpg":
      case "png":
        return <FaFileImage />;
      case "pdf":
        return <FaFilePdf />;
      case "mp3":
        return <FaFileAudio />;
      case "mp4":
        return <FaFileVideo />;
      case "docx":
        return <FaFileWord />;
      default:
        return <FaFile />;
    }
  };

  async function createQrCode() {
    try {
      const res = await fetch(`${baseUrl}/spreadtheword/createqrcode`);

      if (!res.ok) throw new Error("Failed to fetch QR");

      const blob = await res.blob();

      const url = window.URL.createObjectURL(blob);
      console.log(url);
      const a = document.createElement("a");
      a.href = url;
      a.download = "qr-code.png"; // or .jpg depending on backend
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="app">
      <div className="mode-toggle">
        <button onClick={createQrCode}>Get QR code</button>
        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
      {/**/}
      <header className="app-header">
        <h1>Renaissance Assembly</h1>
        <p className="app-subtitle">Spread The Message Campaign</p>
      </header>

      <main className="app-content">
        {loading ?
          <p>Loading files...</p>
        : files.length === 0 ?
          <p>No files available yet...</p>
        : <div className="file-list">
            {files.map((file, index) => (
              <div key={index} className="file-row">
                <div className="file-left">
                  <span className="icon">{getIcon(file.extension)}</span>
                  <div className="file-info">
                    <h3>{file.name}</h3>
                    <p>Size: {formatFileSize(file.size)}</p>
                    <p>Modified: {formatDate(file.dateModified)}</p>
                  </div>
                </div>

                <button
                  className="download-btn"
                  onClick={() => downloadFile(file.name)}
                >
                  <FaDownload /> Download
                </button>
              </div>
            ))}
          </div>
        }
      </main>
    </div>
  );
}

export default App;
