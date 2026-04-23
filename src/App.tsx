import { BrowserRouter, Routes, Route } from 'react-router';
import './App.css';
import { Map, RoutesPage, Challenges, Achievements, Profile, NotFound } from './pages';
import { RootLayout } from './layouts/RootLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/" element={<Map />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/achievements" element={<Challenges />} />
          <Route path="/challenges" element={<Achievements />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
