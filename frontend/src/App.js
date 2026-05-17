import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { NavBar } from "./components/NavBar";
import { Home } from "./pages/Home";
import { CourseDetails } from "./pages/CourseDetails";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { MyLearning } from "./pages/MyLearning";
import { LessonViewer } from "./pages/LessonViewer";
import { InstructorDashboard } from "./pages/instructor/InstructorDashboard";
import { CreateCourse } from "./pages/instructor/CreateCourse";
import { CourseBuilder } from "./pages/instructor/CourseBuilder";

function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses/:id" element={<CourseDetails />} />
        <Route path="/lessons/:id" element={<LessonViewer />} />
        <Route path="/my-learning" element={<MyLearning />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
        <Route path="/instructor/courses/new" element={<CreateCourse />} />
        <Route path="/instructor/courses/:id/builder" element={<CourseBuilder />} />

        <Route path="*" element={<div className="container page">Not found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
