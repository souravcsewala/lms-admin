import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import TestPage from './pages/TestPage';
import Users from './pages/Users/Users';
import Faculty from './pages/Users/Faculty';
import Courses from './pages/Courses/Courses';

import Student from './pages/Student/Student';
import Messages from './pages/Messages/Messages';
import Orders from './pages/Sales/Orders';
import Coupons from './pages/Sales/Coupons';
import Events from './pages/Events/Events';
import Webinar from './pages/Events/Webinar';
import Meetings from './pages/Events/Meetings';
import Testimonials from './pages/Marketing/Testimonials';
import PopupLead from './pages/Marketing/PopupLead';
import HomeLeadPage1 from './pages/Marketing/HomeLeadPage1(Mock-Test)';
import HomeLeadPage2 from './pages/Marketing/HomeLeadPage2(Inquiry)';
import Liveclasses from './pages/Classes/Liveclasses';
import AddLiveClasses from "./pages/Classes/AddLiveClasses"
import Recordedclasses from './pages/Classes/Recordedclasses';
import AddRecordedclasses from "./pages/Classes/AddRecordedClasses"
import AvaliableCourse from './pages/MockTest/AvaliableCourse';
import MockPage from './pages/MockTest/MockPage';
import Mockquestion from './pages/MockTest/MockQuestion';
import AvaliableCourseNote from './pages/Notes/AvaliableCourseNote';
import AddNotes from './pages/Notes/AddNotes';
import AvaliableCourseExam from './pages/ExamDate/AvaliableCourseExam';
import AddExamDate from './pages/ExamDate/AddExamDate';
import Categories from './pages/Categories';
import AvaliableCourseModule from './pages/Module/AvaliableCourseModule';
import AvaliableCoursecurriculum from './pages/curriculum/AvaliableCoursecurriculum';
import AddModule from './pages/Module/AddModule';
import AddCurriculum from './pages/curriculum/Addcurriculum';
import QuestionBankCourseList from './pages/QuestionBank/QuestionBankCourseList';
import Practicequestion from './pages/QuestionBank/Practicequestion';
import CouponsAvaliableCourselist from './pages/Sales/CouponsAvaliableCourselist';

import RefCoupons from './pages/Sales/RefCoupons';

import RefCouponsAvaliableCourselist from './pages/Sales/RefCouponsAvaliableCourselist'
  import RefCodeAssignList from './pages/Sales/RefCodeAssignList';
  import StudentEnrollCourseList from './pages/Student/StudentEnrollCourseList';

import './App.css';
import { Link } from 'react-router-dom';
// removed unused hooks
import { useSelector } from 'react-redux';
import { Editor } from '@tinymce/tinymce-react';
import EnhancedUserForm from './components/users/EnhancedUserForm';

import Blogs from './pages/Blogs/Blogs';
import BlogDetails from './pages/Blogs/BlogDetails';

import PacesCourse from './pages/SpecialCourses/PacesCourse';
import AddstudentCourseList from './pages/Student/AddstudentCourseList';
import Addstudentform from './pages/Student/Addstudentform';

import Login from './components/auth/Login';
import ForgotPasswordPage from './components/auth/ForgotPassword';
import ResetPasswordPage from './components/auth/ResetPassword';
import Protected from './components/layout/Protected';

/*Placeholder components for other pages
//const Orders = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Orders</h2><p>Orders page content will go here.</p></div>;
//const Events = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Events</h2><p>Events page content will go here.</p></div>;
//const HelpVideos = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Help Videos</h2><p>Help Videos page content will go here.</p></div>;
//const Webinar = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Webinar</h2><p>Webinar page content will go here.</p></div>;
//const Meetings = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Meetings</h2><p>Meetings page content will go here.</p></div>;
//const Location = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Location</h2><p>Location page content will go here.</p></div>;
//const PushNotification = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Push Notification</h2><p>Push Notification page content will go here.</p></div>;
//const Coupons = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Coupons</h2><p>Coupons page content will go here.</p></div>;
//const Instructors = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Instructors</h2><p>Instructors page content will go here.</p></div>;
//const InstructorsPayout = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Instructors Payout</h2><p>Instructors Payout page content will go here.</p></div>;
//const FAQs = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">FAQs</h2><p>FAQs page content will go here.</p></div>;
//const Pages = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Pages</h2><p>Pages page content will go here.</p></div>;
//const Testimonials = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Testimonials</h2><p>Testimonials page content will go here.</p></div>;
const SubCategories = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Sub Categories</h2><p>Sub Categories page content will go here.</p></div>;
const ChildCategories = () => <div className="p-6"><h2 className="text-2xl font-bold mb-4">Child Categories</h2><p>Child Categories page content will go here.</p></div>;*/

// Removed placeholder Login and using real component from components/auth

// Add User component
const AddUser = () => {
  return (
    <div className="p-6">
      <EnhancedUserForm />
    </div>
  );
};

// Edit User component
const EditUser = () => {
  return (
    <div className="p-6">
      <EnhancedUserForm isEditing />
    </div>
  );
};

// Add Category
const AddCategory = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Add Category</h2>
      <CategoryForm />
    </div>
  );
};

// Edit Category
const EditCategory = () => {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Edit Category</h2>
      <CategoryForm isEditing />
    </div>
  );
};

