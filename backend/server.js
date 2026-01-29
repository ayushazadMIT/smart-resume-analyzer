const express = require("express");
const fileUpload = require("express-fileupload");
const pdfParse = require("pdf-parse");
const cors = require("cors");
const textract = require("textract");

const app = express();

/* ================== MIDDLEWARE ================== */
app.use(cors());
app.use(express.json());

app.use(
  fileUpload({
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    abortOnLimit: true,
  })
);

/* ================== JOB ROLE SKILLS ================== */
const jobRoles = {
  "Software Developer": ["JavaScript", "React", "Node.js", "CSS", "HTML", "Git"],
  "Frontend Developer": ["HTML", "CSS", "JavaScript", "React"],
  "Backend Developer": ["Node.js", "Express", "MongoDB", "SQL"],
  "Full Stack Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "MongoDB"],
  "Data Analyst": ["Python", "SQL", "Excel", "Tableau", "Statistics"],
  "Data Scientist": ["Python", "ML", "Statistics"],
  "ML Engineer": ["Python", "Machine Learning", "TensorFlow"],
  "DevOps Engineer": ["Docker", "AWS", "CI/CD"],
  "UI/UX Designer": ["Figma", "UX", "Wireframe"],
  "HR": ["Recruitment", "Communication"],
  "Product manager": ["Planning", "Roadmap"],
  "cybersecurity": ["Security", "Networking"],
  "network Engineer": ["Networking", "TCP/IP"]
};

const softSkills = ["leadership","teamwork","communication","problem-solving","creativity"];

/* ================== TEXT EXTRACTION ================== */
function extractText(file) {
  return new Promise((resolve, reject) => {
    try {
      if (!file || !file.data) return reject("No file data found");

      if (file.name.endsWith(".pdf")) {
        pdfParse(file.data)
          .then((data) => resolve(data.text))
          .catch((err) => reject("PDF parse error: " + err.message));
      } else if (file.name.endsWith(".docx") || file.name.endsWith(".txt")) {
        textract.fromBufferWithName(file.name, file.data, (err, text) => {
          if (err) reject("Doc parse error: " + err.message);
          else resolve(text);
        });
      } else {
        reject("Unsupported file format. Only PDF, DOCX, TXT allowed.");
      }
    } catch (err) {
      reject("File extraction error: " + err.message);
    }
  });
}

/* ================== API ROUTE ================== */
app.post("/upload", async (req, res) => {
  try {
    if (!req.files || !req.files.resume || !req.body.role) {
      return res.status(400).json({ message: "File and role are required" });
    }

    const resumeFile = req.files.resume;
    const role = req.body.role;

    const text = await extractText(resumeFile);
    const lowerText = text.toLowerCase();

    const requiredSkills = jobRoles[role] || [];
    const matchedSkills = requiredSkills.filter(skill => lowerText.includes(skill.toLowerCase()));

    const skillMatchPercent = requiredSkills.length === 0
      ? 0
      : Math.round((matchedSkills.length / requiredSkills.length) * 100);

    const detectedSoftSkills = softSkills.filter(skill => lowerText.includes(skill));

    const atsScore = skillMatchPercent >= 50 ? "Good" : "Needs Improvement";

    res.json({
      extractedText: text.substring(0, 500) + "...", // optional preview
      matchedSkills,
      totalSkills: requiredSkills.length,
      skillMatchPercent,
      detectedSoftSkills,
      atsScore,
    });

  } catch (err) {
    console.error("SERVER ERROR:", err);
    res.status(500).json({ message: err.toString() });
  }
});

/* ================== SERVER ================== */
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
