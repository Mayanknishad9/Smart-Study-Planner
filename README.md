A comprehensive digital study planner that helps students organize academic tasks, track progress, and manage deadlines effectively. Built with HTML, CSS, and JavaScript with local storage for offline functionality.

✨ Features
🎯 Task Management
Create & Organize Tasks: Add tasks with titles, descriptions, categories, priorities, and deadlines

Smart Categorization: Organize tasks as Assignments, Exams, Projects, Reading, or Other

Priority Levels: High, Medium, and Low priority tagging

Completion Tracking: Mark tasks as complete/incomplete with visual indicators

📊 Progress Visualization
Real-time Statistics: Track total, completed, and pending tasks

Progress Bars: Visual progress indicators for overall and weekly completion

Performance Metrics: Weekly progress tracking and analytics

📅 Calendar & Scheduling
Weekly Calendar View: Visualize tasks across a 7-day calendar

Deadline Management: Color-coded deadlines with urgency indicators

Navigation: Easy week-by-week calendar navigation

🔔 Smart Reminders
Automatic Notifications: Reminders for tasks due today or tomorrow

Periodic Alerts: Regular reminders during study hours (9 AM - 9 PM)

Overdue Tracking: Visual indicators for past-due tasks

💾 Local Storage
Offline Functionality: Works completely without internet connection

Data Persistence: All data saved locally in browser storage

Privacy Focused: Your data never leaves your device

🚀 Quick Start
Prerequisites
A modern web browser (Chrome, Firefox, Safari, Edge)

No additional software or dependencies required

Installation
Clone the repository

bash
git clone https://github.com/yourusername/study-planner-pro.git
Navigate to the project directory

bash
cd study-planner-pro
Open the application

Simply open index.html in your web browser

Or use a local server:

bash
# Using Python
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server
Start planning!

The application is ready to use immediately

All data is automatically saved to your browser's local storage

📁 File Structure
text
study-planner-pro/
│
├── index.html          # Main application file
├── styles.css          # All styling and responsive design
├── script.js           # Application logic and functionality
└── README.md          # This file
🎨 Usage Guide
Adding Tasks
Fill out the "Add New Task" form in the sidebar

Provide a title, description, category, priority, and deadline

Click "Add Task" to save

Managing Tasks
Complete Tasks: Click the "Complete" button on any task

Delete Tasks: Use the "Delete" button to remove tasks

Filter Tasks: Use the dropdown filters to view specific categories or priorities

Calendar Navigation
Use the arrow buttons (← →) to navigate between weeks

View tasks scheduled for each day in the calendar

Today's date is highlighted for easy reference

Progress Tracking
Monitor your completion rate with the progress bars

Check weekly performance metrics

Use statistics to identify areas for improvement

🛠️ Technical Details
Built With
HTML5: Semantic structure and accessibility

CSS3: Modern styling with CSS Grid and Flexbox

JavaScript ES6+: Vanilla JavaScript with class-based architecture

Local Storage API: Client-side data persistence

Browser Compatibility
✅ Chrome 60+

✅ Firefox 55+

✅ Safari 12+

✅ Edge 79+

Data Storage
All application data is stored locally using the browser's Local Storage API. This means:

Your data persists between browser sessions

No server or internet connection required

Data is private and never transmitted

Clear browser data will reset the application

🔧 Customization
Styling
Modify the CSS variables in styles.css to customize the appearance:

css
:root {
    --primary: #4361ee;    /* Main brand color */
    --secondary: #3a0ca3;  /* Secondary color */
    --accent: #4cc9f0;     /* Accent color */
    /* ... more variables */
}
Adding Categories
Update the category options in both index.html and script.js:

javascript
// In script.js - update the formatCategory method if adding new categories
