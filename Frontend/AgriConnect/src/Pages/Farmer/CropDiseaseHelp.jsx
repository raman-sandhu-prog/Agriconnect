
import { useState, useEffect } from "react";
import {
  FaLeaf,
  FaBug,
  FaSearch,
  FaClipboardList,
  FaExclamationTriangle,
  FaRedo,
} from "react-icons/fa";
import "./CropDiseaseHelp.css";

const API_URL = "http://localhost:5000/api/crop-disease";

const cropOptions = [
  "Wheat",
  "Rice",
  "Cotton",
  "Tomato",
  "Mustard",
  "Potato",
  "Sugarcane",
  "Other",
];

const symptomOptions = [
  "Yellow leaves",
  "Brown or black spots",
  "Wilting",
  "Holes in leaves",
  "White powder on leaves",
  "Stunted growth",
  "Rotting roots or stems",
  "Pests or insects",
];

// Convert database severity into a readable label
const getLevelLabel = (level) => {
  const labels = {
    low: "More information needed",
    medium: "Inspect the crop",
    high: "Check promptly",
  };

  return labels[level] || "More information needed";
};

// Convert a MongoDB report into the frontend format
const formatReport = (item) => ({
  id: item._id,
  crop: item.crop,
  symptoms: item.symptoms || [],
  description: item.description || "",
  title: item.assessmentTitle,
  level: getLevelLabel(item.assessmentLevel),
  assessmentLevel: item.assessmentLevel,
  advice: item.assessmentAdvice,
  createdAt: new Date(item.createdAt).toLocaleString("en-IN"),
});

// Rule-based crop guidance
function getGuidance(crop, symptoms, description) {
  const text = `${symptoms.join(" ")} ${description}`.toLowerCase();

  if (/insect|pest|hole/.test(text)) {
    return {
      title: "Possible pest damage",
      level: "Inspect the crop",
      assessmentLevel: "medium",
      advice:
        "Inspect both sides of the leaves and check for insects, eggs, and fresh feeding damage. Record affected areas and monitor how quickly symptoms spread. Confirm the pest before selecting any treatment.",
    };
  }

  if (/yellow|stunted/.test(text)) {
    return {
      title: "Possible nutrient or root stress",
      level: "Check growing conditions",
      assessmentLevel: "medium",
      advice:
        "Check soil moisture, drainage, root health, and the pattern of yellowing across the field. Nutrient deficiency is one possibility, but waterlogging, root damage, and disease can cause similar symptoms. Consider a soil test before applying fertilizer.",
    };
  }

  if (/brown|black spot|white powder/.test(text)) {
    return {
      title: "Possible leaf disease",
      level: "Inspect affected leaves",
      assessmentLevel: "medium",
      advice:
        "Check whether spots or powder are spreading and whether older or younger leaves are affected. Photograph the symptoms and inspect nearby plants. Several diseases can look similar, so confirm the cause with a local agricultural expert before applying a pesticide or fungicide.",
    };
  }

  if (/wilt|rotting|rot/.test(text)) {
    return {
      title: "Possible water or root problem",
      level: "Check promptly",
      assessmentLevel: "high",
      advice:
        "Check soil moisture, drainage, and the base of affected plants. Wilting and rotting can result from drought, waterlogging, root disease, or stem damage. Avoid moving contaminated soil between fields and seek local expert advice if the problem is spreading.",
    };
  }

  return {
    title: "General crop health assessment",
    level: "More information needed",
    assessmentLevel: "low",
    advice:
      `For ${crop.toLowerCase()}, record when the symptoms began, which plant parts are affected, the crop growth stage, and recent irrigation or fertilizer use. Inspect several plants and seek local agricultural guidance for an accurate diagnosis.`,
  };
};

