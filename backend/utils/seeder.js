require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Admin = require("../models/Admin");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");
const Room = require("../models/Room");
const Batch = require("../models/Batch");
const Constraint = require("../models/Constraint");

const seed = async () => {
  await connectDB();
  console.log("🌱 Starting seed...");

  // ── Admin ──────────────────────────────────────────────────────────────────
  const existingAdmin = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
  if (!existingAdmin) {
    await Admin.create({
      name: process.env.ADMIN_NAME || "System Administrator",
      email: process.env.ADMIN_EMAIL || "admin@university.com",
      password: process.env.ADMIN_PASSWORD || "Admin@1234",
    });
    console.log("✅ Admin account created");
  } else {
    console.log("ℹ️  Admin already exists, skipping");
  }

  // ── Default Constraints ────────────────────────────────────────────────────
  const constraintCount = await Constraint.countDocuments();
  if (constraintCount === 0) {
    await Constraint.insertMany([
      {
        name: "No Teacher Overlap",
        type: "hard",
        category: "teacher_overlap",
        penaltyScore: 100,
        description:
          "A teacher cannot be assigned to two classes at the same time",
      },
      {
        name: "No Room Overlap",
        type: "hard",
        category: "room_overlap",
        penaltyScore: 100,
        description: "A room cannot be used by two classes at the same time",
      },
      {
        name: "No Batch Overlap",
        type: "hard",
        category: "batch_overlap",
        penaltyScore: 100,
        description: "A batch cannot have two classes at the same time",
      },
      {
        name: "Room Capacity Check",
        type: "hard",
        category: "capacity_check",
        penaltyScore: 80,
        description: "Room capacity must be >= batch student count",
      },
      {
        name: "Max 5 Classes Per Day",
        type: "soft",
        category: "max_daily_classes",
        penaltyScore: 15,
        value: 5,
        description:
          "A batch should not have more than 5 classes in a single day",
      },
      {
        name: "Minimize Schedule Gaps",
        type: "soft",
        category: "gap_minimization",
        penaltyScore: 5,
        description: "Minimize free gaps between classes for a batch",
      },
      {
        name: "Balance Teacher Workload",
        type: "soft",
        category: "workload_balance",
        penaltyScore: 10,
        description: "Distribute teaching hours evenly among teachers",
      },
    ]);
    console.log("✅ Default constraints created");
  }

  // ── Sample Teachers ────────────────────────────────────────────────────────
  const teacherCount = await Teacher.countDocuments();
  if (teacherCount === 0) {
    const teachers = await Teacher.insertMany([
      {
        name: "Dr. Rahman Ahmed",
        email: "rahman@university.edu",
        shortName: "RA",
        department: "CSE",
        designation: "Professor",
        maxWeeklyHours: 20,
      },
      {
        name: "Prof. Nadia Islam",
        email: "nadia@university.edu",
        shortName: "NI",
        department: "CSE",
        designation: "Associate Professor",
        maxWeeklyHours: 18,
      },
      {
        name: "Dr. Karim Hassan",
        email: "karim@university.edu",
        shortName: "KH",
        department: "CSE",
        designation: "Assistant Professor",
        maxWeeklyHours: 20,
      },
      {
        name: "Ms. Fatima Begum",
        email: "fatima@university.edu",
        shortName: "FB",
        department: "CSE",
        designation: "Lecturer",
        maxWeeklyHours: 22,
      },
    ]);
    console.log(`✅ ${teachers.length} sample teachers created`);
  }

  // ── Sample Rooms ───────────────────────────────────────────────────────────
  const roomCount = await Room.countDocuments();
  if (roomCount === 0) {
    await Room.insertMany([
      {
        name: "Room 101",
        roomNumber: "R101",
        building: "Academic Block A",
        floor: 1,
        capacity: 60,
        roomType: "Classroom",
        facilities: ["Projector", "Whiteboard", "AC"],
      },
      {
        name: "Room 102",
        roomNumber: "R102",
        building: "Academic Block A",
        floor: 1,
        capacity: 60,
        roomType: "Classroom",
        facilities: ["Projector", "Whiteboard"],
      },
      {
        name: "Room 201",
        roomNumber: "R201",
        building: "Academic Block A",
        floor: 2,
        capacity: 40,
        roomType: "Seminar",
        facilities: ["Projector", "Whiteboard", "AC"],
      },
      {
        name: "Computer Lab 1",
        roomNumber: "CL01",
        building: "Lab Building",
        floor: 0,
        capacity: 30,
        roomType: "Lab",
        facilities: ["Computer", "Projector", "Internet", "AC"],
      },
      {
        name: "Computer Lab 2",
        roomNumber: "CL02",
        building: "Lab Building",
        floor: 0,
        capacity: 30,
        roomType: "Lab",
        facilities: ["Computer", "Projector", "Internet"],
      },
    ]);
    console.log("✅ 5 sample rooms created");
  }

  // ── Sample Courses ─────────────────────────────────────────────────────────
  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany([
      {
        name: "Data Structures",
        code: "CSE201",
        department: "CSE",
        creditHours: 3,
        classesPerWeek: 3,
        classDurationMinutes: 60,
        courseType: "Theory",
        semester: 3,
      },
      {
        name: "Algorithms",
        code: "CSE301",
        department: "CSE",
        creditHours: 3,
        classesPerWeek: 3,
        classDurationMinutes: 60,
        courseType: "Theory",
        semester: 5,
      },
      {
        name: "Database Systems",
        code: "CSE401",
        department: "CSE",
        creditHours: 3,
        classesPerWeek: 2,
        classDurationMinutes: 90,
        courseType: "Theory",
        semester: 5,
      },
      {
        name: "Web Programming Lab",
        code: "CSE402L",
        department: "CSE",
        creditHours: 1,
        classesPerWeek: 1,
        classDurationMinutes: 120,
        courseType: "Lab",
        requiresLab: true,
        semester: 5,
      },
      {
        name: "Operating Systems",
        code: "CSE501",
        department: "CSE",
        creditHours: 3,
        classesPerWeek: 3,
        classDurationMinutes: 60,
        courseType: "Theory",
        semester: 7,
      },
    ]);
    console.log("✅ 5 sample courses created");
  }

  console.log("\n🎉 Seed complete! You can now log in with:");
  console.log(`   Email: ${process.env.ADMIN_EMAIL || "admin@university.com"}`);
  console.log(`   Password: ${process.env.ADMIN_PASSWORD || "Admin@1234"}`);
  console.log(
    "\n⚠️  Remember to create Batches and assign Courses to them before generating a schedule!\n",
  );

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
