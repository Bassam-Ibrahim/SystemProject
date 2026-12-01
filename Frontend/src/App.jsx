
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import { ItemsProvider } from './context/ItemsContext';

// Authentication & Public Pages
import Register from './pages/Register';
import Login from './pages/Login';
import Homepage from './pages/Homepage';
import Profile from './pages/Profile';

// Student & Staff Pages
import ItemsPage from './pages/user/ItemsPage';
import ItemDetails from './pages/user/ItemDetails';
import UserDashboard from './pages/user/UserDashboard';
import CreateItem from './pages/user/CreateItem';
import EditItem from './pages/user/EditItem';
import CartPage from './pages/user/CartPage';
import ReviewsPage from './pages/user/ReviewsPage';
import MyClaimsPage from './pages/user/MyClaimsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManagePosts from './pages/admin/ManagePosts';
import ManageClaims from './pages/admin/ManageClaims';

function HomePageRoute() {
  const token = localStorage.getItem('token');

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  if (token && user) {
    if (user.accountType === 'student') {
      return <Navigate to="/student/dashboard" replace />;
    }

    if (user.accountType === 'staff') {
      return <Navigate to="/staff/dashboard" replace />;
    }

    if (user.accountType === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
  }

  return <Homepage />;
}

function App() {
  return (
    <BrowserRouter>
      <ItemsProvider>
        <Routes>
          {/* All Pages Use the Same Main Layout */}
          <Route element={<MainLayout />}>

            {/* Home */}
            <Route path="/" element={<HomePageRoute />} />

            {/* Authentication */}
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* Profile */}
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={['student', 'staff', 'admin']}
                />
              }
            >
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* Student and Staff Pages */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['student', 'staff']} />
              }
            >
              <Route path="/items" element={<ItemsPage />} />
              <Route path="/items/new" element={<CreateItem />} />
              <Route path="/items/:id" element={<ItemDetails />} />
              <Route path="/items/:id/edit" element={<EditItem />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />

              {/* My Claims */}
              <Route path="/my-claims" element={<MyClaimsPage />} />
            </Route>

            {/* Student Dashboard */}
            <Route
              element={<ProtectedRoute allowedRoles={['student']} />}
            >
              <Route
                path="/student/dashboard"
                element={<UserDashboard />}
              />
            </Route>

            {/* Staff Dashboard */}
            <Route
              element={<ProtectedRoute allowedRoles={['staff']} />}
            >
              <Route
                path="/staff/dashboard"
                element={<UserDashboard />}
              />
            </Route>

            {/* Admin Pages */}
            <Route
              element={<ProtectedRoute allowedRoles={['admin']} />}
            >
              <Route
                path="/admin/dashboard"
                element={<AdminDashboard />}
              />

              <Route
                path="/admin/users"
                element={<ManageUsers />}
              />

              <Route
                path="/admin/posts"
                element={<ManagePosts />}
              />

              <Route
                path="/admin/claims"
                element={<ManageClaims />}
              />
            </Route>

          </Route>
        </Routes>
      </ItemsProvider>
    </BrowserRouter>
  );
}

export default App;
