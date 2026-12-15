import test from "node:test";
import assert from "node:assert/strict";
import { executeTerminalCommand, formatPuneLocalTime } from "./terminalEngine.js";
import { answerPortfolioFaq } from "./portfolioFaq.js";

const SAMPLE_CONTEXT = {
  profile: {
    fullName: "Onkar Ravindra Birangal",
    professionalTitle: "Full-Stack Developer | MERN Stack Developer | Python & Django Developer",
    location: "Pune, Maharashtra, India",
    email: "onkarbirangal564@gmail.com",
    phone: "+91 9307513281",
    githubUrl: "https://github.com/Onkarbirangal",
    linkedinUrl: "https://www.linkedin.com/in/onkar-birangal-69173a31a/",
    heroDescription: "I build modern, responsive, scalable web applications using React, Node.js, Express.js, MongoDB, Python, and Django.",
  },
  skills: [
    { name: "Python" },
    { name: "Django" },
    { name: "FastAPI" },
    { name: "React.js" },
    { name: "Node.js" },
    { name: "MongoDB" },
  ],
  projects: [
    {
      name: "EduSphere LMS Pro",
      category: "Full-Stack",
      technologies: ["Python", "Django", "PostgreSQL"],
      liveUrl: "https://edusphere.example.com",
    },
  ],
  education: [
    { degree: "MCA First Year", institution: "SPPU", period: "2025 - Present", score: "" },
    { degree: "BBA (CA)", institution: "SPPU", period: "2022 - 2025", score: "8.05 CGPA" },
  ],
};

test("V6 terminalEngine runs supported commands cleanly and formats Pune IST time", () => {
  const help = executeTerminalCommand("help", SAMPLE_CONTEXT);
  assert.equal(help.clear, false);
  assert.ok(help.lines.some((line) => line.includes("whoami")));

  const whoami = executeTerminalCommand("whoami", SAMPLE_CONTEXT);
  assert.ok(whoami.lines.join("\n").includes("Onkar Ravindra Birangal"));
  assert.ok(whoami.lines.join("\n").includes("Pune, Maharashtra, India"));

  const skills = executeTerminalCommand("skills", SAMPLE_CONTEXT);
  assert.ok(skills.lines.join("\n").includes("Python"));
  assert.ok(skills.lines.join("\n").includes("MongoDB"));

  const projects = executeTerminalCommand("projects", SAMPLE_CONTEXT);
  assert.ok(projects.lines.join("\n").includes("EduSphere LMS Pro"));

  const contact = executeTerminalCommand("contact", SAMPLE_CONTEXT);
  assert.ok(contact.lines.join("\n").includes("onkarbirangal564@gmail.com"));

  const cleared = executeTerminalCommand("clear", SAMPLE_CONTEXT);
  assert.equal(cleared.clear, true);
  assert.equal(cleared.lines.length, 0);

  const unknown = executeTerminalCommand("foobar", SAMPLE_CONTEXT);
  assert.ok(unknown.lines[0].includes("Command not found"));

  const ist = formatPuneLocalTime(new Date("2026-12-15T10:00:00Z"));
  assert.ok(ist.includes("IST"));
});

test("V6 answerPortfolioFaq answers verified portfolio topics honestly without fabricated claims", () => {
  const about = answerPortfolioFaq("Tell me about Onkar.", SAMPLE_CONTEXT);
  assert.ok(about.includes("Onkar Ravindra Birangal"));
  assert.ok(about.includes("Pune, Maharashtra, India"));

  const projects = answerPortfolioFaq("Show Onkar's projects.", SAMPLE_CONTEXT);
  assert.ok(projects.includes("EduSphere LMS Pro"));

  const tech = answerPortfolioFaq("What technologies does Onkar use?", SAMPLE_CONTEXT);
  assert.ok(tech.includes("Python") && tech.includes("React.js"));

  const contact = answerPortfolioFaq("How can I contact Onkar?", SAMPLE_CONTEXT);
  assert.ok(contact.includes("onkarbirangal564@gmail.com"));
  assert.ok(contact.includes("+91 9307513281"));

  const github = answerPortfolioFaq("Show GitHub profile.", SAMPLE_CONTEXT);
  assert.ok(github.includes("https://github.com/Onkarbirangal"));

  const fallback = answerPortfolioFaq("What is the weather on Mars?", SAMPLE_CONTEXT);
  assert.ok(fallback.includes("Local Portfolio FAQ"));
});
