import express from "express";
import fs from "fs/promises";

const app = express();
const PORT = 3000;

// Middleware to parse JSON body
app.use(express.json());

// File path for db
const DB_FILE = "db.json";

// Helper function to read DB
async function readDB() {
  try {
    const data = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper function to write DB
async function writeDB(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2));
}

// GET /students - Fetch all students
app.get("/students", async (req, res) => {
  const students = await readDB();
  res.json({ success: true, students });
});

// POST /students - Add a new student
app.post("/students", async (req, res) => {
  const students = await readDB();
  const { name, course, year } = req.body;

  if (!name || !course || !year) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  const newStudent = {
    id: students.length ? students[students.length - 1].id + 1 : 1,
    name,
    course,
    year
  };

  students.push(newStudent);
  await writeDB(students);

  res.status(201).json({ success: true, student: newStudent });
});

// PUT /students - Update a student
app.put("/students", async (req, res) => {
  const students = await readDB();
  const { id, name, course, year } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, message: "Student ID is required" });
  }

  const studentIndex = students.findIndex(s => s.id === id);

  if (studentIndex === -1) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  // Update fields if provided
  if (name) students[studentIndex].name = name;
  if (course) students[studentIndex].course = course;
  if (year) students[studentIndex].year = year;

  await writeDB(students);
  res.json({ success: true, student: students[studentIndex] });
});

// DELETE /students/:id - Delete a student
app.delete("/students/:id", async (req, res) => {
  const students = await readDB();
  const id = parseInt(req.params.id);

  const studentIndex = students.findIndex(s => s.id === id);

  if (studentIndex === -1) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  const removedStudent = students.splice(studentIndex, 1)[0];
  await writeDB(students);

  res.json({ success: true, student: removedStudent });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
