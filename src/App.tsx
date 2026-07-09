import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import StudentInfo from "@/pages/StudentInfo";
import Survey from "@/pages/Survey";
import Complete from "@/pages/Complete";
import PersonalResult from "@/pages/PersonalResult";
import CollectiveResult from "@/pages/CollectiveResult";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/survey/student-info" element={<StudentInfo />} />
        <Route path="/survey/:subjectId" element={<Survey />} />
        <Route path="/survey/complete" element={<Complete />} />
        <Route path="/result/personal/:id" element={<PersonalResult />} />
        <Route path="/result/collective" element={<CollectiveResult />} />
      </Routes>
    </Router>
  );
}
