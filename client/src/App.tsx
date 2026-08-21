import { Link, Route, Routes, useLocation } from "react-router-dom"
import Home from './pages/Home'
import Header from "./components/Header"
// import Footer from "./components/Footer"
import Plug from "./pages/Plug"
import Login from "./pages/Login"
import Profile from "./pages/Profile"
import Detail from "./pages/Uploads/Detail"
import Post from "./pages/Uploads/Post"
import { useAuth } from "./context/AuthContext"
import Edit from "./pages/Uploads/Edit"
import EditProfile from "./pages/EditProfile"
import Search from "./pages/Search"
import Paused from "./pages/Paused/Paused"

function Logout() {
  const {logout} = useAuth()
  logout()
  return <Home />
}

function App() {
  const location = useLocation()

  console.log("Paused:", import.meta.env.VITE_PAUSED)

  const showHead = !location.pathname.includes('plug') && !location.pathname.includes('search')

  return (
    <>
      {
        import.meta.env.VITE_PAUSED === "true" ?
          <Routes>
            <Route index element={<Paused/>} />
          </Routes>
          :
          <>
          {showHead && <Link to={'/'}><Header title="Extrapolation" pic='/extrapolation.png' /></Link>}
          <Routes>
            <Route index path="/" element={<Home />} />
            <Route path='/plug/grade/:grade' element={<Plug />} />
            <Route path="/authenticate" element={<Login login={true} />} />
            <Route path="/register" element={<Login login={false} />} />
            <Route path='/profile' element={<Profile />} />
            <Route path='/profile/:id' element={<Profile />} />
            <Route path='/profile/edit' element={<EditProfile />} />
            <Route path="/upload/detail/:id" element={<Detail />} />
            <Route path="/upload" element={<Post/>} />
            <Route path="/upload/edit/:id" element={<Edit/>} />
            <Route path="/search" element={<Search/>} />
            <Route path="/logout" element={<Logout/>} />
          </Routes>
          </>
      }
      {/* <Footer /> */}
    </>
  )
}

export default App
