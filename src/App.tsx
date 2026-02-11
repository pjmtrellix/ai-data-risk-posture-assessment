import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { RegistrationPage } from './pages/RegistrationPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { ResultsPage } from './pages/ResultsPage';
import { AboutPage } from './pages/AboutPage';
import { MotionConfig } from 'framer-motion';

function App() {
	return (
		<MotionConfig reducedMotion="user">
			<Router>
				<div className="App">
					<Routes>
						<Route path="/" element={<LandingPage />} />
						<Route path="/register" element={<RegistrationPage />} />
						<Route path="/assessment" element={<AssessmentPage />} />
						<Route path="/results" element={<ResultsPage />} />
						<Route path="/about" element={<AboutPage />} />
						<Route path="*" element={<LandingPage />} />
					</Routes>
				</div>
			</Router>
		</MotionConfig>
	);
}

export default App;