// Category Form Component
const CategoryForm = ({ isEditing = false }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <form className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
            <input 
              type="text" 
              placeholder="Enter category name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              defaultValue={isEditing ? "Web Development" : ""}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
            <input 
              type="text" 
              placeholder="Enter slug (e.g., web-development)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              defaultValue={isEditing ? "web-development" : ""}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea 
              rows="4" 
              placeholder="Enter category description"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              defaultValue={isEditing ? "Learn to build modern web applications" : ""}
            ></textarea>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              defaultValue={isEditing ? "active" : ""}
            >
              <option value="">Select status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="flex items-center pt-5">
            <input 
              type="checkbox" 
              id="featured" 
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              defaultChecked={isEditing}
            />
            <label htmlFor="featured" className="ml-2 block text-sm text-gray-700">
              Featured Category
            </label>
          </div>
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <Link 
            to="/categories" 
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button 
            type="submit" 
            className="px-4 py-2 bg-primary-500 rounded-lg text-white hover:bg-primary-600 transition-colors"
          >
            {isEditing ? 'Update Category' : 'Add Category'}
          </button>
        </div>
      </form>
    </div>
  );
};

function App() {
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);
  
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/forgot-password/:token" element={<ResetPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      
      {/* Protected routes */}
      <Route element={<Layout />}>
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="/dashboard" element={<Protected><Navigate to="/" replace /></Protected>} />
        <Route path="/test" element={<Protected><TestPage /></Protected>} />
        <Route path="/users" element={<Protected><Users /></Protected>} />
        <Route path="/faculty" element={<Protected><Faculty /></Protected>} />
        <Route path='/courses' element={<Protected><Courses /></Protected>} />

        <Route path='/live' element={<Protected><Liveclasses /></Protected>} />
           <Route path='/live-classes/:id' element={<Protected>< AddLiveClasses /></Protected>} />
                <Route path='/Recorded-classes/:id' element={<Protected>< AddRecordedclasses /></Protected>} />
        <Route path='/recorded' element={<Protected><Recordedclasses /></Protected>} />
        <Route path='/student' element={<Protected><Student /></Protected>} />
       <Route path='/mock-test-courses' element={<Protected><AvaliableCourse /></Protected>} />

           <Route path='/add-mock-test/:courseId' element={<Protected><MockPage /></Protected>} />

           <Route path='/mockquestion/:courseId/:mockId' element={<Protected><Mockquestion /></Protected>} />

           <Route path='/courses-notes' element={<Protected><AvaliableCourseNote /></Protected>} />

              <Route path='/add-notes/:courseId' element={<Protected><AddNotes /></Protected>} />

 <Route path='/courses-exam-date' element={<Protected><AvaliableCourseExam /></Protected>} />

 <Route path='/courses-exam-date/:courseId' element={<Protected>< AddExamDate /></Protected>} />


<Route path='/courses-add-module' element={<Protected><AvaliableCourseModule /></Protected>} />


<Route path='/courses-add-module/:courseId' element={<Protected><AddModule /></Protected>} />


<Route path='/courses-add-curriculum' element={<Protected><AvaliableCoursecurriculum /></Protected>} />

<Route path='/courses-add-curriculum/:id' element={<Protected><AddCurriculum /></Protected>} />

<Route path='/question-bank-course-list' element={<Protected><QuestionBankCourseList /></Protected>} />

<Route path='/add-question-bank/:courseId' element={<Protected><Practicequestion /></Protected>} />

<Route path='/paces-course' element={<Protected><PacesCourse /></Protected>} />


        <Route path="/popup-lead" element={<Protected><PopupLead /></Protected>} />
        <Route path="/home-page-mock-test-lead" element={<Protected><HomeLeadPage1 /></Protected>} />
        <Route path="/home-page-inquiry-lead" element={<Protected><HomeLeadPage2 /></Protected>} />
        <Route path="/users/add" element={<Protected><AddUser /></Protected>} />
        <Route path="/users/edit/:id" element={<Protected><EditUser /></Protected>} />
   
        <Route path="/orders" element={<Protected><Orders /></Protected>} />
        <Route path="/events" element={<Protected><Events /></Protected>} />

        <Route path="/webinar" element={<Protected><Webinar /></Protected>} />
        <Route path="/meetings" element={<Protected><Meetings /></Protected>} />
        <Route path="/location" element={<Protected><Location /></Protected>} />

        <Route path="/coupons" element={<Protected>< CouponsAvaliableCourselist/></Protected>} />
     

      <Route path="/coupons/:courseId" element={<Protected><Coupons/></Protected>} />



      <Route path="/Ref-coupons" element={<Protected>< RefCouponsAvaliableCourselist/></Protected>} />
     
      <Route path="/Ref-coupons/:courseId" element={<Protected><RefCoupons/></Protected>} />

      <Route path="/ref-code-assign-list/:refcouponId/:courseId" element={<Protected><RefCodeAssignList/></Protected>} />

        <Route path="/testimonials" element={<Protected><Testimonials /></Protected>} />
        <Route path="/messages" element={<Protected><Messages /></Protected>} />

        <Route path="/blogs" element={<Protected><Blogs /></Protected>} />
       <Route path="/blogs/:slug" element={<Protected><BlogDetails /></Protected>} />

       <Route path="/student-enroll-course-list/:userId" element={<Protected><StudentEnrollCourseList /></Protected>} />
       <Route path="/add-student/courselist" element={<Protected><AddstudentCourseList /></Protected>} />
       <Route path="/add-student/:courseId" element={<Protected><Addstudentform /></Protected>} />
       
      </Route>
      
      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
