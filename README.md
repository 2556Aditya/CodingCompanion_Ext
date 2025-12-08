📘 Coding Companion

Coding Companion is a productivity tool designed to help students track, review, and analyze their coding progress on LeetCode.
It consists of:
	•	A browser extension that fetches a user’s LeetCode submissions in real time
	•	A Firebase-backed data pipeline for syncing and storing submissions
	•	An Android application where students can review, filter, and understand their past solutions

⸻

🔧 1. Browser Extension (Usage & Workflow)

The Coding Companion Chrome extension is responsible for capturing a student’s LeetCode submissions as they solve coding problems.

How it works
	1.	Monitors LeetCode Submission Activity
The extension listens for submission events whenever the user clicks “Submit” on LeetCode.
	2.	Extracts Submission Details
It collects relevant metadata such as:
	•	Problem name
	•	Submission status (Accepted, Wrong Answer, etc.)
	•	Runtime / memory
	•	Code language
	•	Submission timestamp
	3.	Processes the Data through Background Scripts
The extension uses:
	•	manifest.json
	•	content.js for scraping or page-level interactions
	•	background.js for handling submission events and communication
	4.	Sends Data to Firebase
Once a submission is captured, the extension transfers it to the project’s Firebase backend using secure API calls.
	5.	Syncs with the Android App
The stored submission is then available instantly inside the Android application.

Why the extension exists

LeetCode does not provide a simple built-in way for students to analyze or browse their submission history in a structured, mobile-friendly format.

This extension solves that problem by acting as a bridge:

LeetCode ➝ Extension ➝ Firebase ➝ Android App

⸻

📱 2. Android Application (Student Review App)

The Android app is where students actually interact with their submission history.

Key Features
	•	Real-Time Sync
Submissions captured by the extension appear in the app automatically through Firebase.
	•	Submission History Viewer
Students can browse all their LeetCode submissions in a clean UI.
	•	Problem-wise Grouping
The app organizes submissions by problem, making it easy to see multiple attempts.
	•	Filter & Sorting
Users can filter by:
	•	Accepted / Wrong Answer
	•	Languages
	•	Date
	•	Problem tags (optional, depending on future updates)
	•	Detailed Submission View
Each submission displays:
	•	The submitted code
	•	The verdict
	•	Runtime & memory
	•	Timestamp
	•	Optional notes for self-review
	•	Study Companion
The app helps students identify:
	•	Weak areas
	•	Patterns in mistakes
	•	Improvement over time

Built With
	•	Android Studio
	•	Kotlin / Java (based on your build)
	•	Firebase Firestore / Realtime Database
	•	Firebase Authentication 

⸻

🚀 Future Enhancements
	•	Analytics dashboard for problem-solving patterns
	•	Daily/weekly progress reports
	•	Difficulty-wise performance insights
	•	Cross-device sync with login
	•	Light/dark mode UI
  
