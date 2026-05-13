# Fatigue Risk Narrative Summarizer

A modern, responsive, and animated web application for analyzing fatigue reports and generating meaningful summaries with risk insights.

## 🚀 Features

- **Smart Summarization**: AI-powered analysis of fatigue reports with customizable summary lengths
- **Risk Detection**: Automatic risk level assessment based on keyword analysis
- **Precautionary Insights**: Actionable recommendations to mitigate fatigue-related risks
- **Historical Tracking**: Track and analyze fatigue patterns over time
- **Modern UI/UX**: Smooth animations, glassmorphism effects, and responsive design

## 🛠️ Tech Stack

### Frontend
- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion** (Animations)
- **Lucide React** (Icons)
- **Axios** (HTTP Client)
- **React Hot Toast** (Notifications)

### Backend
- **Python Flask**
- **Flask-JWT-Extended** (Authentication)
- **Flask-CORS** (Cross-Origin Resource Sharing)
- **PyPDF2** (PDF Parsing)
- **python-docx** (DOCX Parsing)

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- pip (Python package manager)

## 🔧 Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:
```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Start the Flask server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file (already created):
```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 🎯 Usage

1. **Register**: Create a new account with your name, email, and password
2. **Login**: Access your dashboard with your credentials
3. **Upload Report**: 
   - Drag & drop a file (PDF, DOCX, or TXT)
   - OR enter text manually
4. **Generate Summary**: Choose summary length (Short/Medium/Long) and generate
5. **View Results**: See summary, causes, and precautions
6. **Check Risk Level**: View animated risk indicator (Low/Moderate/High)
7. **History**: Access all your previous reports

## 📁 Project Structure

```
main_project/
├── frontend/                 # Next.js frontend
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── about/
│   │   ├── dashboard/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Sidebar.tsx
│   │   └── dashboard/
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── lib/
│   │   └── api.ts
│   └── .env.local
│
└── backend/                  # Flask backend
    ├── routes/
    │   ├── auth.py
    │   ├── upload.py
    │   ├── summary.py
    │   └── history.py
    ├── utils/
    │   ├── file_parser.py
    │   └── risk_analyzer.py
    ├── models/
    ├── app.py
    ├── config.py
    └── requirements.txt
```

## 🎨 UI/UX Features

- **Smooth Page Transitions**: Powered by Framer Motion
- **Glassmorphism Effects**: Modern translucent cards
- **Animated Hero Section**: Gradient waves and floating particles
- **Micro-interactions**: Hover effects, loading animations, and click feedback
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Toast Notifications**: Success and error messages
- **Floating Labels**: Animated input field labels
- **Collapsible Sidebar**: Smooth width transitions

## 🔐 Authentication

- JWT-based authentication
- Password hashing with Werkzeug
- Protected dashboard routes
- Automatic token refresh

## 📊 Risk Analysis

The system uses keyword-based risk scoring:
- **High Risk** (71-100): Keywords like "severe", "critical", "danger"
- **Moderate Risk** (31-70): Keywords like "tired", "fatigue", "stress"
- **Low Risk** (0-30): Keywords like "mild", "occasional", "minor"

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/verify` - Verify JWT token

### Upload
- `POST /api/upload` - Upload and parse file

### Summary
- `POST /api/summary/generate` - Generate summary and risk analysis

### History
- `GET /api/history` - Get all user reports
- `GET /api/history/<id>` - Get specific report
- `DELETE /api/history/<id>` - Delete report

## 🎯 Future Enhancements

- [ ] Dark mode toggle
- [ ] PDF download functionality
- [ ] Advanced ML-based summarization
- [ ] Email notifications
- [ ] Multi-language support
- [ ] Real-time collaboration
- [ ] Dashboard analytics charts

## 🐛 Troubleshooting

**Backend won't start:**
- Ensure Python 3.8+ is installed
- Check if virtual environment is activated
- Verify all dependencies are installed: `pip install -r requirements.txt`

**Frontend won't start:**
- Ensure Node.js 18+ is installed
- Clear `.next` cache: `rm -rf .next`
- Reinstall dependencies: `npm install`

**API connection issues:**
- Verify backend is running on port 5000
- Check `.env.local` has correct API URL
- Ensure CORS is enabled in Flask app

## 📝 License

This project is created for educational and demonstration purposes.

## 👥 Support

For issues or questions, please check the troubleshooting section or review the code documentation.

---

**Built with ❤️ using Next.js and Flask**
