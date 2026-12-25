import React, { useState, useEffect } from "react";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview.js";
import { useNavigate, useParams } from "react-router";

const NAV_ITEMS = [
  {
    id: "technical",
    label: "Technical Questions",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: "behavioral",
    label: "Behavioral Questions",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: "roadmap",
    label: "Road Map",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="3 11 22 2 13 21 11 13 3 11" />
      </svg>
    ),
  },
];

// Question Card
const QuestionCard = ({ item, index }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="q-card">
      <div className="q-card__header" onClick={() => setOpen((prev) => !prev)}>
        <span className="q-card__index">Q{index + 1}</span>

        <p className="q-card__question">
          {item?.question || "Question unavailable"}
        </p>

        <span
          className={`q-card__chevron ${open ? "q-card__chevron--open" : ""}`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>

      {open && (
        <div className="q-card__body">
          <div className="q-card__section">
            <span className="q-card__tag q-card__tag--intention">
              Intention
            </span>
            <p>{item?.intention || "No intention provided."}</p>
          </div>

          <div className="q-card__section">
            <span className="q-card__tag q-card__tag--answer">
              Model Answer
            </span>
            <p>{item?.answer || "No model answer provided."}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// Roadmap Day
const RoadMapDay = ({ day }) => {
  const tasks = Array.isArray(day?.tasks) ? day.tasks : [];

  return (
    <div className="roadmap-day">
      <div className="roadmap-day__header">
        <span className="roadmap-day__badge">Day {day?.day ?? "-"}</span>

        <h3 className="roadmap-day__focus">{day?.focus || "Preparation"}</h3>
      </div>

      <ul className="roadmap-day__tasks">
        {tasks.map((task, i) => (
          <li key={i}>
            <span className="roadmap-day__bullet" />
            {task}
          </li>
        ))}
      </ul>
    </div>
  );
};

// Main Component
const Interview = () => {
  const [activeNav, setActiveNav] = useState("technical");

  const { report, getReportById, loading, getResumePdf } = useInterview();

  const { interviewId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId]);

  // Loading state
  if (loading) {
    return (
      <main className="loading-screen">
        <h1>Loading your interview plan...</h1>
      </main>
    );
  }

  // Missing report
  if (!report) {
    return (
      <main className="loading-screen">
        <h1>Interview report not found.</h1>
        <button className="button primary-button" onClick={() => navigate("/")}>
          Go Back
        </button>
      </main>
    );
  }

  // Safe array handling
  const technicalQuestions = Array.isArray(report.technicalQuestions)
    ? report.technicalQuestions
    : [];

  const behavioralQuestions = Array.isArray(report.behavioralQuestions)
    ? report.behavioralQuestions
    : [];

  const preparationPlan = Array.isArray(report.preparationPlan)
    ? report.preparationPlan
    : [];

  const skillGaps = Array.isArray(report.skillGaps) ? report.skillGaps : [];

  const matchScore = Number(report.matchScore) || 0;

  const scoreColor =
    matchScore >= 80
      ? "score--high"
      : matchScore >= 60
        ? "score--mid"
        : "score--low";

  return (
    <div className="interview-page">
      <div className="interview-layout">
        {/* Left Navigation */}
        <nav className="interview-nav">
          <div className="nav-content">
            <p className="interview-nav__label">Sections</p>

            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`interview-nav__item ${
                  activeNav === item.id ? "interview-nav__item--active" : ""
                }`}
                onClick={() => setActiveNav(item.id)}
              >
                <span className="interview-nav__icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => getResumePdf(interviewId)}
            className="button primary-button"
          >
            Download Resume
          </button>
        </nav>

        <div className="interview-divider" />

        {/* Center Content */}
        <main className="interview-content">
          {activeNav === "technical" && (
            <section>
              <div className="content-header">
                <h2>Technical Questions</h2>
                <span className="content-header__count">
                  {technicalQuestions.length} questions
                </span>
              </div>

              <div className="q-list">
                {technicalQuestions.length > 0 ? (
                  technicalQuestions.map((q, i) => (
                    <QuestionCard key={q._id || i} item={q} index={i} />
                  ))
                ) : (
                  <p>No technical questions available.</p>
                )}
              </div>
            </section>
          )}

          {activeNav === "behavioral" && (
            <section>
              <div className="content-header">
                <h2>Behavioral Questions</h2>
                <span className="content-header__count">
                  {behavioralQuestions.length} questions
                </span>
              </div>

              <div className="q-list">
                {behavioralQuestions.length > 0 ? (
                  behavioralQuestions.map((q, i) => (
                    <QuestionCard key={q._id || i} item={q} index={i} />
                  ))
                ) : (
                  <p>No behavioral questions available.</p>
                )}
              </div>
            </section>
          )}

          {activeNav === "roadmap" && (
            <section>
              <div className="content-header">
                <h2>Preparation Road Map</h2>
                <span className="content-header__count">
                  {preparationPlan.length}-day plan
                </span>
              </div>

              <div className="roadmap-list">
                {preparationPlan.length > 0 ? (
                  preparationPlan.map((day, i) => (
                    <RoadMapDay key={day.day ?? i} day={day} />
                  ))
                ) : (
                  <p>No preparation roadmap available.</p>
                )}
              </div>
            </section>
          )}
        </main>

        <div className="interview-divider" />

        {/* Right Sidebar */}
        <aside className="interview-sidebar">
          {/* Match Score */}
          <div className="match-score">
            <p className="match-score__label">Match Score</p>

            <div className={`match-score__ring ${scoreColor}`}>
              <span className="match-score__value">{matchScore}</span>
              <span className="match-score__pct">%</span>
            </div>

            <p className="match-score__sub">
              {matchScore >= 80
                ? "Strong match for this role"
                : matchScore >= 60
                  ? "Good potential for this role"
                  : "Improvement opportunities identified"}
            </p>
          </div>

          <div className="sidebar-divider" />

          {/* Skill Gaps */}
          <div className="skill-gaps">
            <p className="skill-gaps__label">Skill Gaps</p>

            <div className="skill-gaps__list">
              {skillGaps.length > 0 ? (
                skillGaps.map((gap, i) => (
                  <span
                    key={gap.skill || i}
                    className={`skill-tag skill-tag--${
                      gap.severity || "medium"
                    }`}
                  >
                    {gap.skill || "Unknown skill"}
                  </span>
                ))
              ) : (
                <p>No skill gaps available.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Interview;
