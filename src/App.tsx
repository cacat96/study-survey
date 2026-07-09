import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import StudentInfo from "@/pages/StudentInfo";
import Survey from "@/pages/Survey";
import Complete from "@/pages/Complete";
import PersonalResult from "@/pages/PersonalResult";
import CollectiveResult from "@/pages/CollectiveResult";
import TeacherLogin from "@/pages/TeacherLogin";
import ParentView from "@/pages/ParentView";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teacher-login" element={<TeacherLogin />} />
        <Route path="/parent-view" element={<ParentView />} />
        <Route path="/survey/student-info" element={<StudentInfo />} />
        <Route path="/survey/:subjectId" element={<Survey />} />
        <Route path="/survey/complete" element={<Complete />} />
        <Route path="/result/personal/:id" element={<PersonalResult />} />
        <Route path="/result/collective" element={<CollectiveResult />} />
      </Routes>
    </Router>
  );
}
