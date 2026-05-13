# 🚀 Quick Start Guide - Fatigue Risk Narrative Summarizer

## ✅ Both Servers Are Running!

Your application is now live and ready to use:

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 📝 How to Use the Application

### Step 1: Register an Account
1. Go to http://localhost:3000
2. Click "Get Started" or "Register"
3. Fill in your name, email, and password
4. Click "Create Account"

### Step 2: Login
1. Go to http://localhost:3000/login
2. Enter your email and password
3. Click "Login"

### Step 3: Upload a Report
1. After login, you'll be on the Dashboard
2. Click "Upload Report" in the sidebar
3. Either:
   - Drag & drop a PDF, DOCX, or TXT file
   - OR paste text manually in the text box

### Step 4: Generate Summary
1. Click "Generate Summary" in the sidebar
2. Select summary length: Short, Medium, or Long
3. Click "Generate Summary" button
4. View the results:
   - Summary
   - Causes
   - Precautions

### Step 5: Check Risk Level
1. Click "Risk Level" in the sidebar
2. Click "Analyze Risk"
3. View your animated risk indicator:
   - 🟢 Green: Low Risk (0-30)
   - 🟡 Yellow: Moderate Risk (31-70)
   - 🔴 Red: High Risk (71-100)

### Step 6: View History
1. Click "History" in the sidebar
2. See all your previous reports
3. Delete reports you no longer need

## 🎨 Features to Explore

- **Animated Home Page**: Visit http://localhost:3000 to see the hero section with floating particles
- **About Page**: Learn more at http://localhost:3000/about
- **Responsive Design**: Try resizing your browser or viewing on mobile
- **Smooth Animations**: Notice the transitions between pages and sections
- **Toast Notifications**: Watch for success/error messages

## 🛠️ If You Need to Restart

### Stop the Servers
Press `Ctrl+C` in both terminal windows

### Start Backend
```bash
cd c:\Users\priya\Desktop\main_project\backend
.\venv\Scripts\python app.py
```

### Start Frontend
```bash
cd c:\Users\priya\Desktop\main_project\frontend
npm run dev
```

## 📂 Sample Test Data

To test the risk analysis, try pasting this text:

**Low Risk Example:**
```
The worker reported mild tiredness after a long shift. Occasional fatigue was noted but manageable with proper rest.
```

**Moderate Risk Example:**
```
Employee experienced significant fatigue and drowsiness during night shift. Sleep deprivation and stress from overwork contributed to decreased alertness and concentration problems.
```

**High Risk Example:**
```
Critical fatigue levels detected. Severe exhaustion and danger of collapse reported. Emergency intervention required due to extreme sleep deprivation and impaired cognitive function.
```

## 🎯 Next Steps

1. Test all features
2. Try uploading different file types
3. Generate summaries with different lengths
4. Check how risk levels change based on content
5. Explore the responsive design on mobile

## 💡 Tips

- The sidebar is collapsible on desktop
- Mobile view has a hamburger menu
- All animations are powered by Framer Motion
- Your data is stored locally in the backend
- JWT tokens expire after 1 hour

---

**Enjoy exploring your Fatigue Risk Narrative Summarizer! 🎉**
