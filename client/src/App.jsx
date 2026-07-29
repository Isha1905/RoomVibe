import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { RoomProvider } from "./context/RoomContext";
import { SocketProvider } from "./context/SocketContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./components/ProtectedRoute";
import RequireRoom from "./components/RequireRoom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import RoomSelect from "./pages/RoomSelect";
import Chores from "./pages/Chores";
import Expenses from "./pages/Expenses";
import Snaps from "./pages/Snaps";
import Chat from "./pages/Chat";
import Showcase from "./pages/Showcase";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            <RoomProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/showcase" element={<Showcase />} />

                  <Route path="/room-select" element={<ProtectedRoute><RoomSelect /></ProtectedRoute>} />
                  <Route path="/dashboard" element={<ProtectedRoute><RequireRoom><Dashboard /></RequireRoom></ProtectedRoute>} />
                  <Route path="/chores" element={<ProtectedRoute><RequireRoom><Chores /></RequireRoom></ProtectedRoute>} />
                  <Route path="/expenses" element={<ProtectedRoute><RequireRoom><Expenses /></RequireRoom></ProtectedRoute>} />
                  <Route path="/snaps" element={<ProtectedRoute><RequireRoom><Snaps /></RequireRoom></ProtectedRoute>} />
                  <Route path="/chat" element={<ProtectedRoute><RequireRoom><Chat /></RequireRoom></ProtectedRoute>} />
                </Routes>
              </BrowserRouter>
            </RoomProvider>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