export default function CropDiseaseHelp() {
  const [crop, setCrop] = useState("Wheat");
  const [symptoms, setSymptoms] = useState([]);
  const [description, setDescription] = useState("");

  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load previous reports from MongoDB
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in to view your crop reports.");
          return;
        }

        const response = await fetch(`${API_URL}/my-reports`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load crop reports.");
        }

        setHistory((data.reports || []).map(formatReport));
      } catch (err) {
        console.error("Fetch crop reports error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const toggleSymptom = (symptom) => {
    setSymptoms((current) =>
      current.includes(symptom)
        ? current.filter((item) => item !== symptom)
        : [...current, symptom]
    );
  };

  // Generate assessment and save it to MongoDB
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (symptoms.length === 0 && !description.trim()) {
      setError(
        "Select at least one symptom or describe the crop problem."
      );
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Your login session is missing. Please log in again.");
      return;
    }

    const guidance = getGuidance(crop, symptoms, description);

    try {
      setSaving(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          crop,
          symptoms,
          description: description.trim(),
          assessmentTitle: guidance.title,
          assessmentLevel: guidance.assessmentLevel,
          assessmentAdvice: guidance.advice,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save crop report.");
      }

      const newReport = formatReport(data.report);

      setReport(newReport);
      setHistory((current) => [newReport, ...current]);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error("Save crop report error:", err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setCrop("Wheat");
    setSymptoms([]);
    setDescription("");
    setError("");
  };

  return (
    <div className="crop-help-page">
      <main className="crop-help-main">
        <section className="crop-help-hero">
          <div className="crop-help-hero-icon">
            <FaLeaf />
          </div>

          <div>
            <p className="crop-help-eyebrow">
              AGRICULTURE ASSISTANCE
            </p>
            <h1>Crop Disease Help</h1>
            <p>
              Describe the symptoms affecting your crops and get
              initial guidance to help you decide what to check next.
            </p>
          </div>
        </section>

        {report && (
          <section className="crop-help-result">
            <div className="crop-help-result-heading">
              <FaClipboardList />
              <h2>Assessment Result</h2>
            </div>

            <p className="crop-help-result-label">{report.level}</p>
            <h3>{report.title}</h3>
            <p>{report.advice}</p>

            <div className="crop-help-result-meta">
              <span>Crop: {report.crop}</span>
              <span>{report.createdAt}</span>
            </div>

            <button
              type="button"
              className="crop-help-secondary-btn"
              onClick={() => setReport(null)}
            >
              <FaRedo /> New assessment
            </button>
          </section>
        )}

        <div className="crop-help-grid">
          <section className="crop-help-card">
            <div className="crop-help-card-heading">
              <FaBug />
              <div>
                <h2>Report a Crop Problem</h2>
                <p>Provide details about the affected crop.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="crop-type">Select crop</label>

              <select
                id="crop-type"
                value={crop}
                onChange={(event) => setCrop(event.target.value)}
              >
                {cropOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <fieldset className="crop-help-fieldset">
                <legend>What symptoms can you see?</legend>

                <div className="crop-help-symptoms">
                  {symptomOptions.map((symptom) => (
                    <label
                      key={symptom}
                      className={`crop-help-symptom ${
                        symptoms.includes(symptom) ? "selected" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={symptoms.includes(symptom)}
                        onChange={() => toggleSymptom(symptom)}
                      />
                      <span>{symptom}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label htmlFor="crop-description">
                Describe the problem
              </label>

              <textarea
                id="crop-description"
                rows="4"
                maxLength="1000"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Example: Yellow patches appeared on older wheat leaves five days ago..."
              />

              <p className="crop-help-character-count">
                {description.length}/1000 characters
              </p>

              {error && (
                <p className="crop-help-error" role="alert">
                  {error}
                </p>
              )}

              <div className="crop-help-form-actions">
                <button
                  type="submit"
                  className="crop-help-primary-btn"
                  disabled={saving}
                >
                  <FaSearch />
                  {saving ? "Saving Report..." : "Assess Symptoms"}
                </button>

                <button
                  type="button"
                  className="crop-help-secondary-btn"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Reset
                </button>
              </div>
            </form>
          </section>

          <aside className="crop-help-card crop-help-guidelines">
            <div className="crop-help-card-heading">
              <FaExclamationTriangle />
              <div>
                <h2>Before You Treat</h2>
                <p>Keep these points in mind.</p>
              </div>
            </div>

            <ul>
              <li>Inspect several plants, not just one leaf.</li>
              <li>
                Note when symptoms started and how quickly they spread.
              </li>
              <li>
                Check irrigation, drainage, and recent field activities.
              </li>
              <li>
                Photograph affected plants for an expert to review.
              </li>
              <li>
                Confirm the problem before using pesticides or fungicides.
              </li>
            </ul>

            <div className="crop-help-notice">
              <strong>Important</strong>
              <p>
                This tool provides general, rule-based guidance. It
                does not confirm a disease or replace advice from a
                qualified agricultural expert.
              </p>
            </div>
          </aside>
        </div>

        <section className="crop-help-card crop-help-history">
          <div className="crop-help-card-heading">
            <FaClipboardList />
            <div>
              <h2>Recent Assessments</h2>
              <p>Your saved crop reports from MongoDB.</p>
            </div>
          </div>

          {loading ? (
            <div className="crop-help-empty">
              <p>Loading your crop reports...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="crop-help-empty">
              <FaLeaf />
              <p>No assessments yet.</p>
              <span>Your saved reports will appear here.</span>
            </div>
          ) : (
            <div className="crop-help-history-list">
              {history.map((item) => (
                <article
                  key={item.id}
                  className="crop-help-history-item"
                >
                  <div>
                    <h3>
                      {item.crop} — {item.title}
                    </h3>

                    <p>
                      {item.symptoms.join(", ") ||
                        "Description provided"}
                    </p>

                    <span>{item.createdAt}</span>
                  </div>

                  <button
                    type="button"
                    className="crop-help-view-btn"
                    onClick={() => {
                      setReport(item);
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                  >
                    View
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
