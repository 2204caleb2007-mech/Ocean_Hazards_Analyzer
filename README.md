# Ocean Hazards Analyzer (SDG 14)

![Ocean Hazards Analyzer](src/pages/Logos/SIMPLE.png)

## Overview
**Ocean Hazards Analyzer** is a cutting-edge platform dedicated to protecting coastal communities through advanced data analytics and real-time monitoring. By leveraging artificial intelligence and social media intelligence, the platform detects, analyzes, and predicts ocean hazards like rip currents, algal blooms, and tsunamis before they impact lives and livelihoods.

This project was built by **Team Simple**.

## Key Features
- **Real-time Hazard Detection**: Automatically extracts and analyzes reports from social media platforms.
- **Trend Analysis & Predictions**: Identifies patterns in historical data to predict future risks.
- **Custom Alert System**: Personalized notifications based on location, hazard type, and severity.
- **India Interactive Map**: Comprehensive geospatial visualization using ESRI ArcGIS.
- **Educational Module**: Quizzes and resources to improve coastal safety awareness.

## Tech Stack
### Frontend
- **Framework**: React.js with TypeScript
- **Styling**: Tailwind CSS
- **Animations**: GSAP & Framer Motion
- **Maps**: ESRI ArcGIS Maps SDK for JavaScript
- **State Management**: React Context API
- **Routing**: React Router DOM

### Backend
- **Framework**: Fast API (Python)
- **Database**: PostgreSQL / SQLite (Development)
- **ORM**: SQLAlchemy
- **Authentication**: JWT & Google OAuth

## Installation & Setup

### Prerequisites
- Node.js (v16+)
- Python (3.9+)
- npm or yarn

### Frontend Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/2204caleb2007-mech/Ocean_Hazards_Analyzer.git
   cd Ocean_Hazards_Analyzer
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/scripts/activate  # Windows: venv\Scripts\activate
   ```
3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the backend server:
   ```bash
   python main.py
   ```

## GitHub Integration
Follow these steps to push your changes to the repository:

1. **Initialize Git** (if not already done):
   ```bash
   git init
   ```
2. **Add Remote**:
   ```bash
   git remote add origin https://github.com/2204caleb2007-mech/Ocean_Hazards_Analyzer.git
   ```
3. **Stage Changes**:
   ```bash
   git add .
   ```
4. **Commit Changes**:
   ```bash
   git commit -m "feat: add README and update UI components"
   ```
5. **Push to Main**:
   ```bash
   git branch -M main
   git push -u origin main
   ```

---
**Developed by Team Simple**
